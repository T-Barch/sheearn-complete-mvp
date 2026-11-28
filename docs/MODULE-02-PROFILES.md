# SheEarn Module 02 — Profiles

## Purpose

Provide role-specific professional profile management for the two public account types: women/job seekers and employers/organizations.

## User journeys

### Woman
1. Sign in through Module 01.
2. Open `/profiles`.
3. Review contact, education, skills, and work preferences saved at registration.
4. Select **Edit profile**.
5. Add a professional headline, biography, experience level, languages, portfolio, and LinkedIn link.
6. Save changes and see the completion score update.

### Employer
1. Sign in through Module 01.
2. Open `/profiles`.
3. Review organization details and pending verification status.
4. Edit organization description, industry, size, address, and website.
5. Save the changes and see the completion score update.

## Storage contract

- Account records: `sheearn_accounts`
- Profile records: `sheearn_profiles`
- Current session: `sheearn_session`

The profile's `accountId` is the foreign-key-like link to the account ID. Profile edits update the record with that `accountId` and also keep `account.displayName` synchronized with the updated full name or organization name.

## Current boundaries

- Local browser prototype only; no cross-device synchronization.
- No real employer verification workflow.
- Profile visibility is stored as a preference only; it does not expose or hide profiles from an employer portal yet.
- Email and phone remain account-level fields and are displayed read-only in this module.
