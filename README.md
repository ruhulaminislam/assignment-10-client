# Bechedaw.com — Client

Client application for **Bechedaw.com**, a role-based community marketplace for buying and selling pre-owned goods. Buyers browse and purchase listings, sellers manage products and sales, and admins moderate the platform.

This repository contains the Next.js frontend only. It uses a separate Express API server for marketplace data, payments, and AI features.

## Live Website

Client	https://assignment-ten-client-xi.vercel.app
Server	https://assignment-ten-server-ruhulamin1.vercel.app


## Repositories

| Part | Repository |
|---|---|
| Client | https://github.com/ruhulaminislam/assignment-10-client |
| Server | https://github.com/ruhulaminislam/assignment-10-server |

## Key Features

### Public pages

- Home page with hero, featured listings, popular categories, "How it works", benefits, testimonials, and a call-to-action section.
- Browse Listings page with search, category, price range, condition, and location filters, plus sorting and pagination. All queries run on the backend.
- Listing Details page with image gallery, seller information, reviews, wishlist action, and purchase actions.
- Categories page and category detail page.
- About Us and Contact pages.
- Login and Register pages. Registration supports **Buy** and **Sell** account types.
- Custom 404 (Not Found) and Unauthorized pages.
- Global **Bechedaw Assistant** chat widget. It sends messages to the backend AI endpoint and shows listing recommendations from real marketplace data.

### Buyer (User) dashboard — `/dashboard/user`

- Overview with totals and charts.
- My Orders, order details, and order status actions.
- Reviews (submit and view) for delivered orders.
- Wishlist.
- Become a Seller application form with application status.
- Profile settings.

### Seller dashboard — `/dashboard/seller`

- Access is limited to users with the `seller` role and `sellerStatus = approved`. Pending and rejected sellers see a status page.
- Overview with listing, order, revenue, and shipment statistics.
- My Listings, Create Listing, and Edit Listing.
- My Sales (orders received).
- My Purchases (orders placed as a buyer).
- Wishlist.
- Seller profile settings.

### Admin dashboard — `/dashboard/admin`

- Overview with platform statistics and charts.
- Manage Users: search, view details, ban or unban, and promote a user to seller.
- Manage Sellers and seller applications: filter, approve, or reject.
- Manage Listings: search, filter, approve or reject, feature or unfeature, and remove.
- Manage Categories: create, update, and delete.
- Manage Orders and Order Details, including refund handling.
- Manage Transactions.
- Manage Reviews: remove reviews.
- Admin profile settings.

### Authentication and access control

- Email and password authentication with BetterAuth and the MongoDB adapter.
- Registration validates the password (minimum 6 characters, at least one uppercase and one lowercase letter).
- New sellers get `sellerStatus = pending` and cannot create listings until approval.
- JWT plugin and admin plugin from BetterAuth, with role-based permissions for `admin`, `user`, and `seller`.
- Dashboard routes require a session. Role-specific layouts redirect unauthorized users.

### Payments

- Checkout page collects a shipping address and creates an order.
- The client starts a Stripe Checkout session through the server API and redirects the buyer to Stripe.
- The payment success page verifies the checkout session through the server before showing confirmation.

## Tech Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (`base-nova` style) |
| Animation | Motion for React (`motion/react`) |
| Charts | Recharts |
| Auth | BetterAuth, MongoDB adapter, JWT plugin, admin plugin |
| Database driver | MongoDB Node.js driver |
| Forms and validation | React Hook Form, Zod |
| Notifications | Sonner |
| Payments | Stripe Checkout (session created by the server) |
| AI | Bechedaw Assistant widget connected to the server AI endpoint |

## npm Packages Used

Main runtime packages (full list and versions in `package.json`):

- `next`, `react`, `react-dom`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `tailwindcss`, `@tailwindcss/turbopack`, `tw-animate-css`
- `shadcn`, `@shadcn/react`, `@base-ui/react`, `class-variance-authority`
- `lucide-react` (icons)
- `motion` (animations)
- `recharts` (charts)
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `sonner` (toast notifications)
- `embla-carousel-react`, `react-day-picker`, `input-otp`, `react-resizable-panels`, `cmdk`, `date-fns`
- `stripe` (server-side package present in dependencies)

## Getting Started

### Prerequisites

- Node.js and npm.
- A running instance of the server application (`assignment_ten_server`) on `http://localhost:5000`.
- A MongoDB database for BetterAuth.

### Installation

Run these commands inside `assignment_ten_client/`:

```bash
npm install
```

### Environment Variables

Create a local environment file with these variable names. Do not commit secret values.

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_URL` | Base URL of the client auth API (for example `http://localhost:3000`). |
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth. Keep this private. |
| `NEXT_PUBLIC_AUTH_URL` | Public auth base URL used by the browser auth client. |
| `DATABASE_URL` | MongoDB connection string used by the BetterAuth server configuration. Keep this private. |
| `NEXT_PUBLIC_SERVER_URL` | Base URL of the Express API server (for example `http://localhost:5000`). |

### Run the Client

```bash
npm run dev
```

Open `http://localhost:3000`.

### Available Scripts

| Command | Action |
|---|---|
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Run the production build. |
| `npm run lint` | Run ESLint. |

There is no test script in this application.

## Demo Accounts

The login page includes demo account buttons that fill the form. These test accounts exist in the database used for this project:

| Role | Email | Password |
|---|---|---|
| Admin | `abmdruhulamin@gmail.com` | `ruhulaminA` |
| Buyer (User) | `jssujon42768@gmail.com` | `ruhulaminA` |
| Seller | `ruhulaminislam575@gmail.com` | `ruhulaminA` |

The seller account must have `sellerStatus = approved` to use the seller dashboard.

## Deployment

- The application is a Next.js app and is linked to a Vercel project through the local `.vercel/project.json` file.
- Set all environment variables listed above in the hosting provider. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_AUTH_URL` to the deployed client origin, and `NEXT_PUBLIC_SERVER_URL` to the deployed server URL.
- Make sure the server allows requests from the deployed client origin (CORS) and that authentication cookie settings work with the deployed domain.
- **Live URL:** not yet verified or added.

## Project Links

- Server application: see the Server repository linked above.
- Assignment requirements document: `../Assignment-10_CAT_0004.md`
- Design direction: `../docs/08-design-direction.md`
