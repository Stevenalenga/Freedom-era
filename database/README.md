# MySQL Setup

Use these SQL files to create and seed data for real dashboards:

- `database/schema.sql`
- `database/seed.sql`

## 1) Create schema

```bash
mysql -u freedom_user -p < database/schema.sql
```

## 2) Seed sample data

```bash
mysql -u freedom_user -p freedom_era < database/seed.sql
```

## Notes

- The app reads MySQL credentials from `.env.local` (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`).
- Dashboard pages now query MySQL directly on the server:
  - `/agent/dashboard`
  - `/leads/dashboard`
  - `/profile`