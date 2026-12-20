# Edvyro — Legal Scope and Isolated Lab

## Project summary
A local OWASP Juice Shop practice environment hosted with Docker Desktop on Windows 11. The Juice Shop container is attached only to an internal Docker network. An Nginx reverse proxy publishes the application on the host loopback interface at `127.0.0.1:3000`.

## Scope and authorization
- Authorized target: the locally hosted OWASP Juice Shop instance in this project.
- Access URL: `http://127.0.0.1:3000`.
- Testing is limited to this local lab and systems explicitly owned or authorized by the student.
- No testing of public websites, third-party systems, school infrastructure, employer systems, or other networks.

## Network design
- `isolated-lab`: Docker bridge network configured with `internal: true`; Juice Shop is attached only to this network.
- `proxy-access`: second Docker network attached to the Nginx proxy only.
- The Nginx proxy publishes host port 3000 bound to `127.0.0.1`, not all network interfaces.
- The proxy forwards HTTP requests to `juice-shop:3000` on the isolated network.

## Verification recorded
- `docker compose ps` showed both `juice-shop-lab` and `juice-shop-proxy` running.
- `Test-NetConnection 127.0.0.1 -Port 3000` returned `TcpTestSucceeded: True`.
- A Node.js HTTPS request from the Juice Shop container to `https://example.com` printed `INTERNET ACCESS: BLOCKED`.
- `docker inspect` showed Juice Shop attached only to `ethicalhackinglab_isolated-lab`.
- `docker inspect` showed the proxy attached to both `ethicalhackinglab_isolated-lab` and `ethicalhackinglab_proxy-access`.

## Evidence to add
Place your screenshots in `Evidence/`:
1. Juice Shop homepage at `127.0.0.1:3000`.
2. `docker compose ps` with both containers running.
3. Successful localhost port test.
4. Internet isolation test output.
5. Network inspection for Juice Shop and proxy.

## Important
The isolation test demonstrates that the Juice Shop container could not establish the tested outbound HTTPS connection at the time of testing. It is not a universal proof that every possible outbound protocol or route is blocked. Keep the host binding on `127.0.0.1` and do not attach Juice Shop to `proxy-access`.

## Student completion
Student name: ______________________________
Date: _____________________________________
Rules of Engagement signed: Yes / No
