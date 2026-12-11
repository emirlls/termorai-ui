# Termorai – Web Client

Termorai is a multi-tenant contract intelligence platform. You upload contracts (PDF, DOCX). The system extracts the text and reads the key fields, such as parties, dates, renewal, payment and liability, each with the quote and page it rests on. Fixed rules then flag possible issues, and a person reviews and decides. The AI never decides: every AI value stays marked **unverified** until a person confirms, corrects or rejects it. Findings are not legal advice.

This repository contains the **React web client**. The API and the local AI service live in the `termorai` repository.

![Welcome page](.github/assets/welcome.png)

## Screens

The screenshots use sample data.

| Overview | Documents |
|---|---|
| ![Workspace overview](.github/assets/overview.png) | ![Documents](.github/assets/documents.png) |
| **Fields with evidence** | **Evidence in the text** |
| ![Extracted fields with their evidence](.github/assets/extracted-fields.png) | ![Evidence highlighted in the contract text](.github/assets/evidence-viewer.png) |
| **Risk findings** | **Obligation calendar** |
| ![Risk findings](.github/assets/risk-findings.png) | ![Obligation calendar](.github/assets/obligation-calendar.png) |
| **Contract field change waiting for approval** | **AI obligation suggestions** |
| ![Obligation change waiting for approval](.github/assets/obligation-change.png) | ![AI obligation suggestions](.github/assets/ai-suggestions.png) |

![Assistant answer with sources](.github/assets/assistant.png)

## What the client covers

- **Welcome page:** a public introduction with an animated evidence example, the path of a contract, real screens with sample data and a short user guide. Guests opening `/` land here.
- **Documents:** upload into a collection, new versions, a processing pipeline view with retry, a text viewer with highlighted evidence, download and archive.
- **Extraction:** fields grouped by topic, with evidence links and a review dialog (confirm, correct or reject). Shows review progress and the clauses found.
- **Risks:** a findings list with filters, status changes, assignment, and editable risk rules (threshold and keyword rules).
- **Version comparison:** section, field and finding changes, with "reviewed" marks.
- **Review tasks:** the workflow Draft → In review → Changes requested / Approved / Rejected → Archived. Only the assignee decides.
- **Search and assistant:** keyword, meaning or hybrid search. A document or collection assistant that answers only from document text and cites its sources.
- **Workspace:** members and roles, invitations (no email is sent; the link is shown once), settings, the audit log and system health.
- **Platform admin:** all workspaces, and creating a workspace with an invitation for its first administrator.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (React 19 SPA)"]
        PAGES["Pages and components<br/>src/features/*"]
        QUERY["TanStack Query<br/>cache · mutations · invalidation"]
        HTTP["axios client<br/>token, refresh and __tenant header"]
        AUTH["Session<br/>OpenIddict tokens · cross-tab refresh lock"]
        LIVE["Live connection<br/>SSE parser · reconnect"]
    end
    API["Termorai API<br/>/api/termorai"]
    PAGES --> QUERY --> HTTP -->|REST| API
    HTTP --> AUTH -->|/connect/token| API
    API -->|Server-Sent Events| LIVE -->|invalidate queries| QUERY
```

- **Workspaces are ABP tenants.** The selected workspace is persisted in a store and sent as the `__tenant` header. Every query key includes the tenant id, so switching workspaces never shows another workspace's cache.
- **Feature-based folders:** each feature (`documents`, `extraction`, `risks`, `reviews` …) keeps its `api.ts`, `queries.ts`, `types.ts`, `model/` (pure logic with tests), `components/` and `pages/` together.
- **Server state only in TanStack Query:** every mutation invalidates the queries it affects and shows a localized success message through its `meta`.
- **Permissions:** routes and actions are hidden by the user's workspace permissions (`<Can permission scope="workspace">`, `RequireWorkspacePermission`). This is for convenience only; the API checks every request.
- **Live updates:** the SSE stream reports finished work only to the user who started it. Documents in processing are therefore also polled, so other members see progress too.
- **Evidence links** carry the quote in router history state, never in the URL, so contract text does not end up in logs or browser history.

```
src/
  app/        router and guards, layouts, providers, live-update wiring
  features/   one folder per feature: api, queries, types, model, components, pages
  shared/     HTTP client, auth session, live connection, domain enums and permissions,
              i18n (TR/EN), hooks, utilities and the UI kit
```

## Tech stack

| Area | Technologies |
|---|---|
| Core | React 19, TypeScript, Vite |
| Data and routing | TanStack Query, axios, React Router |
| Forms | React Hook Form, Zod |
| UI | Tailwind CSS 4 (light and dark themes), Radix UI primitives, lucide-react |
| Localization | i18next (Turkish and English, type-checked keys) |
| Quality | Vitest, ESLint, Prettier |

## Getting started

Requirements: Node.js 22.22 or later, and a running Termorai API (default `http://localhost:5080`).

```powershell
copy .env.example .env.local
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm run dev` | development server on port 3000 |
| `npm run build` | type check and production build into `dist/` |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Vitest tests |

Settings (`.env.local`): `VITE_API_BASE_URL`, `VITE_OAUTH_CLIENT_ID`, `VITE_OAUTH_SCOPE`. The example file holds placeholders only. Never commit secrets.

Use synthetic sample contracts for trials, not real confidential documents.

## Deployment

The client is built as static files and served by nginx. It is published with `deploy/deploy.sh web` from the `termorai` repository (see `deploy/SUNUCU-REHBERI.md` there).

## Known limitations

- Scanned (image-only) PDFs yield no text; there is no OCR.
- Invitations send no email; the link must be shared by hand.
- A risk rule change does not re-evaluate existing documents. Reviewing a field or uploading a new version does.
- The main bundle is about 785 kB (252 kB gzip); pages are lazy-loaded, but the shared chunk has not been split further.
