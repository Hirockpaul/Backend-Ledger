# Backend Ledger

A small Express + MongoDB ledger API for user onboarding, account management and safe fund transfers. Transactions are recorded as immutable ledger entries and support idempotency and email notifications.

**Prerequisites:**
- Node.js (14+)
- MongoDB (URI accessible)

**Install**

```bash
npm install
```

**Environment variables**

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWT tokens
- `EMAIL_USER` — SMTP user (Gmail address used by default)
- `EMAIL_PASS` — SMTP password / app password
- `PORT` — optional, defaults to `3000`

**Run**

```bash
npm run dev   # nodemon (development)
npm start     # production
```

**API Summary**

- **Auth**
  - `POST /api/auth/register` — body: `{ name, email, password }` → registers user, sets `token` cookie, sends welcome email.
  - `POST /api/auth/login` — body: `{ email, password }` → returns user + token cookie.
  - `POST /api/auth/logout` — auth required → clears cookie and blacklists token.

- **Accounts** (require auth via cookie or `Authorization: Bearer <token>`)
  - `POST /api/accounts` — create an account for logged-in user.
  - `GET /api/accounts` — list user's accounts.
  - `GET /api/accounts/balance/:accountId` — compute balance via ledger aggregation.

- **Transactions** (require auth)
  - `POST /api/transactions` — transfer funds. Body: `{ fromAccount, toAccount, amount, idempotencyKey }`.
    - Validates idempotencyKey, account ownership, sufficient balance; creates `Transaction` (PENDING) and two `Ledger` entries (DEBIT/CREDIT) inside a Mongoose session and marks transaction COMPLETED.
  - `POST /api/transactions/system/initial-funds` — fund an account from system; body: `{ toAccount, amount, idempotencyKey }`.

**Data models (high level)**

- `User` — `email`, `name`, `password` (bcrypt hashed), `comparePassword()` helper.
- `Account` — `user` ref, `status` (ACTIVE/INACTIVE/CLOSED), `currency`. Method `getBalance()` aggregates `Ledger` entries.
- `Transaction` — `fromAccount`, `toAccount`, `amount`, `status` (PENDING/COMPLETED/FAILED/REVERSED), unique `idempotencyKey`.
- `Ledger` — immutable entries: `account`, `amount`, `transaction`, `type` (DEBIT/CREDIT). Multiple pre-hooks prevent modification.
- `TokenBlacklist` — stores blacklisted JWTs; TTL index removes entries after 24 hours.

**Notes & recommendations**

- Idempotency keys are required for transaction routes to avoid duplicate processing.
- Ledger entries are immutable for auditability.
- Emails are sent via Nodemailer (Gmail by default). Consider using a transactional email provider for production.
- Add request validation (Joi/express-validator), rate-limiting, logging, and tests for production readiness.

**Files of interest**

- `server.js` — server bootstrap
- `src/app.js` — Express app and route mounting
- `src/config/db.js` — MongoDB connection
- `src/controllers/` — core business logic (`auth.controller.js`, `account.controller.js`, `transaction.controller.js`)
- `src/models/` — Mongoose models (User, Account, Transaction, Ledger, BlackList)
- `src/services/email.service.js` — email helpers

---

If you want, I can add a concise OpenAPI spec or a one-page usage README with example cURL requests for each endpoint.
