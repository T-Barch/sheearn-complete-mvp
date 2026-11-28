# SheEarn — Complete Seven-Module MVP

**Tagline:** Learn. Prove. Earn. Grow.

This is one integrated Next.js project containing the seven agreed SheEarn modules. There is one `package.json`, one shared account/profile store, a consistent module navigation, and connected browser-local workflows.

## The seven modules

| Order | Module | Included functionality |
|---:|---|---|
| 1 | Accounts | Woman/employer registration, login, logout, role handling, local demo administrator |
| 2 | Profiles | Woman and employer profiles, editing, profile completion guidance |
| 3 | Skills | Learning pathways, enrollment, and demo progress tracking |
| 4 | Portfolio | Create, view, and remove project records with visibility preferences |
| 5 | Opportunities | Browse listings; employers submit opportunities; demo admin can approve or reject |
| 6 | Applications | Women apply; employers review applicants and update statuses |
| 7 | Payments | Women record self-reported income; employers record off-platform project payments |

## Requirements

- Node.js 20.9 or newer
- npm
- A modern browser

## Install and run

1. Extract this ZIP into a folder, for example `C:\Intel\Other\SheEarn\sheearn-complete-mvp`.
2. Open Command Prompt in the extracted `sheearn-complete-mvp` folder — the folder that contains `package.json`.
3. Run:

```cmd
npm install
npm run dev
```

4. Open `http://localhost:3000`.
5. The home page is a full landing page. Choose **Get started** to open Accounts.
6. Register or log in. Choose **Continue to workspace** to open the role-aware dashboard.
7. Use the dashboard sidebar and module cards to visit the seven modules.

For a production build and TypeScript check:

```cmd
npm run typecheck
npm run build
```

## Routes

- `/` — public product landing page, or role-aware overview when signed in
- `/dashboard` — role-aware application dashboard
- `/accounts`
- `/profiles`
- `/skills`
- `/portfolio`
- `/opportunities`
- `/applications`
- `/payments`

## Demo administrator

The Accounts module automatically creates a local demo administrator account for the prototype:

- Email: `admin@sheearn.local`
- Password: `SheEarnDemo#2026`

Use this only for the local demonstration. It lets the team review and publish pending employer opportunity submissions. This fixed credential must be removed and replaced with secure, server-side administrator provisioning before any public deployment.

## Browser-local data storage

This is a single-browser prototype. It uses `localStorage` for records and `sessionStorage` for the active session. Data does not synchronize between browsers, devices, or different users. Clearing browser data can remove the records. Do not enter sensitive personal information.

Storage keys:

- `sheearn_accounts`
- `sheearn_profiles`
- `sheearn_skills`
- `sheearn_enrollments`
- `sheearn_portfolio`
- `sheearn_opportunities`
- `sheearn_applications`
- `sheearn_payments`

The Accounts module uses browser PBKDF2 hashing for its local prototype, but this is **not production authentication**. A real launch requires server-side authentication, a shared database, server-enforced authorization, backups, privacy controls, monitoring, and security testing.

## Important prototype boundaries

- Sample opportunities are fictional demonstration listings, not confirmed vacancies.
- Course progress actions are demonstration records, not accredited training or formal certification.
- New employer opportunities are saved as `pending`; women see only `published` opportunities. The local demo administrator can approve or reject pending listings.
- Applications are stored locally; this prototype does not send notifications to employers or contact applicants outside the browser.
- The Payments module records income information only. It does not process, transfer, hold, or verify funds and does not connect to a bank or payment gateway.
- Employer-recorded payments are marked as records of off-platform activity, not as transactions processed by SheEarn.
- Browser `localStorage` is not a secure multi-user database. Never use this architecture for a live employment platform without replacing it with a server-side backend.

## Folder structure

```text
src/
  app/
    dashboard/
    accounts/
    profiles/
    skills/
    portfolio/
    opportunities/
    applications/
    payments/
  modules/
    accounts/
    profiles/
    home/
      HomePage.tsx
    workspace/
      data.ts
      types.ts
      WorkspaceModule.tsx
```

## Development notes

- Keep the module names and ordering consistent with the seven-module architecture.
- Connect records by stable IDs (`accountId`, `opportunityId`, and `applicationId`), not display names.
- Account/profile persistence lives in `src/modules/accounts/storage.ts`.
- Shared feature-record storage and demo seed data live in `src/modules/workspace/data.ts`.
- Shared module pages and role-aware actions live in `src/modules/workspace/WorkspaceModule.tsx`.
- All new data records should be associated with the signed-in account where relevant.
- Do not add bank details, payment credentials, identity documents, or other sensitive information to browser storage.

## Interface update

The root route now provides a designed public landing page for visitors and a personalized dashboard for signed-in users. After successful login, use **Continue to workspace** to open `/dashboard`. A persistent dark navigation sidebar connects the overview to all seven platform modules.
