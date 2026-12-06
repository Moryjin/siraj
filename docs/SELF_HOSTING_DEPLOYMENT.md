# Siraj v6.0 — Self-Hosting, Migration & Operations Runbook (`M12`)

Siraj is **sovereignty-first**: every user or organization can point the native Android app (**Settings → Data & Backup → Custom Supabase Endpoint**) to their own self-hosted PostgreSQL / Supabase backend and self-hosted Coturn STUN/TURN server.

---

## 1. Quick Start (Docker Compose)

```bash
cp deploy/.env.example deploy/.env
# Edit deploy/.env with strong random passwords, JWT secret & SMTP credentials
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d
```

## 2. Applying All SQL Migrations (`0001` → `0009`)

Every migration in `supabase/migrations/` is **idempotent** and enforces strict **PostgreSQL Row Level Security (RLS)**:

| File | Scope |
| :--- | :--- |
| `0001_siraj_realtime.sql` | Conversations, members, messages & Realtime publication |
| `0002_siraj_profiles_and_inbox.sql` | `@siraj_id` profiles, inbox RPC & handle lookup |
| `0003_revoke_anon_rpc_execute.sql` | Revoke anonymous RPC execution |
| `0004_harden_rls_and_outbox_idempotency.sql` | Hardened RLS, `client_msg_id` idempotency, `siraj_health_ping` |
| `0005_devices_edits_reactions_sync.sql` | Multi-device `user_devices`, `edited_at`, read receipts & account purge |
| `0006_e2ee_key_bundles.sql` | X25519 + Ed25519 public key bundles & atomic one-time prekey claim |
| `0007_storage_media_policies.sql` | Private `siraj-media` bucket (15 MB limit) & owner RLS policies |
| `0008_groups_and_social.sql` | Group RBAC metadata/RPCs + `social_posts`, `social_comments`, `user_follows`, 24h `social_stories` |
| `0009_calls_signaling.sql` | `call_logs` table with member-only RLS |

Run via CLI:
```bash
DATABASE_URL="postgres://postgres:<pass>@127.0.0.1:5432/siraj" ./scripts/apply_migrations.sh
```
Or paste any pending `.sql` file directly into **Supabase Dashboard → SQL Editor** if using Supabase Cloud.

## 3. WebRTC STUN / TURN Configuration (`M11`)

The included `coturn` service opens UDP/TCP `3478` and media relay ports `49160–49200`.
In the Siraj Android app, open **Settings → WebRTC (STUN / TURN)** and enter:
- **STUN:** `stun:your-domain.com:3478`
- **TURN:** `turn:your-domain.com:3478` with your `TURN_USER` & `TURN_PASSWORD`.

## 4. Backup, Recovery & Observability

- **PostgreSQL Automated Backup:**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --file="siraj_$(date +%Y%m%d_%H%M).dump"
  ```
- **Health Check Endpoint:** `POST /rest/v1/rpc/siraj_health_ping` (already wired in `.github/workflows/supabase-keepalive.yml`).
- **Reverse Proxy & TLS:** Place Caddy or Nginx in front of `gotrue` (`/auth/v1/*`) and `postgrest` (`/rest/v1/*`) with HTTPS TLS 1.3 and strict rate limiting (`limit_req_zone`).
