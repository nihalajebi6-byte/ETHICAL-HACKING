# Penetration Test Report
## Vidyanta Notice Board – OWASP Web Testing Lab

### 1. Scope
Target: http://localhost:4871
Environment: Local isolated practice application
Testing was limited to the authorized local lab.

### 2. Methodology
- Application and isolation checks
- Smoke testing and security retesting
- Authentication and session testing
- Authorization and access-control testing
- Input validation and output-encoding testing
- Security-header, CORS and configuration testing

### 3. Executive Summary
Seven security proof tests identified weaknesses in authentication, access control, session management, and security configuration.

Two remediation checks passed:
- Session cookie security flags
- File path traversal protection

The seven proof tests remain failing and represent issues requiring remediation.

### 4. Prioritized Findings

| ID | Finding | Severity |
|---|---|---|
| F-01 | Account enumeration | Medium |
| F-02 | Insecure direct object reference (IDOR) | High |
| F-03 | Missing authorization on admin export | High |
| F-04 | Mass assignment / role modification | High |
| F-05 | Predictable Base64 session identifier | Medium |
| F-06 | Public debug configuration disclosure | High |
| F-07 | Arbitrary-origin credentialed CORS | Medium |

### 5. Additional Observations
- Login rate limiting was not observed during testing.
- Hardcoded lab credentials were present in seed data.
- Reflected search output accepted raw HTML; JavaScript execution was not tested.
- Markdown links accepted the javascript: scheme; execution was not tested.
- Malformed JSON produced verbose stack-trace disclosure.
- Security headers were incomplete and the Express server banner was exposed.
- Stored notice output was escaped in the tested case.
- File path traversal was blocked after remediation.

### 6. Remediation
- Use generic login error messages and implement rate limiting.
- Replace predictable session values with cryptographically random session IDs.
- Enforce ownership and role checks on every protected API route.
- Allowlist profile fields and reject role changes from student requests.
- Disable public debug endpoints and remove sensitive configuration details.
- Restrict CORS to trusted origins.
- Encode untrusted output and allowlist safe URL schemes.
- Return generic error messages without stack traces.
- Configure appropriate security headers.

### 7. Retesting
Smoke tests: 10/10 passed.
Security retest: 2/2 passed.
Security proof tests: 7 failures, documenting unresolved security weaknesses.

### 8. Limitations
Testing was performed only against the local fictional practice application. Browser-based exploit execution, production infrastructure, and external systems were outside scope.

### 9. Conclusion
The lab identified several significant application security weaknesses. The two verified remediation checks passed, while the seven proof-tested weaknesses require further fixes and retesting.
