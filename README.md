# AuthX Frontend

Developer Console & Hosted Authentication UI for **AuthX**, built with **React 19**, **Vite**, **Tailwind CSS v4**, and **Radix UI**.

---

## Architecture

```mermaid
flowchart LR
  subgraph AuthXFrontend["AuthX Frontend (Vite :5173)"]
    SignIn["Platform Sign-In\n(Email/Password, Google, GitHub)"]
    Console["Developer Console\nProjects, Branding & UI, Keys, Origins, Users, Orgs, Webhooks, Audit"]
    Hosted["Hosted Login UI\n/u/:projectId/login"]
    ApiClient["API Client (src/app/lib/api.ts)\nBearer JWT + Auto Refresh"]
  end

  Backend["AuthX Backend API (:3000)"]

  SignIn -->|POST /v1/platform/auth/*| ApiClient
  Console -->|GET/POST/PATCH/DELETE /v1/projects/*| ApiClient
  ApiClient <-->|CORS + Cookies| Backend
  Hosted -->|GET /v1/projects/:id/config\nPOST /v1/auth/*\nGET /v1/auth/oauth/*| Backend
```

---

## Key Features

- **Platform Authentication** (`/`, `/oauth/callback`): Email/Password registration & sign-in plus Google & GitHub OAuth.
- **Projects & Live Branding Studio** (`/projects`, `/projects/:id/settings`):
  - Toggle auth providers per project (`Email & Password`, `Magic Link`, `Passkeys`, `Google OAuth`, `GitHub OAuth`).
  - Customize `layout` (`card`, `split`, `minimal`), `theme` (`light`, `dark`, `system`), and `primaryColor` with a real-time preview.
  - Manage `Allowed Origins (CORS)`, rotate `Secret Keys`, and delete projects.
- **Hosted Customer Login Page** (`/u/:projectId/login?projectKey=...&redirectUri=...`):
  - Dynamically fetches `GET /v1/projects/:projectId/config` and renders only the enabled providers and UI theme configured for that project.

---

## Local Setup

1. Ensure the backend (`D:\authx-backend`) is running on `http://localhost:3000` (with Redis).
2. Configure `.env`:
   ```env
   VITE_API_URL=http://localhost:3000
   ```
3. Install dependencies and start the dev server:
   ```bash
   npm install --legacy-peer-deps
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
