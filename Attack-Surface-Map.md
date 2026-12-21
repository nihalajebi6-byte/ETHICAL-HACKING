# OWASP Juice Shop – Attack Surface Map

## 1. Project Information

- Application: OWASP Juice Shop
- Target: http://127.0.0.1:3000
- Environment: Local Docker isolated lab
- Scope: Authorized localhost testing only
- Purpose: Identify application entry points and potential security risks.

## 2. Application Architecture

Browser
   |
   v
Nginx Reverse Proxy
   |
   v
OWASP Juice Shop (Port 3000)
   |
   v
Docker Isolated Network

## 3. Network Attack Surface

| Component | Observation | Security Relevance |
|---|---|---|
| Localhost | 127.0.0.1 | Testing restricted to local machine |
| TCP Port | 3000 open | Application entry point |
| HTTP Service | HTTP 200 OK | Application responds successfully |
| Reverse Proxy | nginx/1.31.11 | HTTP request forwarding layer |

## 4. Application Attack Surface

| Feature / Route | Entry Point | Potential Risk Area |
|---|---|---|
| Product listing | /#/ | Search input validation and output encoding |
| Registration | /#/register | Account creation and password policy |
| Login | /#/login | Authentication and session management |
| Product details | Product information | Input handling and review content |
| Basket | /#/basket | Session and access control |
| Customer feedback | /#/contact | Comment validation and output encoding |
| robots.txt | /robots.txt | Information disclosure |
| FTP path | /ftp/ | Possible directory or file exposure |

## 5. Reconnaissance Evidence

- Nmap identified TCP port 3000 as open.
- HTTP response returned status 200 OK.
- Server response header identified nginx/1.31.11.
- robots.txt returned HTTP 200 OK and included Disallow: /ftp.
- The /ftp/ path returned HTTP 200 OK.
- Browser inspection identified registration, login, search, product details, basket, and feedback features.

## 6. Preliminary Risk Hypotheses

| Observation | Hypothesis | Status |
|---|---|---|
| Open TCP 3000 | Application service is reachable | Confirmed observation |
| /ftp/ returns HTTP 200 | Directory or file exposure may exist | Requires verification |
| robots.txt lists /ftp | Path is publicly discoverable | Confirmed observation |
| Customer feedback form | Input validation should be reviewed | Requires testing |
| Registration and login | Authentication controls should be reviewed | Requires testing |

## 7. Limitations

- Findings are preliminary observations, not confirmed vulnerabilities.
- HTTP 200 OK does not establish that sensitive files are exposed.
- Nmap service fingerprint ppp? is unconfirmed.
- Testing is restricted to the authorized local lab.
- No production systems or third-party targets are included.

## 8. Conclusion

Local reconnaissance identified the application's network entry point,
visible application features, HTTP response information, and paths
requiring further authorized security review.

This attack-surface map will guide the next OWASP web testing phase.
