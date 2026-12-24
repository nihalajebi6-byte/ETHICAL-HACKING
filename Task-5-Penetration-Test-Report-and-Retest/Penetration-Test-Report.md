# Penetration Test Report and Retest
## Vidyanta Notice Board – OWASP Web Testing Lab

### 1. Scope
- Target: http://localhost:4871
- Environment: Local isolated practice application
- Testing was limited to the authorized local lab.
- No external systems were tested.

### 2. Methodology
- Authentication and session testing
- Authorization and access-control testing
- Input validation and output-encoding testing
- CORS and configuration testing
- Remediation verification using automated proof tests
- Smoke and regression testing

### 3. Executive Summary
Seven security findings were identified and remediated in the local practice application.

All seven security proof tests passed after remediation. All ten smoke tests and both regression retests also passed.

**Retest decision:** All seven tracked findings are marked Fixed based on the available automated proof tests. This result applies to the tested lab application and does not certify production security.

### 4. Findings and Retest Status

| ID | Finding | Original Severity | Retest Status |
|---|---|---|---|
| F-01 | Account enumeration | Medium | Fixed – PASS |
| F-02 | Insecure direct object reference (IDOR) | High | Fixed – PASS |
| F-03 | Missing authorization on admin export | High | Fixed – PASS |
| F-04 | Mass assignment / role modification | High | Fixed – PASS |
| F-05 | Predictable Base64 session identifier | Medium | Fixed – PASS |
| F-06 | Public debug configuration disclosure | High | Fixed – PASS |
| F-07 | Arbitrary-origin credentialed CORS | Medium | Fixed – PASS |

### 5. Remediation Summary
- F-01: Generic login error messages prevent account-existence disclosure.
- F-02: Profile access is restricted to the authenticated user's own account.
- F-03: Admin export now enforces an administrator role check.
- F-04: Profile updates accept only permitted fields and prevent role modification.
- F-05: Session identifiers use cryptographically random tokens with server-side session lookup.
- F-06: Public debug configuration access returns HTTP 404.
- F-07: The arbitrary-origin credentialed CORS middleware was removed.

### 6. Retest Results

| Test Suite | Result |
|---|---|
| Security proof tests | 7/7 PASS |
| Smoke tests | 10/10 PASS |
| Regression retests | 2/2 PASS |
| Total | 19/19 PASS |

Regression retests verified:
- Session cookie is HttpOnly.
- File path traversal outside the uploads folder is rejected.

### 7. Additional Observations and Limitations
The earlier assessment also recorded observations concerning login rate limiting, lab seed credentials, reflected HTML, Markdown URL schemes, verbose malformed-JSON errors, security headers and server banner disclosure.

These observations were not covered by the seven remediation proof tests in this retest. They should not be considered resolved based on the results above.

Testing was limited to the local fictional practice application. Production infrastructure, external systems and full browser-based exploit testing were outside scope.

### 8. Change Record
- F-02 remediation commit: adfd36a
- F-01 and F-03 to F-07 remediation commit: 6f7366b
- Branch: main
- Remediation code was pushed to the configured GitHub repository.

### 9. Conclusion
All seven tracked findings passed their corresponding security proof tests after remediation. The ten smoke tests and two regression retests also passed.

The tested lab application meets the verification criteria covered by these tests. Additional observations remain outside the scope of this retest and should be assessed separately.
