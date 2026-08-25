# Food Diary Architecture & Technical Design

## 1. Overview
**Food Diary** is a personal restaurant journaling, review, and recommendation application designed to record dining experiences, track expenses, calculate distances, and map culinary adventures.

## 2. Directory Structure
```
d:\RỖNG\
├── public/                 # Static assets & icons
├── src/
│   ├── components/
│   │   ├── auth/           # ProtectedRoute, Auth widgets
│   │   ├── common/         # Button, Input, Modal, Rating, ImageUploader, etc.
│   │   ├── layout/         # Navbar, MobileNav, QuickAddModal, AppLayout
│   │   └── restaurant/     # RestaurantCard, FilterPanel, Forms
│   ├── context/            # AuthContext, LocationContext, ToastContext
│   ├── lib/                # supabaseClient, geoUtils, formatters, mockData
│   ├── pages/              # Dashboard, Restaurants, Visits, Dishes, Map, Stats, Profile
│   ├── routes/             # AppRoutes (React Router v6)
│   ├── services/           # restaurantService, visitService, dishService, statsService, storageService
│   ├── types/              # Strict TypeScript definitions
│   ├── App.tsx             # Root Application component
│   ├── main.tsx            # Vite DOM Mount point
│   └── index.css           # Tailwind base styles & custom animations
├── supabase/
│   └── schema.sql          # PostgreSQL DDL, Indexes, RLS Policies, Storage buckets
├── docs/                   # Full documentation
├── tailwind.config.js      # Warm food aesthetic color palettes & tokens
└── vite.config.ts          # Vite build config & aliases
```

## 3. Core Architectural Patterns
- **Layered Architecture**: Clear separation of UI Components, Business Services, and Backend Data Access (Supabase).
- **Graceful Fallback**: Local persistence & rich interactive demo data are seamlessly provided if Supabase environment variables are pending setup.
- **Mobile First Responsive Design**: Bottom floating bar, quick action speed-dial, and touch-optimized components.
