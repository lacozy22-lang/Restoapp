# 🍛 Warung Selera Nusantara — Full-Stack Restaurant System

A production-ready restaurant website and admin dashboard built for Indonesian customers. Features online ordering, table reservations, WhatsApp integration, Midtrans/Xendit payment gateways, and a complete admin panel.

---

## 📋 Tech Stack

| Layer       | Technology                                      |
|-------------|------------------------------------------------|
| Frontend    | Next.js 14 (App Router), TailwindCSS, Zustand  |
| Backend     | Node.js, Express, TypeScript                   |
| Database    | PostgreSQL + Prisma ORM                        |
| Payments    | Midtrans Snap & Xendit Invoice                 |
| Deployment  | Docker, Docker Compose, Nginx                  |

---

## 🗂️ Project Structure

```
restaurant-project/
├── frontend/
│   └── src/
│       ├── app/                    # Next.js App Router pages
│       │   ├── page.tsx            # Homepage
│       │   ├── menu/               # Menu catalog
│       │   ├── cart/               # Shopping cart
│       │   ├── checkout/           # Checkout + payment
│       │   ├── reservation/        # Table reservation
│       │   ├── gallery/            # Photo gallery
│       │   ├── contact/            # Contact + Maps
│       │   └── admin/              # Admin dashboard
│       │       ├── login/          # Admin authentication
│       │       ├── dashboard/      # Analytics overview
│       │       ├── menus/          # Menu CRUD
│       │       ├── categories/     # Category management
│       │       ├── orders/         # Order management
│       │       ├── reservations/   # Reservation management
│       │       ├── gallery/        # Gallery management
│       │       └── promos/         # Promotions management
│       ├── components/
│       │   ├── layout/             # Navbar, Footer
│       │   └── menu/               # MenuCard
│       └── lib/                    # API client, stores
│
├── backend/
│   ├── src/
│   │   ├── controllers/            # Business logic
│   │   ├── routes/                 # API route definitions
│   │   └── middleware/             # Auth, validation
│   └── prisma/
│       ├── schema.prisma           # Database schema
│       └── seed.ts                 # Demo data seeder
│
├── nginx/
│   └── nginx.conf                  # Reverse proxy config
│
├── docker-compose.yml
└── .env.example
```

---

## 🚀 Quick Start

### Option A — Docker (Recommended)

```bash
# 1. Clone the project
git clone https://github.com/yourname/warung-selera.git
cd warung-selera

# 2. Setup environment
cp .env.example .env
# Edit .env with your actual values

# 3. Start all services
docker compose up -d

# 4. Run database migrations + seed
docker compose exec backend npx prisma migrate dev
docker compose exec backend npx ts-node prisma/seed.ts

# 5. Open browser
open http://localhost:3000          # Website
open http://localhost:3000/admin    # Admin panel
```

### Option B — Local Development

**Prerequisites:** Node.js 20+, PostgreSQL 14+

```bash
# ──── BACKEND ────
cd backend
cp .env.example .env
# Set DATABASE_URL in .env

npm install
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev
# API running at http://localhost:5000

# ──── FRONTEND (new terminal) ────
cd frontend
cp .env.example .env
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api

npm install
npm run dev
# App running at http://localhost:3000
```

---

## 🔑 Default Admin Credentials

```
Email:    admin@warungselera.id
Password: admin123
```

> ⚠️ Change these immediately in production!

---

## 🗄️ Database Schema

### Tables

| Table            | Description                          |
|------------------|--------------------------------------|
| `User`           | Admin/staff accounts                 |
| `MenuCategory`   | Food categories (Makanan, Minuman)   |
| `Menu`           | Menu items with price, labels        |
| `MenuLabel`      | Many-to-many labels per menu         |
| `Order`          | Customer orders                      |
| `OrderItem`      | Line items per order                 |
| `Reservation`    | Table reservations                   |
| `GalleryImage`   | Restaurant photo gallery             |
| `Promo`          | Promotional banners                  |

### Key Enums

```
OrderStatus:      PENDING → PROCESSING → COMPLETED | CANCELLED
PaymentStatus:    UNPAID → PAID | REFUNDED
ReservationStatus: PENDING → CONFIRMED → COMPLETED | CANCELLED
LabelType:        BEST_SELLER, SPICY, PROMO, NEW, VEGETARIAN
OrderType:        DELIVERY, PICKUP, DINE_IN
```

---

## 🌐 API Endpoints

### Public Endpoints

