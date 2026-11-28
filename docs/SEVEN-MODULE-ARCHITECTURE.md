# SheEarn Seven-Module Architecture

| Order | Module | Primary storage | Primary route |
|---:|---|---|---|
| 1 | Accounts | `sheearn_accounts`, `sheearn_session` | `/accounts` |
| 2 | Profiles | `sheearn_profiles` | `/profiles` |
| 3 | Skills | `sheearn_skills`, `sheearn_enrollments` | `/skills` |
| 4 | Portfolio | `sheearn_portfolio` | `/portfolio` |
| 5 | Opportunities | `sheearn_opportunities` | `/opportunities` |
| 6 | Applications | `sheearn_applications` | `/applications` |
| 7 | Payments | `sheearn_payments` | `/payments` |

## Relationships

- Every woman or employer profile belongs to one account through `accountId`.
- Every skill enrollment belongs to one account and one learning path through `accountId` and `courseId`.
- Every portfolio record belongs to one account through `accountId`.
- Every employer-created opportunity belongs to one employer account through `employerAccountId`.
- Every application connects an applicant account, opportunity, and employer account.
- Every payment record identifies a recipient and may identify the payer, opportunity, and application.

## Flow

`Accounts → Profiles → Skills → Portfolio → Opportunities → Applications → Payments`

This describes the intended user journey. Users may enter some modules repeatedly; it is not a mandatory linear sequence.

## Current implementation boundary

The MVP stores data in the current browser. It is suitable for demonstrating module screens and simple same-browser workflows only. It does not provide shared multi-user synchronization, server-enforced role permissions, actual payment processing, or production authentication.
