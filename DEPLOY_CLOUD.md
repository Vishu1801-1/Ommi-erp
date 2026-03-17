# Ommi Forge ERP Cloud Hosting

This app is ready to host as a single web service plus PostgreSQL.

Cloud config files now included:

- `Dockerfile`
- `render.yaml`
- `railway.json`
- `.env.cloud.example`

## Recommended Stack

For the current Aegis codebase, the simplest production setup is:

- `Web app`: Railway or Render using the included `Dockerfile`
- `Database`: managed PostgreSQL
- `Files`: a persistent disk mounted to `/app/uploads` for now

Why this shape fits the app:

- the frontend and backend ship together as one Node service
- sessions are already stored in PostgreSQL
- the production build is working
- some uploads still use the local `uploads/` directory, so the app should run as a single instance until object storage is standardized

## Required Environment Variables

Set these in the cloud provider:

- `DATABASE_URL`
- `SESSION_SECRET`
- `FIELD_ENCRYPTION_KEY`
- `NODE_ENV=production`

Recommended:

- `HOST=0.0.0.0`
- `PORT=5000`

Optional, only if you use the AI-backed routes:

- `AI_INTEGRATIONS_OPENAI_API_KEY`
- `AI_INTEGRATIONS_OPENAI_BASE_URL`
- `GST_VERIFY_API_KEY`

Optional, only for department-device integrations:

- `SURFACE_FINISHING_BASE_URL`
- `PACKING_BASE_URL`
- `FORGING_BASE_URL`
- `HEAT_TREATMENT_BASE_URL`
- `SHOTBLASTING_BASE_URL`
- `PRODUCT_MARKING_BASE_URL`

## Required Secret Formats

- `SESSION_SECRET`: long random string
- `FIELD_ENCRYPTION_KEY`: exactly 64 hex characters

Example `FIELD_ENCRYPTION_KEY` generation:

```bash
openssl rand -hex 32
```

## Health Checks

Use:

- `GET /healthz` for process-level health
- `GET /readyz` for database readiness

For cloud health checks, prefer:

- `/readyz`

## Railway Deployment

1. Push the repository to GitHub.
2. Create a new Railway project from the GitHub repo.
3. Add a PostgreSQL service in the same Railway project.
4. Set the web service environment variables listed above.
5. Attach a volume and mount it at:

```text
/app/uploads
```

6. Deploy using the included `Dockerfile`.
7. Once the first deployment is live, run the schema push against the production database:

```bash
DATABASE_URL="<railway-postgres-url>" npm run db:push
```

8. Create the first admin user from your seeded data or migration path.
9. Point your custom domain to the Railway service.

Repo file already prepared:

- `railway.json`

## Render Deployment

1. Push the repository to GitHub.
2. Create a PostgreSQL database on Render.
3. Create a new Web Service from the same repo.
4. Choose `Docker` as the runtime.
5. Set the environment variables listed above.
6. Add a persistent disk mounted at:

```text
/app/uploads
```

7. Set the health check path to:

```text
/readyz
```

8. After the first deploy, run:

```bash
DATABASE_URL="<render-postgres-url>" npm run db:push
```

Repo file already prepared:

- `render.yaml`

## Current Production Caveats

These do not block the app from being hosted, but they matter before you put external users on it:

- `uploads/` is still local-disk based for several flows such as enquiry documents, die docs, drawings, and PO uploads.
- the Replit object-storage integration in `server/replit_integrations/object_storage/*` is Replit-specific and will not work unchanged on Railway or Render.
- because of local-disk uploads, run this as `one instance only` until file storage is moved to S3/R2/GCS.
- some AI-backed flows depend on optional API keys; those routes will degrade or fail if the keys are absent.

## Recommended Next Hardening Before Public Rollout

1. Move all file uploads to S3/R2-compatible object storage.
2. Add a database migration/bootstrap step to CI/CD instead of running `db:push` manually.
3. Seed a production admin and role matrix explicitly.
4. Add SMTP or transactional email for password reset and notifications.
5. Put the app behind a custom domain with HTTPS and IP allowlists if Ommi wants a staged rollout.

## Local Production Smoke Test

You can validate the container locally:

```bash
docker build -t ommi-new-erp .
docker run --rm \
  -e DATABASE_URL="postgresql://..." \
  -e SESSION_SECRET="replace-me" \
  -e FIELD_ENCRYPTION_KEY="replace-me-with-64-hex-chars" \
  -p 5000:5000 \
  ommi-new-erp
```

Then check:

- `/readyz`
- `/login`

## Practical Recommendation

For Ommi right now:

- use `Railway + Railway Postgres + Railway volume` if you want the fastest path
- use `Render + Render Postgres + persistent disk` if you want a more explicit service/dashboard model

If you want, the next step is to add:

- `render.yaml` for one-click Render setup
- `GitHub Actions` for automatic build/deploy
- `S3/R2 upload adapter` so the app can scale beyond one instance
