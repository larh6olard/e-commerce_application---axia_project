# Run locally

//   npm i express mongoose morgan helmet cors cookie-parser compression express-rate-limit jsonwebtoken bcryptjs slugify dotenv
//   node index.js

## Flow overview

//   1) Registration/Login issues JWT access token (header) and refresh token (httpOnly cookie).
//   2) Authenticated users manage cart; coupons compute discount; pre-save cart middleware recalculates totals.
//   3) Checkout runs in a Mongo transaction to decrement stock, create order, clear cart atomically.
//   4) Reviews update product aggregates via Mongoose post-save hook.
//   5) Admins manage products, categories, and order statuses via role-guarded routes.

## Content-Type & Errors

//   - All mutating routes require application/json; responses set application/json.
//   - Centralised error handler returns consistent JSON with HTTP status codes.

## Add‑ons to consider

//   - Payment webhooks, S3 image uploads, inventory restock jobs, audit logs, metrics, OpenAPI docs.
