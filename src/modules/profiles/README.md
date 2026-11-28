# Module 02 — Profiles

## What it includes

- Role-aware profile workspace for signed-in women and employers.
- Profile overview with account details and completeness score.
- Woman profile editing: name, headline, city, education, experience, biography, skills, learning interests, work preferences, languages, portfolio link, LinkedIn link, and visibility preference.
- Employer profile editing: organization name, contact person, organization type, city, industry, size, website, address, LinkedIn link, description, and hiring needs.
- Input validation for required fields and optional URLs.
- Profile updates saved to the existing `sheearn_profiles` localStorage collection.
- Account display name updated when a person's name or organization name changes.
- Session-aware access: a signed-out visitor is directed to Module 01 Accounts.

## Data compatibility

Module 02 reuses Module 01's `SheEarnAccount`, `SheEarnProfile`, and session storage. It extends the profile interfaces with optional fields so profiles created before Module 02 can still be opened.

The profile record remains linked to the account using `accountId`. Saving edits updates the existing record instead of creating a duplicate.

## Route

`/profiles`

After login on `/accounts`, choose **Continue to profile** to open this module.

## Local prototype notice

All profile information is stored in the current browser's localStorage. It is not shared between devices or browsers and must not be treated as a secure production database. Visibility is a saved preference only; public employer access controls are not implemented in this local prototype. Employer verification is shown but is not performed automatically by this module.
