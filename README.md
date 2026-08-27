# ShopSphere — Full-Stack Multi-Filter E-Commerce Marketplace

A high-performance, full-stack product catalog and browsing marketplace built with **React (Vite + Tailwind CSS)** and a **Node.js / Express / MongoDB** backend. Engineered for high-traffic catalogues with dynamic multi-criteria database filtering, sorting, server-side pagination, instant reactive updates, URL filter synchronization, and light/dark mode support.

---

## 🚀 Key Features

- **Multi-Filter Sidebar & Intersection Querying**:
  - **Category Checklist**: Multi-select categories dynamically fetched from the database with product counts.
  - **Dual-Point Price Range Slider**: Visual range slider with min/max bounds, currency formatting (₹), and collision prevention (`min <= max`).
  - **Customer Rating Filter**: Radio-style minimum star rating selection (5★, 4★+, 3★+, 2★+, 1★+).
  - **Keyword Search**: Backend-driven search across product names, brands, and descriptions with automatic 350ms debouncing.
  - **Instant Live Updates**: Results refresh immediately upon filter change without requiring manual "Apply" buttons.
- **Server-Side Pagination & Sorting**:
  - Paginated data fetching (default 12 items/page) with full page navigation, jump buttons, and responsive item ranges.
  - Sorting options: *Featured (Default)*, *Price: Low to High*, *Price: High to Low*, *Top Rated First*, *Name: A to Z*, *Name: Z to A*, *Newest Arrivals*.
- **URL Synchronization & State Persistence**:
  - Filter state is bidirectionally synced with browser URL query parameters (`/products?category=Electronics,Apparel&minPrice=1000&maxPrice=50000&rating=4&sort=price_asc&page=1`), enabling shareable URLs, page refreshes, and back/forward browser history support.
- **Product Details Page (`/products/:id`)**:
  - Detailed product view showcasing high-resolution imagery, verified reviews, key highlights & specifications, stock availability, and breadcrumbs preserving navigation context.
- **Light & Dark Theme Toggle**:
  - Native Tailwind dark mode support with automatic system preference detection and `localStorage` persistence.
- **Polished UI / UX**:
  - Shimmering skeleton cards during network requests.
  - Informative Empty States with one-click "Reset Filters" action.
  - Error states with retry capability.
  - Mobile responsive drawer filter modal.
  - 126 realistic sample products seeded across 8 diverse categories.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 (JSX only — no TypeScript/TSX)
- **Bundler**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM (v6)
- **API Client**: Centralized Axios instance with base URL environment configuration
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Middleware**: CORS, Dotenv, Morgan, Custom Central Error Handling
- **Database Indexing**: Compound indexes (`{ category: 1, price: 1, rating: -1 }`) and text search indexes

---

## 📁 Project Structure

```
ecommerce-filter-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection logic
│   ├── controllers/
│   │   └── productController.js  # Dynamic query filtering, sorting, pagination
│   ├── middleware/
│   │   └── errorMiddleware.js    # 404 & Centralized error handler
│   ├── models/
│   │   └── Product.js            # Mongoose Product schema & indexes
│   ├── routes/
│   │   └── productRoutes.js      # REST API route declarations
│   ├── seed/
│   │   └── seedProducts.js       # 126 realistic products seed script
│   ├── .env                      # Backend environment variables
│   ├── package.json
│   └── server.js                 # Express server entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js          # Central Axios configuration
│   │   ├── components/
│   │   │   ├── Header.jsx        # Top navbar, search, logo, theme toggle
│   │   │   ├── FilterSidebar.jsx # Sticky sidebar & mobile drawer
│   │   │   ├── PriceRange.jsx    # Dual-point range slider
│   │   │   ├── RatingFilter.jsx  # Star rating radio filter
│   │   │   ├── ProductCard.jsx   # Product card with badges & pricing
│   │   │   ├── ProductGrid.jsx   # Grid & state coordinator
│   │   │   ├── SortDropdown.jsx  # Sorting selector
│   │   │   ├── Pagination.jsx    # Server-side pagination controls
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   ├── EmptyState.jsx    # No-results state with reset CTA
│   │   │   └── ErrorState.jsx    # Error state with retry CTA
│   │   ├── context/
│   │   │   └── ThemeContext.jsx  # Dark/Light theme provider
│   │   ├── hooks/
│   │   │   └── useDebounce.js    # Custom debounce hook
│   │   ├── pages/
│   │   │   ├── Products.jsx      # Main catalog browsing page
│   │   │   └── ProductDetails.jsx# Detailed product view
│   │   ├── utils/
│   │   │   └── formatters.js     # Currency & review formatting
│   │   ├── App.jsx               # Routes configuration
│   │   ├── index.css             # Tailwind base & custom slider styles
│   │   └── main.jsx              # React DOM root
│   ├── .env                      # Frontend environment variables
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## ⚡ Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Backend Setup
```bash
cd backend
npm install

# Seed the database with 126 realistic products
node seed/seedProducts.js

# Start backend server (runs on port 5000)
npm start
# or for development mode:
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install

# Start Vite development server (runs on port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser to view the application.

---

## 📡 REST API Documentation

### 1. `GET /api/products`
Fetch products with dynamic multi-filtering, sorting, and pagination.

**Query Parameters:**
| Parameter | Type | Example | Description |
|---|---|---|---|
| `search` | String | `headphone` | Substring match across title, brand, and description |
| `category` | String | `Electronics,Footwear` | Comma-separated category names |
| `minPrice` | Number | `1000` | Minimum product price in INR |
| `maxPrice` | Number | `50000` | Maximum product price in INR |
| `rating` | Number | `4` | Minimum star rating (1 to 5) |
| `sort` | String | `price_asc` | `default`, `price_asc`, `price_desc`, `rating_desc`, `name_asc`, `name_desc`, `newest` |
| `page` | Number | `1` | Current page number (default: 1) |
| `limit` | Number | `12` | Items per page (default: 12) |

**Sample Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "_id": "67be8...",
        "name": "Sony WH-1000XM5 Wireless Headphones",
        "description": "Industry-leading noise cancellation...",
        "category": "Electronics",
        "brand": "Sony",
        "price": 29990,
        "originalPrice": 34990,
        "rating": 4.7,
        "reviewCount": 890,
        "availability": "in_stock",
        "image": "https://images.unsplash.com/photo-...",
        "features": ["30-hour Battery", "Auto NC"]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "totalProducts": 126,
      "totalPages": 11,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### 2. `GET /api/products/categories`
Returns distinct categories with live product count in inventory.

### 3. `GET /api/products/price-bounds`
Returns global minimum and maximum prices across the entire product catalog.

### 4. `GET /api/products/:id`
Returns single product by MongoDB ID.
