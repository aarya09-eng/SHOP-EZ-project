# ShopEZ 2.0 — implementation plan

## Product and implementation

Deliver a responsive ecommerce web application with the original MERN production backend plus a user-approved browser-local demo mode, now enabled by default to let the user test shopping without Atlas. `frontend/` contains a React + Vite + React Router + Axios + Context API + vanilla CSS SPA; its service layer defaults to localStorage-backed sample catalog/accounts/cart/orders/admin operations and can be switched to the REST API with `VITE_DEMO_MODE=false`. `backend/` retains the modular Node/Express REST API, Mongoose schemas, JWT/bcrypt auth, role middleware, validation, centralized errors and Atlas seed/admin setup scripts. Local demo accounts are simulated and insecure, and demo data stays on one browser/device; only the Atlas backend is suitable for real authentication and deployment. COD only.

Main project structure:
- `frontend/src/components/`, `pages/`, `layouts/`, `context/`, `services/`, `data/`, `styles/`: reusable storefront/admin UI, route layouts, session/cart state, local demo data layer, catalog fixtures, and API client.
- `backend/config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `utils/`: Atlas connection, User/Product/Order models, REST handlers, JWT/role enforcement, validation and errors.
- `backend/scripts/`: product seeding and secure one-time initial-admin creation.
- Root `README.md`, `.env.example`, package/workspace manifests and scripts: install, run, seed, configure and check both applications.

The API owns identity, catalog, inventory, order totals and authorization. Routes include public product listing/details and auth register/login/me; protected customer order create/list/detail; and admin dashboard, customer listing, product CRUD and order status updates. Support pagination, search, category and price/newest sorting; COD only. Do not claim Mongo persistence or API tests have been verified until database-backed tests can actually run.

## Design

Three candidate directions (tail-sampled estimates): **Quiet market utility** (0.03), **Playful pop-up bazaar** (0.07), **Editorial product journal** (0.09). Chosen: **Quiet market utility**.

- **Design Movement:** Contemporary retail utility with restrained editorial product photography.
- **Core Principles:** Fast scanning; trustworthy product and delivery details; clear category-to-checkout flow; consistent accessible controls.
- **Color Philosophy:** The requested blue (#2563EB) signals dependable navigation and action; charcoal text anchors contrast; soft gray backgrounds separate buying tasks; warm amber highlights deals without overwhelming product photography.
- **Layout Paradigm:** A compact, persistent-feeling search/navigation rail, a broad asymmetric campaign hero, horizontal category shortcuts, and dense responsive product shelves; the admin switches to a left-side navigation and content canvas.
- **Signature Elements:** A distinctive blue split-chevron ShopEZ mark; small amber offer tags; subtle pale-blue rounded category tiles.
- **Interaction Philosophy:** Every control has a clear result, immediate feedback and accessible focus; filters and quantities update in context; destructive admin operations ask for confirmation.
- **Animation:** Brief (140–220ms) color/transform transitions, restrained card lift on hover, reduced-motion support, no distracting autoplay.
- **Typography System:** Manrope for headings/brand and system sans-serif for UI/body; strong product-name and price hierarchy with tabular-looking totals.
- **Brand Essence:** A practical everyday marketplace that makes dependable finds quick to compare and easy to order. Personality: clear, capable, upbeat.
- **Brand Voice:** Direct, helpful, low-friction. Examples: “Good finds. No extra fuss.” and “Your next favorite, delivered.”
- **Wordmark & Logo:** Custom split-chevron basket/forward mark beside a bold ShopEZ wordmark, rendered as local SVG/CSS rather than relying on a font glyph.
- **Signature Brand Color:** ShopEZ electric blue `#2563EB`.

## Constraints and setup

The user's selected stack is MongoDB Atlas/Mongoose, not the managed platform's database. The current project enables the managed app server but leaves platform database off. Atlas credentials are absent, so supply only a placeholder in `.env.example`; README explains creating an Atlas database/user/network rule and setting `MONGODB_URI`. Use an HTTP-only JWT cookie with secure attributes on HTTPS and local development-safe handling, plus bearer-token support where appropriate. Do not check in secrets. COD only, no online payment. Seed at least 20 realistic products and provide demo image URLs. The project is initialized as a flexible Webdev app; keep its runtime and managed project configuration intact, create route manifest before the first dev server start, then declare the dev command through Webdev runtime management.
