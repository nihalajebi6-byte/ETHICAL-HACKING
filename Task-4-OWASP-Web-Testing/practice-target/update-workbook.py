from openpyxl import load_workbook

file = r"..\findings-workbook.xlsx"
wb = load_workbook(file)

ws = wb["Findings"]
if ws["A4"].value == "SW-03 (example, different app)":
    ws.delete_rows(4)

findings = [
["F-01","Account enumeration through login responses","A07 Identification and Authentication Failures","Authentication","POST /login",3,2,6,"Medium","L=3: responses disclose account existence. I=2: targeted account discovery.","Different error messages for known and unknown email; HTTP 401.","Attackers can identify registered student accounts.","Different responses for unknown users and wrong passwords.","Return a generic login failure message for both cases.","F-01: login errors should be identical","Open"],
["F-02","Insecure direct object reference (IDOR)","A01 Broken Access Control","Access control","GET /api/users/:id",4,3,12,"High","L=4: authenticated users can request another ID. I=3: another user's profile is exposed.","Student test account received HTTP 200 for another user's profile.","Student personal information may be exposed.","No ownership or authorization check on requested user ID.","Verify the requester owns the record or has an authorized role.","F-02: student cannot access another user profile","Open"],
["F-03","Missing role check on admin export","A01 Broken Access Control","Access control","GET /admin/export",4,4,16,"High","L=4: student account can access the route. I=4: administrative CSV data is exposed.","Student session received HTTP 200 from admin export.","Unauthorized access to administrative/student data.","Route checks login but not admin role.","Require admin authorization on the export route.","F-03: student cannot access admin export","Open"],
["F-04","Mass assignment allows role modification","A04 Insecure Design","Input validation","PATCH /api/profile",4,4,16,"High","L=4: profile accepts role field. I=4: student can elevate own role.","Student changed role to faculty; /api/me confirmed the changed role.","Unauthorized privilege escalation and data access.","Object.assign copies untrusted request fields to user record.","Allowlist editable profile fields; never accept role from user input.","F-04: student cannot change their role","Open"],
["F-05","Predictable Base64 session token","A07 Identification and Authentication Failures","Session management","POST /login; session cookie",3,3,9,"Medium","L=3: token is directly reversible. I=3: identity information is exposed and token design is weak.","Test session cookie decoded to the test email address.","Session identity may be exposed or forged if token validation is weak.","Email address is Base64-encoded and used as session value.","Use cryptographically random session IDs and server-side session storage.","F-05: session cookie is not a readable email","Open"],
["F-06","Public debug configuration exposure","A05 Security Misconfiguration","Configuration","GET /debug/config",4,3,12,"High","L=4: unauthenticated route returned configuration. I=3: secrets and internal paths disclosed.","Unauthenticated request returned HTTP 200 with configuration details; evidence redacted.","Attackers may learn sensitive configuration and deployment details.","Debug endpoint enabled and publicly reachable.","Disable debug routes in production; protect diagnostics and remove secrets from responses.","F-06: debug configuration is not public","Open"],
["F-07","Arbitrary-origin credentialed CORS","A05 Security Misconfiguration","CORS","CORS middleware; /api/*",3,3,9,"Medium","L=3: arbitrary origin reflected with credentials allowed. I=3: browser-based cross-origin access may be possible; exploit not verified.","Origin https://attacker.example reflected with credential allowance.","Potential exposure of authenticated API data to untrusted origins.","CORS policy reflects arbitrary Origin while allowing credentials.","Use an explicit trusted-origin allowlist; do not combine wildcard/reflection with credentials.","F-07: arbitrary origin is not reflected","Open"],
]

for row in findings:
    ws.append(row)

log = wb["Test log"]
updates = {
"AUTH-1":("POST /login","Compared responses for a known test email and an unknown email.","Vulnerable","F-01","03-AUTH-1-account-discovery.txt"),
"ACC-1":("GET /api/users/4","Requested another user's profile using a student session.","Vulnerable","F-02","08-ACC-1-IDOR.txt"),
"ACC-2":("GET /admin/export","Requested admin export using a student session.","Vulnerable","F-03","09-ACC-2-role-access.txt"),
"ACC-3":("PATCH /api/profile","Submitted a role field using a student session.","Vulnerable","F-04","10-ACC-3-mass-assignment.txt"),
"AUTH-5":("POST /login; session cookie","Decoded the test session cookie value.","Vulnerable","F-05","07-AUTH-5-predictable-session.txt"),
"HDR-3":("GET /debug/config","Requested debug configuration without authentication.","Vulnerable","F-06","19-HDR-3-debug-config.txt"),
"HDR-2":("CORS middleware; /api/users/4","Sent requests with an arbitrary Origin header and checked CORS response headers.","Vulnerable","F-07","18-HDR-2-cors.txt"),
}
for r in range(4, log.max_row + 1):
    card = log.cell(r, 1).value
    if card in updates:
        route, action, result, fid, evidence = updates[card]
        for col, value in zip(range(4,9), [route, action, result, fid, evidence]):
            log.cell(r, col).value = value

wb.save(file)
print("Workbook updated:", file)
print("Findings added:", len(findings))
print("Test log entries updated:", len(updates))
