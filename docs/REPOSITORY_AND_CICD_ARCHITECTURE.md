# Binarikode Hybrid Repository & CI/CD Architecture

## 1. Source-of-Truth Policy
1. **Separate Frontend Repo (`U-jjwal/Collage-Coding-Plateform-Frontend`)**:
   - Authoritative source for day-to-day React frontend development (`src/`, `public/`, `tests/`, `index.html`, `package.json`, `package-lock.json`).
   - Frontend contributors do **not** receive write access to the monorepo, backend code, or production secrets.
2. **Main Monorepo (`U-jjwal/Collage-Coding-Plateform`)**:
   - Authoritative source for `server/`, integrated releases, `client/vercel.json`, `nixpacks.toml`, `railpack.json`, `.github/workflows/`, and production deployments.

## 2. Frontend Synchronization (`sync-frontend.yml` & `scripts/sync-frontend.sh`)
- **Pull-based & Monorepo-controlled**: Runs in the monorepo (triggered manually or via `repository_dispatch` from the frontend repo).
- **Allowlist-only**: Imports only `src/`, `public/`, `tests/`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `.oxlintrc.json` into `client/`. Preserves monorepo-only files (`client/vercel.json`).
- **Idempotency & Audit Trail**: Records `lastSyncedSha` in `.github/frontend-sync-state.json` and opens a **Pull Request** against `main` so `ci.yml` (`ci-quality-gate`) validates the integrated build before merge.
- **Emergency Monorepo Hotfixes**: If an emergency frontend fix is merged directly in the monorepo `client/`, immediately push the `client` subtree back to the frontend repo (`git push frontend "$(git subtree split --prefix=client):main"`) or open a PR in the frontend repo so `main` stays reconciled.

## 3. Recommended GitHub Settings (Manual Admin Actions)
- **Branch Protection (`main` on both repos)**:
  - Require Pull Request with >= 1 approving review (CODEOWNERS review for `.github/`, `server/`, `vercel.json`).
  - Require status check `ci-quality-gate` to pass before merging.
  - Disable force pushes and branch deletions; restrict direct pushes.
- **Environments (`staging`, `production`)**:
  - Store `STAGING_*` and `PRODUCTION_*` secrets separately.
  - Require manual reviewer approval on `production` before `deploy-production.yml` or `rollback.yml` runs.
