# Yash Universal — VS Code Local Debug Plan

**Status**: Implemented
**Scope**: Local VS Code debugging only; no source or debug configuration changes made

## Workspace findings

- The backend is a substantive NestJS/TypeScript API with Prisma/PostgreSQL, source maps, tests, and scripts for `start:dev`, `typecheck`, `test`, `build`, and Prisma migrations.
- Backend startup expects `DATABASE_URL` and `AUTH_JWT_SECRET` from its existing runtime environment; `main.ts` loads dotenv. Do not expose environment values in launch arguments or logs.
- API listens on port `3003`, global prefix is `/api/v1`, Swagger is `/api/docs`, and the health endpoint is `/api/v1/health`.
- PostgreSQL is expected at `localhost:5433` per request; the port accepts a TCP connection. Existing `backend/docker-compose.yml` maps `5432:5432`, so it is not the configured 5433 instance.
- `.vscode/launch.json` currently contains browser-debug launches for Customer Website (3001) and Admin Dashboard (3002), but no backend launch or tasks. Root scripts can start/test/build the backend, both Next.js apps, and Expo apps.
- `.azure/project-plan.md` is not an autopilot plan. Workspace-specific `.github/agents/azure-debug-plan/instructions.md` was not present.

## Recommended VS Code setup

1. **NestJS backend launch** — Add a `pwa-node` launch configuration that runs Nest CLI `start --debug --watch` from `${workspaceFolder}/backend` (using the installed CLI entry point), enables source maps, and uses the existing backend `.env` through the app's `dotenv/config` startup. Keep port `3003`; do not put environment values in launch settings.
2. **Existing web launches** — Retain the current Customer Website and Admin Dashboard configurations. Optionally add a compound launch for Backend + Admin Dashboard for API-connected screen debugging. Their existing scripts already use ports `3001` and `3002`.
3. **Database readiness task** — Add a non-mutating PowerShell task that checks TCP reachability to `127.0.0.1:5433`, and make it a backend launch pre-task. Do not start PostgreSQL automatically: the requested database is already initialized, while the repository Compose file targets port `5432`. Keep the Compose service as a separately opted-in alternative only; do not silently substitute databases or alter the database.
4. **Useful tasks** — Provide backend test (`npm.cmd run test:backend`), typecheck (`npm.cmd run typecheck:backend`), and build (`npm.cmd run build:backend`) tasks. Do not run Prisma migrations automatically during launch.
5. **Mobile apps** — Expo start scripts exist, but they are not the primary focus; treat them as optional terminal sessions, not part of the backend debug compound.

## Smoke checks

- Before launch, confirm PostgreSQL is reachable on `localhost:5433`; keep the existing backend environment private and ensure its connection string targets that port.
- After launch, `GET http://localhost:3003/api/v1/health` should return `{"status":"ok"}`. This checks API process health only, not database health.
- Open `http://localhost:3003/api/docs` to confirm Swagger is served.
- With a locally provisioned authorized session, make a read-only `GET /api/v1/products` (or `GET /api/v1/categories`) to verify API-to-PostgreSQL access; protected endpoints should not be tested with demo or embedded credentials.
- Run backend unit tests, typecheck, and build using the tasks above. Current tests are unit/spec tests, not database integration tests.

## Approval boundary

This is a plan only. No launch, task, source, environment, database, or configuration files were changed. On approval, generate only the agreed VS Code debugging artifacts.
