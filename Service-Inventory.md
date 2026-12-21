# Task 3 – Service Inventory and Attack-Surface Map

## 1. Authorized Scope
- Target: 127.0.0.1
- Application: OWASP Juice Shop
- Target URL: http://127.0.0.1:3000
- Environment: Local Docker lab
- Testing boundary: Localhost only

## 2. Service Inventory

| Port | Protocol | State | Observation |
|------|----------|-------|-------------|
| 3000 | TCP | Open | HTTP application exposed through Nginx reverse proxy |
| 3000 | HTTP | 200 OK | Juice Shop application responds |
| N/A | N/A | N/A | Nmap fingerprint ppp? is unconfirmed |

Observed server header: nginx/1.31.11

## 3. Attack-Surface Inventory

| Feature / Route | Observation | Potential Risk Hypothesis |
|-----------------|-------------|---------------------------|
| /#/ | Product listing and search | Search input validation and output encoding |
| /#/register | Registration form | Password policy and input validation |
| /#/basket | Anonymous basket | Session and basket access control |
| /#/contact | Customer feedback | Comment validation and output encoding |
| Product details | Product information and reviews | Review content handling |
| /robots.txt | Disallows /ftp | Disclosed path may reveal an area for review |
| /ftp/ | HTTP 200 response | Check whether directory content is exposed |

## 4. HTTP Header Observations
- HTTP status: 200 OK
- Server: nginx/1.31.11
- Content-Type: text/html; charset=UTF-8
- X-Content-Type-Options: nosniff
- X-Frame-Options: SAMEORIGIN
- Access-Control-Allow-Origin: *
- Permissions-Policy: payment=(self)

## 5. Risk Notes
These are preliminary hypotheses, not confirmed vulnerabilities.
HTTP 200 on /ftp/ does not by itself prove sensitive file exposure.
The Nmap service fingerprint ppp? is not a confirmed application version.
Further testing must remain within the authorized local lab.

## 6. Conclusion
Local reconnaissance identified one open TCP port, HTTP response headers,
robots.txt information, and several visible application features and routes.
Observations have been recorded for future authorized security testing.

