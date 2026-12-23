# Task 4 – OWASP Web Application Security Testing

## Project
Vidyanta Notice Board – Local Security Testing Lab

## Objective
To assess a fictional web application for common OWASP Top 10 security weaknesses in an isolated local environment.

## Scope
- Target: http://localhost:4871
- Local practice application only
- No external systems were tested.

## Testing Performed
- Authentication and session management
- Access control and IDOR
- Input validation and output encoding
- Security headers and CORS
- Debug configuration exposure
- Error handling

## Results
- Smoke tests: 10/10 passed
- Security retest: 2/2 passed
- Security proof tests: 7 unresolved findings documented

## Main Deliverables
- `findings-workbook.xlsx`
- `Penetration-Test-Report.md`
- `Evidence/` – test outputs and proof files
- `practice-target/` – local lab application and test scripts

## Safety
All testing was conducted against the authorized local practice application.

## Conclusion
The assessment identified authentication, authorization, session, and configuration weaknesses. Two remediation checks passed; seven proof-tested issues remain documented for further remediation.
