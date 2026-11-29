# 🍽️ DineWise — Backend REST API

> Scalable, enterprise-ready Restaurant & Multi-Chef Ordering Platform Backend. Engineered with **Node.js (v20+)**, **Express 5**, **TypeScript**, and **Prisma ORM 7** with PostgreSQL adapter. Provides robust multi-role authentication, kitchen dispatch pipelines, multi-tier refund workflows, Stripe payments, real-time notifications, audit logs, and analytics.

---

## 📑 Table of Contents

- [Overview & Architecture](#overview--architecture)
- [Key Features](#key-features)
- [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
- [Core Business Logic & Workflows](#core-business-logic--workflows)
  - [1. Order Lifecycle & Dispatch Pipeline](#1-order-lifecycle--dispatch-pipeline)
  - [2. Multi-Stage Refund Protocol](#2-multi-stage-refund-protocol)
  - [3. Stripe Payment Gateway & Verification](#3-stripe-payment-gateway--verification)
  - [4. Dynamic Coupon & Discount Engine](#4-dynamic-coupon--discount-engine)
  - [5. System Audit Trail & Notifications](#5-system-audit-trail--notifications)
- [Tech Stack](#tech-stack)
- [Database Schema (Prisma Models)](#database-schema-prisma-models)
- [Complete API Endpoint Reference](#complete-api-endpoint-reference)
- [Environment Variables (.env)](#environment-variables-env)
- [Installation & Getting Started](#installation--getting-started)
- [Specialties & Engineering Highlights](#specialties--engineering-highlights)

---

## 🏗️ Overview & Architecture

**DineWise Server** powers an end-to-end multi-chef dining and food delivery platform. It is designed using a clean **Modular Architecture**, where each domain feature (Auth, Menu, Order, Payment, Refund, Coupon, etc.) encapsulates its own:
- **Routes (`*.route.ts`)**: Defines HTTP verbs, paths, validation, and role guards.
- **Controllers (`*.controller.ts`)**: Manages request extraction, response formatting, and status codes.
- **Services (`*.service.ts`)**: Implements strict business logic, Prisma ORM queries, and transaction management.
- **Validations (`*.validation.ts`)**: Enforces input validation.

```
src/
├── config/             # Environment, DB, Cloudinary & Stripe configurations
├── db/                 # DB connection and seeding scripts
├── errorHelpers/       # Global error handlers and custom error classes
├── interfaces/         # Shared TypeScript interfaces & types
├── lib/                # Prisma client setup and utilities
├── middlewares/        # Auth guard, role check, multer, rate-limiter
├── modules/            # Domain-driven feature modules
│   ├── address/        # Customer delivery addresses
│   ├── admin/          # Admin controls and platform governance
│   ├── audit/          # Comprehensive system audit logs
│   ├── auth/           # Authentication, JWT tokens, session lifecycle
│   ├── category/       # Menu categorization
│   ├── coupon/         # Promo codes, discounts, usage limits
│   ├── file/           # Cloudinary image upload handlers
│   ├── menuItem/       # Dishes, dietary tags, preparation metrics
│   ├── notification/   # In-app event alerts
│   ├── order/          # Cart checkout and order state engine
│   ├── payment/        # Stripe payment intents and webhooks
│   ├── refund/         # Two-tier refund processing workflow
│   ├── review/         # Customer reviews and culinary ratings
│   ├── stats/          # Executive dashboard metrics & KPI aggregation
│   └── user/           # User profile and account lifecycle
├── routes/             # Centralized routing registry
├── server.ts           # HTTP server bootstrapping
└── app.ts              # Express application configuration
```

---

## ✨ Key Features

1. **Multi-Role User Hierarchy**: Distinct experiences and permission sets for `ADMIN`, `CHEF`, and `CUSTOMER`.
2. **Multi-Chef Kitchen System**: Supports multiple chefs offering specialized cuisines; each chef manages their own dishes and processes incoming orders.
3. **Stripe Payment Engine**: Secure payment intents, automatic currency conversions, and transaction record preservation.
4. **Interactive Order Pipeline**: Real-time transition tracking from `PLACED` to `CONFIRMED`, `PROCESSING`, `SHIPPED`, and `DELIVERED`.
5. **Two-Tier Refund Processing**: Protects both chef earnings and customer satisfaction through Chef-level initial evaluation and Admin-level final approval.
6. **Smart Promo Codes & Coupons**: Supports percentage/fixed discounts, expiration dates, and minimum order values.
7. **Cloudinary Asset Storage**: Cloud-hosted high-resolution images for dishes, profiles, and banners.
8. **Compliance Audit Logging**: Automatically registers sensitive changes (status overrides, refunds, deletions) for accountability.

---

## 👥 Role-Based Access Control (RBAC)

| Role | Permissions & Access Scope |
| :--- | :--- |
| **`CUSTOMER`** | Browse menu items, manage cart & addresses, place orders, complete Stripe payments, request refunds, post reviews. |
| **`CHEF`** | Create & update dishes/menu items, accept/reject incoming orders, update culinary preparation status, review refund claims. |
| **`ADMIN`** | Platform oversight, user management (ban/unban/suspend), category management, platform-wide coupon creation, final refund authorization, audit log inspection, financial KPI reporting. |

---

## 🧠 Core Business Logic & Workflows

### 1. Order Lifecycle & Dispatch Pipeline
- When a customer checks out, order items are validated against the database for real-time price accuracy.
- Orders undergo state validation:
  $$\text{PLACED} \longrightarrow \text{CONFIRMED} \longrightarrow \text{PROCESSING} \longrightarrow \text{SHIPPED} \longrightarrow \text{DELIVERED}$$
- Cancellation is strictly restricted once culinary preparation (`PROCESSING`) begins.

### 2. Multi-Stage Refund Protocol
To prevent merchant fraud and ensure fair dispute resolution:
1. **Customer Request**: Customer submits a refund request with justification (`REQUESTED`).
2. **Chef First-Pass**: The responsible Chef reviews food quality disputes:
   - Approves: Status transitions to `CHEF_APPROVED`.
   - Rejects: Status transitions to `CHEF_REJECTED`.
3. **Admin Final Arbitration**: The platform Admin validates the claim:
   - Approves: Status transitions to `ADMIN_APPROVED` $\rightarrow$ `PROCESSED` (triggers Stripe refund or wallet credit).
   - Denies: Status transitions to `ADMIN_REJECTED`.

### 3. Stripe Payment Gateway & Verification
- Creates server-side `PaymentIntent` via Stripe SDK with exact metadata linking the `orderId` and `userId`.
- Confirms transaction validity before transitioning the order status from `PENDING` to `CONFIRMED`.
- Supports alternative payment rails including **Cash On Delivery (COD)** and **Direct Bank Transfer**.

### 4. Dynamic Coupon & Discount Engine
- Validates coupon validity periods ($T_{\text{start}} \le \text{Now} \le T_{\text{expire}}$).
- Checks minimum order value thresholds.
- Enforces maximum redemption caps per user and globally.

### 5. System Audit Trail & Notifications
- Every critical mutation (user bans, refunds, administrative overrides) writes an immutable record to the `AuditLog` table.
- Triggered events dispatch asynchronous notification records for immediate user alerts.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js v20+ (ES Modules)
- **Framework**: Express v5.2.1
- **Language**: TypeScript v5.9+
- **Database**: PostgreSQL (hosted on Neon Database)
- **ORM**: Prisma ORM v7.2+ (with `@prisma/adapter-pg`)
- **Authentication**: JWT (`jsonwebtoken`) & `bcryptjs`
- **Payment Processing**: Stripe SDK v18+
- **Media Hosting**: Cloudinary & Multer
- **Bundler & Dev Engine**: TSX & Tsup

---

## 🗄️ Database Schema (Prisma Models)

- **`User`**: Account credentials, email, password hash, role (`CUSTOMER`, `CHEF`, `ADMIN`), status (`ACTIVE`, `BANNED`, `SUSPENDED`).
- **`Address`**: Street, city, state, postal code, recipient contact, default flag.
- **`Category`**: Category name, slug, description, banner image.
- **`MenuItem`**: Dish title, description, price, discount price, ingredients, preparation time, availability, chef ID.
- **`Order` & `OrderItem`**: Unique order code, customer ID, chef ID, total amount, discount, delivery address, order status, payment status.
- **`Payment`**: Payment method (`STRIPE`, `CASH_ON_DELIVERY`), transaction ID, currency, paid amount, payment status.
- **`Refund`**: Reason, customer proof, order ID, refund amount, status (`REQUESTED`, `CHEF_APPROVED`, `ADMIN_APPROVED`, `PROCESSED`).
- **`Coupon`**: Promo code, discount percentage/fixed, valid until, max usage.
- **`Review`**: Rating (1–5 stars), customer comment, dish ID, order verification.
- **`Notification`**: Message body, notification type, read indicator, target user ID.
- **`AuditLog`**: Action performed, targeted entity, actor ID, timestamp, metadata.

---

## 🔌 Complete API Endpoint Reference

### 🔐 Authentication (`/api/v1/auth`)
- `POST /auth/register` — Register a new account (`CUSTOMER` or `CHEF`).
- `POST /auth/login` — User login, returns JWT token & user profile.
- `POST /auth/refresh-token` — Regenerate access token via HTTP-only cookie.
- `GET /auth/me` — Retrieve authenticated user session.
- `POST /auth/change-password` — Change account password securely.

### 🍽️ Menu Items (`/api/v1/menu-item`)
- `GET /menu-item` — Fetch dishes with search, category filter, pagination, price range.
- `GET /menu-item/:id` — Retrieve dish details, dietary facts, chef bio.
- `POST /menu-item` — Create a new dish *(Chef/Admin)*.
- `PATCH /menu-item/:id` — Update dish details, price, or stock status *(Chef/Admin)*.
- `DELETE /menu-item/:id` — Soft-delete or remove dish *(Chef/Admin)*.

### 📦 Orders (`/api/v1/order`)
- `POST /order` — Create a new food order with line items & delivery address.
- `GET /order/my-orders` — Get authenticated customer's order history.
- `GET /order/chef-orders` — Get active kitchen orders for the logged-in Chef.
- `GET /order/:id` — Detailed order status, tracking, and invoice breakdown.
- `PATCH /order/:id/status` — Advance order status *(Chef/Admin)*.

### 💳 Payments (`/api/v1/payment`)
- `POST /payment/create-intent` — Initiate Stripe PaymentIntent.
- `POST /payment/confirm` — Finalize payment transaction.

### 💸 Refunds (`/api/v1/refund`)
- `POST /refund/request` — Customer submits refund request for an order.
- `GET /refund/chef-refunds` — Chef views dispute claims for their dishes.
- `PATCH /refund/:id/chef-decision` — Chef approves or rejects claim.
- `GET /refund/admin-refunds` — Admin views escalated refund requests.
- `PATCH /refund/:id/admin-decision` — Admin executes final payout approval.

### 🎟️ Coupons & Categories (`/api/v1/coupon`, `/api/v1/category`)
- `GET /category` — List menu categories.
- `POST /category` — Create category *(Admin)*.
- `POST /coupon/validate` — Check promo code validity for checkout.
- `POST /coupon` — Generate new discount coupon *(Admin)*.

### 📊 Admin, Audit & Statistics (`/api/v1/admin`, `/api/v1/stats`, `/api/v1/audit`)
- `GET /admin/users` — List platform users with status & role filters.
- `PATCH /admin/users/:id/status` — Ban or unsuspend user accounts.
- `GET /stats/overview` — Platform-wide revenue, order volume, active chefs.
- `GET /audit` — Query immutable audit activity log.

---

## ⚙️ Environment Variables (.env)

Create a `.env` file in the root directory:

```env
# Application
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_here

# Stripe Payment Gateway
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Initial Admin Seeding
ADMIN_EMAIL=admin@dinewise.com
ADMIN_PASSWORD=admin_password_1234
```

---

## 🚀 Installation & Getting Started

1. **Clone & Navigate:**
   ```bash
   cd dinewise/Dinewise-Server-Side
   ```

2. **Install Dependencies:**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Prisma Database Setup:**
   ```bash
   # Generate Prisma Client
   pnpm prisma generate

   # Run Database Migrations
   pnpm prisma migrate dev

   # (Optional) Seed Categories & Initial Data
   pnpm seed
   ```

4. **Start Development Server:**
   ```bash
   pnpm dev
   ```
   The API will be available at `http://localhost:5000`.

5. **Prisma Studio (GUI Database Explorer):**
   ```bash
   pnpm studio
   ```

---

## 🌟 Specialties & Engineering Highlights

- **Prisma Multi-File Schema Architecture**: Schemas are modularized into separate `.prisma` files under `prisma/schema/` (enums, order, auth, refund, etc.), ensuring effortless maintenance and clean schema scaling.
- **Express 5 Engine**: Utilizes Express 5 with native async error handling, eliminating unhandled promise rejections.
- **Fail-Safe Refund Protocol**: Solves the core dispute friction in multi-vendor food delivery by enforcing a dual-confirmation mechanism.
- **Strict Typing Throughout**: Shared request/response DTOs and database contracts prevent runtime data inconsistencies.