```
GET    /api/menus              List menus (filter by category, search, featured)
GET    /api/menus/:slug        Single menu detail
GET    /api/categories         List active categories
GET    /api/gallery            Gallery images
GET    /api/promos             Active promotions
POST   /api/orders             Create new order
GET    /api/orders/track/:no   Track order by number
POST   /api/reservations       Create reservation
POST   /api/payments/midtrans/webhook  Payment notification
POST   /api/payments/xendit/webhook    Payment notification
```

### Admin Endpoints (Bearer Token Required)

```
POST   /api/auth/login         Admin login
GET    /api/auth/me            Current user
GET    /api/dashboard/stats    Analytics data
GET    /api/orders             List all orders
PATCH  /api/orders/:id/status  Update order status
GET    /api/reservations       List reservations
PATCH  /api/reservations/:id/status  Update reservation
POST   /api/menus              Create menu
PUT    /api/menus/:id          Update menu
DELETE /api/menus/:id          Delete (soft) menu
POST   /api/categories         Create category
PUT    /api/categories/:id     Update category
POST   /api/gallery            Add gallery image
DELETE /api/gallery/:id        Remove gallery image
POST   /api/promos             Create promo
PUT    /api/promos/:id         Update promo
POST   /api/uploads            Upload image file
```

---

## 💳 Payment Integration

### Midtrans Setup

1. Register at [dashboard.midtrans.com](https://dashboard.midtrans.com)
2. Get Sandbox keys from **Settings → Access Keys**
3. Set in `.env`:
   ```
   MIDTRANS_SERVER_KEY=SB-Mid-server-xxx
   MIDTRANS_CLIENT_KEY=SB-Mid-client-xxx
   MIDTRANS_ENV=sandbox
   ```
4. Add Snap.js to frontend: in `layout.tsx` add:
   ```html
   <Script src="https://app.sandbox.midtrans.com/snap/snap.js" data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY} />
   ```
5. Set webhook URL in Midtrans dashboard:
   `https://yourdomain.com/api/payments/midtrans/webhook`

### Xendit Setup

1. Register at [dashboard.xendit.co](https://dashboard.xendit.co)
2. Get API keys from **Settings → API Keys**
3. Set in `.env`:
   ```
   XENDIT_SECRET_KEY=xnd_development_xxx
   ```
4. Set webhook URL: `https://yourdomain.com/api/payments/xendit/webhook`

---

## 🏭 Production Deployment

```bash
# Build for production
docker compose -f docker-compose.yml up -d --build

# Run migrations
docker compose exec backend npx prisma migrate deploy

# View logs
docker compose logs -f backend
docker compose logs -f frontend
```

### Environment Checklist

- [ ] `JWT_SECRET` — minimum 32 random characters
- [ ] `POSTGRES_PASSWORD` — strong password
- [ ] `NODE_ENV=production`
- [ ] `MIDTRANS_ENV=production` when ready for live payments
- [ ] Update CORS in backend with production domain
- [ ] Set up SSL certificates in nginx

---

## 📱 Features Summary

### Customer Website
- ✅ Home page with hero, featured menus, promo banners
- ✅ Menu catalog with category filter + search
- ✅ Shopping cart with quantity management
- ✅ Checkout with delivery/pickup/dine-in options
- ✅ Midtrans & Xendit payment integration
- ✅ Table reservation form
- ✅ Masonry photo gallery with lightbox
- ✅ Contact page with Google Maps embed
- ✅ WhatsApp chat button
- ✅ Fully mobile responsive

### Admin Dashboard
- ✅ Secure JWT authentication
- ✅ Dashboard analytics (orders, revenue, reservations)
- ✅ Menu CRUD with image, labels, categories
- ✅ Order management with real-time status updates
- ✅ Reservation management with confirmation flow
- ✅ Gallery management
- ✅ Promotions management

---

## 🔧 Customization

### Change Restaurant Info
Edit `frontend/.env.local`:
```
NEXT_PUBLIC_RESTAURANT_NAME="Nama Restoran Anda"
NEXT_PUBLIC_WHATSAPP_NUMBER=6281234567890
```

### Add Menu Categories
```bash
# Via API
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Mie & Pasta","icon":"🍜","sortOrder":4}'
```

### Seed Custom Data
Edit `backend/prisma/seed.ts` and run:
```bash
cd backend && npx ts-node prisma/seed.ts
```

---

## 📝 License

MIT — Free to use for personal and commercial projects.

---

Built with ❤️ for Indonesian culinary businesses.
