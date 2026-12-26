# KHODIYAR Platform — Project Plan

## Step 1: Project Foundation & Architecture (Completed)
- Initialize Next.js (App Router), TypeScript (`strict`), and Tailwind CSS v4.
- Define KHODIYAR brand theme tokens (`#B5121B`, `#D9A52B`, `#20232A`, `#FFFFFF`).
- Set up modular folder structure (`app/(customer)`, `app/(admin)`, `components`, `config`, `features`, `lib`, `types`).
- Build reusable Customer layout (Header + Footer) and Admin layout (Sidebar + Topbar).
- Document setup and roadmap (`README.md`, `PROJECT_PLAN.md`, `.env.example`).

## Step 2: Public Landing & Brand Pages
- Build the unified KHODIYAR homepage showcasing all 3 business verticals.
- Organize and optimize business media assets in `public/images/`.
- Add responsive navigation, contact/inquiry sections, and SEO metadata.

## Step 3: Supabase & Auth Foundation
- Provision Supabase project and configure `src/lib/supabase/` (browser, server, middleware).
- Design PostgreSQL schema with Row-Level Security (RLS):
  - `products`, `categories`, `orders`, `order_items`
  - `repair_tickets`, `service_bookings`
  - `investment_plans`, `investment_inquiries`
  - `profiles` (customer & admin roles)
- Protect `/admin/*` routes with role-based authentication.

## Step 4: Business Vertical 1 — Computer Hardware E-commerce
- Product catalog, category filters, search, and product detail pages.
- Shopping cart state, checkout workflow, and order confirmation.

## Step 5: Business Vertical 2 — Computer Sales & Repair Services
- Service offerings catalog (PC/laptop sales, diagnostics, upgrades, AMC).
- Repair intake/booking form and live ticket status lookup.

## Step 6: Business Vertical 3 — KHODIYAR Investment
- Investment plans & advisory overview with structured risk/tenure info.
- Client consultation / inquiry capture and compliance disclaimers.

## Step 7: Admin Dashboard
- Unified KPI overview across Hardware, Repairs, and Investment.
- CRUD management for hardware inventory, orders, repair ticket statuses, and investment inquiries.

## Step 8: QA, Performance & Deployment
- End-to-end testing, accessibility & Lighthouse audit.
- CI/CD via GitHub and production deployment.
