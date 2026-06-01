# Backend Ledger

A secure ledger management backend built with Node.js, Express, and MongoDB. The system provides user authentication, account management, double-entry accounting, transaction processing, audit logging, and email tracking.

## Key Features

### Authentication & Security

* JWT Authentication
* Password Hashing (bcrypt)
* Token Blacklisting
* Protected Routes
* Role-Based Access Control (RBAC)

### Account Management

* Create Accounts
* View User Accounts
* Account Status Management
* Real-Time Balance Calculation

### Transaction Processing

* Fund Transfers
* Initial Account Funding
* Idempotency Protection
* MongoDB Transaction Sessions
* Transaction Reversal

### Ledger System

* Double-Entry Accounting
* Immutable Ledger Records
* Debit/Credit Tracking
* Accurate Balance Aggregation

### Audit & Monitoring

* Login Tracking
* Logout Tracking
* Transaction Activity Tracking
* IP Address Tracking
* Device Information Tracking
* Administrative Activity Logging

### Email Management

* Welcome Emails
* Transaction Notifications
* Email Delivery Tracking
* Email Failure Tracking

---

## Technology Stack

| Technology | Purpose           |
| ---------- | ----------------- |
| Node.js    | Runtime           |
| Express.js | API Framework     |
| MongoDB    | Database          |
| Mongoose   | ODM               |
| JWT        | Authentication    |
| bcrypt     | Password Security |
| Nodemailer | Email Service     |

---

## API Endpoints

### Authentication

| Method | Endpoint           |
| ------ | ------------------ |
| POST   | /api/auth/register |
| POST   | /api/auth/login    |
| POST   | /api/auth/logout   |

### Accounts

| Method | Endpoint                         |
| ------ | -------------------------------- |
| POST   | /api/accounts                    |
| GET    | /api/accounts                    |
| GET    | /api/accounts/balance/:accountId |

### Transactions

| Method | Endpoint                               |
| ------ | -------------------------------------- |
| POST   | /api/transactions/transfer             |
| POST   | /api/transactions/system/initial-funds |

### Administration

| Method | Endpoint                                       |
| ------ | ---------------------------------------------- |
| GET    | /api/admin/users                               |
| GET    | /api/admin/audit-logs                          |
| GET    | /api/admin/email-logs                          |
| POST   | /api/admin/transactions/:transactionId/reverse |

---

## Core Data Models

### User

* Email
* Name
* Password
* Role

### Account

* User Reference
* Status
* Currency

### Transaction

* Source Account
* Destination Account
* Amount
* Status
* Idempotency Key

### Ledger

* Account Reference
* Transaction Reference
* Amount
* Entry Type (DEBIT / CREDIT)

### Audit Log

* User
* Action
* IP Address
* Device Information
* Metadata

### Email Log

* Email
* Type
* Status
* Subject

---

## Audit Logging

The system automatically records:

* User Login
* User Logout
* Money Transfers
* Transaction Reversals
* Administrative Actions

Each log captures:

* User Information
* IP Address
* Device Information
* Timestamp
* Additional Metadata

---

## Security Features

* JWT Authentication
* Password Hashing
* Token Blacklisting
* Immutable Ledger Records
* MongoDB Transactions
* Idempotent Transaction Processing

---

## Getting Started

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create a `.env` file:

```env
MONGO_URI=
JWT_SECRET=
EMAIL_USER=
EMAIL_PASS=
```

### Run Development Server

```bash
npm run dev
```

### Start Production Server

```bash
npm start
```

---

## Future Enhancements

* Swagger API Documentation
* Docker Support
* Automated Testing
* CI/CD Pipeline
* Account Freeze / Unfreeze
* Password Reset Workflow

---

Built as a backend-focused fintech and ledger management system.
