# Database Architecture & Schema Specification

## 1. Relational Entity Diagram
```
User (auth.users)
 ├── profiles (id, full_name, avatar_url, preferred_currency)
 ├── restaurants (id, name, address, lat, lon, category, price_range, ratings, would_return, is_favorite)
 │    ├── dishes (id, restaurant_id, name, price, category, image_url, is_favorite)
 │    └── visits (id, restaurant_id, visit_date, total_spent, transport, traffic, photos)
 │         └── dish_reviews (id, visit_id, dish_id, rating, taste, portion, price, comment, would_order_again)
```

## 2. Table Definitions
See complete DDL in `supabase/schema.sql`.

### `restaurants`
- Stores restaurant profiles, coordinates, categories, aggregate scores (1-10), and return status (`YES`, `MAYBE`, `NO`).

### `visits`
- Stores dining session records: date, companion, bill total, transport type, traffic notes, and meal photographs.

### `dishes`
- Stores menu items per restaurant with prices, descriptions, and favorite flags.

### `dish_reviews`
- Stores detailed multi-factor ratings per meal item: overall, taste, portion, price value, and comments.

## 3. Row Level Security (RLS)
All tables enforce strict Row Level Security ensuring `auth.uid() = user_id`.

## 4. Supabase Storage Buckets
- `restaurant-images`: Public read, authenticated user write.
- `dish-images`: Public read, authenticated user write.
- `avatars`: User profile photos.
