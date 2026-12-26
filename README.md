# KHODIYAR — Three-in-One Business Platform

Unified Next.js + TypeScript + Tailwind CSS platform powering **KHODIYAR**:
1. **Computer Hardware E-commerce** (`/hardware`)
2. **Computer Sales & Repair Services** (`/services`)
3. **KHODIYAR Investment** (`/investment`)
4. **Admin Dashboard** (`/admin`)

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 with KHODIYAR brand tokens
- **Backend / Database (Planned):** Supabase (Auth, PostgreSQL, Storage)
- **Version Control:** GitHub

## Brand Palette

| Token | Hex | Usage |
| --- | --- | --- |
| `brand-red` | `#B5121B` | Primary brand accent, active nav, CTAs |
| `brand-gold` | `#D9A52B` | Secondary highlight, badges, borders |
| `brand-charcoal` | `#20232A` | Dark surfaces, footer, admin sidebar, text |
| `brand-white` | `#FFFFFF` | Primary light background & contrast text |

## Project Structure

```text
src/
├── app/
│   ├── (customer)/         # Customer-facing route group & layout
│   ├── (admin)/            # Admin dashboard route group & layout
│   ├── globals.css         # Tailwind CSS v4 + brand theme variables
│   └── layout.tsx          # Root HTML layout & typography
├── components/
│   ├── layout/             # CustomerHeader, CustomerFooter, AdminSidebar, AdminTopbar
│   └── ui/                 # Shared UI primitives (BrandLogo, Container)
├── config/                 # Brand metadata & centralized navigation config
├── features/               # Feature-sliced domain modules (hardware, services, investment, admin)
├── lib/                    # Utilities & reserved supabase/ integration folder
└── types/                  # Shared application TypeScript types
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` when configuring environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Verify types and production build:
   ```bash
   npm run typecheck
   npm run build
   ```

## Admin Email and Password Sign-In

The admin uses Supabase Email + Password authentication. Only `nilesh_ag1@hotmail.com` can sign in, and the existing Auth user must also have a matching `profiles` email with `role = 'admin'`. Public admin registration is not available. No Magic Link, OTP, or SMTP configuration is used by this login flow.

Set or reset the password for the existing user in Supabase **Authentication → Users**. Do not create another user for this login. On successful password verification, the server checks the signed-in Auth user's email and profile role before keeping the session. Admin pages, API routes, and APIs all check the session, allowed email, and admin role. **Remember me** keeps the session for 30 days; otherwise it lasts 12 hours.

The old cooldown migration is cleaned up by `supabase/migrations/20261206000007_remove_admin_magic_link_cooldown.sql` when migrations are applied.

## Roadmap

See [PROJECT_PLAN.md](./PROJECT_PLAN.md) for the phased delivery plan.
