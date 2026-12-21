\# Task 3 – Local Reconnaissance and Attack Surface Map



\## Project Overview

This task documents local reconnaissance and attack-surface identification of an authorized OWASP Juice Shop lab environment.



\*\*Target:\*\* `http://127.0.0.1:3000`  

\*\*Environment:\*\* Local Docker-based lab  

\*\*Scope:\*\* Only the locally hosted OWASP Juice Shop application.



\## Objective

\- Identify the target's exposed local service.

\- Inspect HTTP response headers.

\- Identify publicly accessible application routes and input fields.

\- Review `robots.txt` and the `/ftp/` endpoint.

\- Document observations and potential attack surfaces.



\## Tools Used

\- Nmap

\- Windows PowerShell

\- Docker Desktop

\- Web Browser

\- curl



\## Reconnaissance Results



\### 1. Port and Service Scan

Command:

```powershell

\& "C:\\Program Files (x86)\\Nmap\\nmap.exe" -sV -p 3000 127.0.0.1

```



Observation:

\- Target host was reachable.

\- TCP port 3000 was open.

\- Service fingerprint was not conclusively identified by Nmap.



\### 2. HTTP Header Inspection

Command:

```powershell

curl.exe -I http://127.0.0.1:3000/

```



Observations:

\- HTTP response: `200 OK`

\- Server header: `nginx/1.31.11`

\- `X-Frame-Options: SAMEORIGIN`

\- `X-Content-Type-Options: nosniff`

\- `Access-Control-Allow-Origin: \*`



\### 3. Application Attack Surface

The following application areas were observed:



\- Home page and product search

\- User login

\- User registration

\- Product details

\- Shopping basket

\- Customer feedback form

\- CAPTCHA input

\- Security question and answer fields



\### 4. robots.txt Inspection

Command:

```powershell

curl.exe -i http://127.0.0.1:3000/robots.txt

```



Observation:

\- HTTP response: `200 OK`

\- The file contains `User-agent: \*`

\- The path `/ftp` is listed as disallowed.



\### 5. FTP Endpoint Check

Command:

```powershell

curl.exe -I http://127.0.0.1:3000/ftp/

```



Observation:

\- The endpoint returned HTTP `200 OK`.

\- This response alone does not confirm directory listing or sensitive file exposure.

\- Further authorized testing would be required.



\## Attack Surface Summary



| Area | Observation |

|---|---|

| Port 3000 | Open |

| HTTP service | Nginx reverse proxy |

| Login | Email and password fields |

| Registration | Multiple user input fields |

| Search | Product search input |

| Feedback | Comment, rating and CAPTCHA |

| Basket | Shopping basket functionality |

| `/robots.txt` | Accessible |

| `/ftp/` | HTTP 200 response |



\## Evidence

The `Evidence` folder contains:

\- Nmap scan output

\- HTTP response headers

\- robots.txt response

\- FTP endpoint response

\- Sanitized command log



\## Scope and Safety

All reconnaissance activities were performed against the locally hosted lab target at `127.0.0.1:3000`.



No external systems or unauthorized targets were scanned.



\## Conclusion

The reconnaissance identified the local application's exposed service, HTTP response characteristics, accessible application features and potential areas for further authorized security testing.



This completes Task 3: Local Reconnaissance and Attack Surface Map.

