'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const seed = require('./data');
const views = require('./views');
const md = require('../vendor/markdown-lite');

const UPLOADS = path.join(__dirname, '..', 'uploads');
const config = {
  sessionSecret: process.env.SESSION_SECRET || 'change-me',
  debug: process.env.DEBUG !== 'false',
  adminEmail: 'admin@vidyanta.example',
  uploads: UPLOADS,
};

const today = () => new Date().toISOString().slice(0, 10);

// options.data: seed data in the same shape as src/data.js (the tests pass their own).
// options.log: where log lines go (the tests pass a function that keeps them).
function createApp(options = {}) {
  const db = structuredClone(options.data || seed);
  const log = options.log || ((...args) => console.log(...args));
  const app = express();
  const sessions = new Map();
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, '..', 'public')));


  function currentUser(req) {
    const cookie = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith('session='));
    if (!cookie) return null;
    const token = decodeURIComponent(cookie.slice('session='.length));
    const userId = sessions.get(token);
    return db.users.find((u) => u.id === userId) || null;
  }

  function requireLogin(req, res, next) {
    req.user = currentUser(req);
    if (!req.user) return res.status(401).json({ error: 'Please log in.' });
    next();
  }

  const usersById = () => Object.fromEntries(db.users.map((u) => [u.id, u]));

  app.get('/', (req, res) => res.send(views.home(db.notices, currentUser(req))));

  app.get('/notices/:id', (req, res) => {
    const notice = db.notices.find((n) => n.id === Number(req.params.id));
    if (!notice) return res.status(404).send(views.notFound(currentUser(req)));
    const comments = db.comments.filter((c) => c.noticeId === notice.id);
    res.send(views.notice(notice, comments, usersById(), currentUser(req)));
  });

  app.post('/notices/:id/comments', (req, res) => {
    const user = currentUser(req);
    if (!user) return res.redirect('/login');
    const noticeId = Number(req.params.id);
    const text = String(req.body.text || '').trim().slice(0, 500);
    if (text) db.comments.push({ id: db.comments.length + 1, noticeId, author: user.id, text, created: today() });
    res.redirect(`/notices/${noticeId}`);
  });

  app.post('/notices', requireLogin, (req, res) => {
    if (!['faculty', 'admin'].includes(req.user.role)) return res.status(403).json({ error: 'Only faculty can post notices.' });
    const title = String(req.body.title || '').trim().slice(0, 120);
    const body = String(req.body.body || '').trim().slice(0, 5000);
    if (!title || !body) return res.status(400).json({ error: 'Title and body are required.' });
    const notice = { id: db.notices.length + 1, title, body, author: req.user.id, created: today() };
    db.notices.push(notice);
    res.status(201).json(notice);
  });

  app.get('/search', (req, res) => {
    const q = String(req.query.q || '');
    const needle = q.toLowerCase();
    const results = db.notices.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(needle));
    res.send(views.search(q, results, currentUser(req)));
  });

  app.get('/login', (req, res) => res.send(views.login('', currentUser(req))));

  app.post('/login', (req, res) => {
    log('login attempt', req.body);
    const { email, password } = req.body;
    const wantsJson = req.is('application/json');
    const fail = (message) => (wantsJson
      ? res.status(401).json({ error: message })
      : res.status(401).send(views.login(message, null)));
    const user = db.users.find((u) => u.email === email);
    if (!user || user.password !== password) return fail('Invalid email or password.');
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, user.id);
    res.cookie('session', token, { httpOnly: true, sameSite: 'lax' });
    return wantsJson ? res.json({ id: user.id, name: user.name, role: user.role }) : res.redirect('/');
  });

  app.get('/logout', (req, res) => {
    const cookie = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith('session='));
    if (cookie) sessions.delete(decodeURIComponent(cookie.slice('session='.length)));
    res.clearCookie('session');
    res.redirect('/');
  });

  app.get('/api/me', requireLogin, (req, res) => {
    const { id, name, email, role } = req.user;
    res.json({ id, name, email, role });
  });

  app.get('/api/notices/:id', (req, res) => {
    const notice = db.notices.find((n) => n.id === Number(req.params.id));
    res.json({ ...notice, html: md.render(notice.body) });
  });

  app.get('/api/users/:id', requireLogin, (req, res) => {
    const user = db.users.find((u) => u.id === Number(req.params.id));
    if (!user) return res.status(404).json({ error: 'No such user.' });
    if (user.id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone });
  });

  app.patch('/api/profile', requireLogin, (req, res) => {
    if (typeof req.body.name === 'string') req.user.name = req.body.name;
    if (typeof req.body.phone === 'string') req.user.phone = req.body.phone;
    const { id, name, role, phone } = req.user;
    res.json({ id, name, role, phone });
  });

  app.get('/files', (req, res) => {
    const file = path.resolve(UPLOADS, String(req.query.name || ''));
    const relative = path.relative(UPLOADS, file);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      return res.status(400).type('text/plain').send('Invalid file path.');
    }
    fs.readFile(file, 'utf8', (err, text) => {
      if (err) return res.status(404).type('text/plain').send('File not found.');
      res.type('text/plain').send(text);
    });
  });

  app.get('/admin/export', requireLogin, (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Access denied.' });
    const rows = db.users.map((u) => [u.id, u.name, u.email, u.role, u.phone].join(','));
    res.type('text/csv').send(['id,name,email,role,phone', ...rows].join('\n') + '\n');
  });

  app.get('/go', (req, res) => res.redirect(String(req.query.to || '/')));

  app.get('/debug/config', (req, res) => res.status(404).end());

  app.use((err, req, res, next) => {
    res.status(500).type('text/plain').send(err.stack);
  });

  return app;
}

module.exports = { createApp };


