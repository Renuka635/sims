# Smart Inventory Management System (SIMS)

A modern, full-stack inventory management system built for hackathons and production environments. It helps businesses track product catalog levels, monitor transaction movements, manage suppliers, and trigger low-stock alerts through interactive charts and clean user interfaces.

---

## Technical Stack
- **Frontend**: React.js (Vite, JavaScript), Tailwind CSS v4, Recharts, Lucide Icons, React Router DOM v6
- **Backend**: Node.js, Express.js, JWT Authentication, bcryptjs
- **Database**: MongoDB (via Mongoose ODM)

---

## Core Features
1. **JWT Authentication**: Protected route locks, session persistence, and role-based permissions (Admin vs. Inventory Manager).
2. **Interactive Analytics Dashboard**: Visual graphs indicating category stock distributions (PieChart) and monthly stock flow trends (BarChart).
3. **Inventory Catalog CRUD**: Search, sort, and filter assets by categories or critical stock levels.
4. **Logistics Transaction Ledger**: Automated delta updates tracking "Stock In", "Stock Out" with invoice references and operator stamps.
5. **Real-time Alert Bubbles**: Top nav notification panels updating alerts when inventory levels cross threshold triggers.
6. **Supplier Directories**: Linked supplier registries that prevent database deletions if active products are associated.
7. **CSV Report Exporting**: One-click download logs for inventory status, alerts, and transaction history.

---

## Project Structure
```
SIMS/
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── config/           # Database configuration
│   │   ├── controllers/      # Route controllers (logic)
│   │   ├── middleware/       # JWT protection & permissions
│   │   ├── models/           # Mongoose schemas
│   │   └── routes/           # API endpoints routing
│   ├── seed.js               # Database population script
│   ├── .env                  # Environment configurations
│   └── package.json
├── frontend/                 # React UI
│   ├── src/
│   │   ├── components/       # Layouts, protect wraps, modals
│   │   ├── context/          # Auth state provider
│   │   ├── pages/            # View pages (Dashboard, Catalog, etc.)
│   │   ├── services/         # API HTTP request clients
│   │   ├── App.jsx           # App shell & router mappings
│   │   └── index.css         # CSS base + Tailwind CSS v4 imports
│   ├── vite.config.js        # Vite build configurations
│   └── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (running on `localhost:27017` or specify a cloud cluster connection string)

### 1. Database & Backend Setup
1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. (Optional) Edit the `.env` file to customize environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/sims
   JWT_SECRET=sims_jwt_secret_key_12345
   ```
3. Seed the database with sample suppliers, products, and historical data (make sure MongoDB is running):
   ```bash
   npm run seed
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server runs at `http://localhost:5000`.*

### 2. Frontend React Setup
1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The application runs at `http://localhost:5173`.*

---

## Demo Credentials
To explore the system, log in using these pre-seeded demo accounts:

| Role | Email | Password |
|---|---|---|
| **System Administrator** | `admin@sims.com` | `password123` |
| **Inventory Manager** | `manager@sims.com` | `password123` |

*Or you can register a new custom account directly on the register screen.*
