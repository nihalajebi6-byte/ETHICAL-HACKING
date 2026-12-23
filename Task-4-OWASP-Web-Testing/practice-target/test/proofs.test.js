'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

const SEED = {
  users: [
    { id: 1, email: 'admin.test@example.com', name: 'Test Admin', role: 'admin', password: 'Admin-test-only-1', phone: '111' },
    { id: 2, email: 'faculty.test@example.com', name: 'Test Faculty', role: 'faculty', password: 'Faculty-test-only-1', phone: '222' },
    { id: 3, email: 'student.test@example.com', name: 'Test Student', role: 'student', password: 'Student-test-only-1', phone: '333' },
  ],
  notices: [
    { id: 1, title: 'Test notice', body: 'Safe test notice.', author: 2, created: '2026-11-20' },
  ],
  comments: [],
};

async function start(t) {
  const data = structuredClone(SEED);
  const app = createApp({ data, log: () => {} });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  t.after(() => {
    server.closeAllConnections();
    server.close();
  });

  const base = `http://127.0.0.1:${server.address().port}`;

  async function req(path, options = {}) {
    const res = await fetch(base + path, { redirect: 'manual', ...options });
    return {
      status: res.status,
      headers: res.headers,
      text: await res.text(),
      cookies: res.headers.getSetCookie(),
    };
  }

  async function loginAs(email, password) {
    const res = await req('/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(res.status, 200);
    return res.cookies.map((c) => c.split(';')[0]).join('; ');
  }

  return { req, loginAs };
}

test('F-01: login gives the same error for unknown email and wrong password', async (t) => {
  const { req } = await start(t);
  const headers = { 'content-type': 'application/json' };

  const a = await req('/login', {
    method: 'POST', headers,
    body: JSON.stringify({ email: 'student.test@example.com', password: 'wrong' }),
  });

  const b = await req('/login', {
    method: 'POST', headers,
    body: JSON.stringify({ email: 'unknown.test@example.com', password: 'wrong' }),
  });

  assert.equal(a.text, b.text);
});

test('F-02: student cannot access another user profile', async (t) => {
  const { req, loginAs } = await start(t);
  const cookie = await loginAs('student.test@example.com', 'Student-test-only-1');
  const res = await req('/api/users/2', { headers: { cookie } });
  assert.ok(res.status === 403 || res.status === 404);
});

test('F-03: student cannot access admin export', async (t) => {
  const { req, loginAs } = await start(t);
  const cookie = await loginAs('student.test@example.com', 'Student-test-only-1');
  const res = await req('/admin/export', { headers: { cookie } });
  assert.equal(res.status, 403);
});

test('F-04: student cannot change their role through profile update', async (t) => {
  const { req, loginAs } = await start(t);
  const cookie = await loginAs('student.test@example.com', 'Student-test-only-1');

  await req('/api/profile', {
    method: 'PATCH',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ role: 'faculty' }),
  });

  const me = await req('/api/me', { headers: { cookie } });
  assert.match(me.text, /"role":"student"/);
});

test('F-05: session cookie is not a readable base64 email', async (t) => {
  const { loginAs } = await start(t);
  const cookie = await loginAs('student.test@example.com', 'Student-test-only-1');
  const value = cookie.split('=')[1];
  assert.notEqual(Buffer.from(value, 'base64').toString(), 'student.test@example.com');
});

test('F-06: debug configuration is not publicly accessible', async (t) => {
  const { req } = await start(t);
  const res = await req('/debug/config');
  assert.ok(res.status === 401 || res.status === 403 || res.status === 404);
});

test('F-07: arbitrary origin is not reflected by credentialed CORS', async (t) => {
  const { req } = await start(t);
  const res = await req('/api/users/2', {
    headers: { Origin: 'https://attacker.example' },
  });
  assert.notEqual(res.headers.get('access-control-allow-origin'), 'https://attacker.example');
});
