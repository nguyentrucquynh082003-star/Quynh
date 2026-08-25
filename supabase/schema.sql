-- ==============================================================================
-- FOOD DIARY DATABASE SCHEMA (PostgreSQL / Supabase)
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (Custom profile info linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  preferred_currency text default 'VND',
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 2. RESTAURANTS TABLE
create table if not exists public.restaurants (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null default auth.uid(),
  name text not null,
  address text,
  latitude double precision,
  longitude double precision,
  category text not null default 'Other',
  price_range text not null default '$$',
  phone text,
  website text,
  description text,
  cover_image text,
  
  -- Aggregate / Overall ratings (1.0 to 10.0)
  traffic_rating numeric(3,1),
  service_rating numeric(3,1),
  atmosphere_rating numeric(3,1),
  food_rating numeric(3,1),
  overall_rating numeric(3,1) not null default 8.0,
  
  would_return text not null default 'YES' check (would_return in ('YES', 'MAYBE', 'NO')),
  is_favorite boolean not null default false,
  
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 3. VISITS TABLE (Visit History)
create table if not exists public.visits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null default auth.uid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade not null,
  visit_date date not null default current_date,
  total_spent numeric(12,2) not null default 0,
  transport text default 'motorbike',
  traffic_rating numeric(3,1),
  traffic_note text,
  companion text,
  general_note text,
  service_note text,
  photos text[] default array[]::text[],
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 4. DISHES TABLE
create table if not exists public.dishes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null default auth.uid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade not null,
  name text not null,
  description text,
  price numeric(12,2) not null default 0,
  category text,
  image_url text,
  is_favorite boolean not null default false,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 5. DISH REVIEWS TABLE (Reviews per Visit)
create table if not exists public.dish_reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null default auth.uid(),
  visit_id uuid references public.visits(id) on delete cascade not null,
  dish_id uuid references public.dishes(id) on delete cascade not null,
  rating numeric(3,1) not null default 8.0 check (rating >= 1 and rating <= 10),
  taste_rating numeric(3,1) check (taste_rating >= 1 and taste_rating <= 10),
  portion_rating numeric(3,1) check (portion_rating >= 1 and portion_rating <= 10),
  price_rating numeric(3,1) check (price_rating >= 1 and price_rating <= 10),
  comment text,
  would_order_again boolean not null default true,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- ==============================================================================
-- INDEXES FOR HIGH QUERY PERFORMANCE
-- ==============================================================================
create index if not exists idx_restaurants_user_id on public.restaurants(user_id);
create index if not exists idx_restaurants_category on public.restaurants(category);
create index if not exists idx_restaurants_rating on public.restaurants(overall_rating desc);
create index if not exists idx_visits_user_restaurant on public.visits(user_id, restaurant_id, visit_date desc);
create index if not exists idx_dishes_user_restaurant on public.dishes(user_id, restaurant_id);
create index if not exists idx_dish_reviews_dish_visit on public.dish_reviews(dish_id, visit_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.visits enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_reviews enable row level security;

-- Profiles Policies
create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- Restaurants Policies
create policy "Users can view their own restaurants" on public.restaurants
  for select using (auth.uid() = user_id);

create policy "Users can insert their own restaurants" on public.restaurants
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own restaurants" on public.restaurants
  for update using (auth.uid() = user_id);

create policy "Users can delete their own restaurants" on public.restaurants
  for delete using (auth.uid() = user_id);

-- Visits Policies
create policy "Users can view their own visits" on public.visits
  for select using (auth.uid() = user_id);

create policy "Users can insert their own visits" on public.visits
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own visits" on public.visits
  for update using (auth.uid() = user_id);

create policy "Users can delete their own visits" on public.visits
  for delete using (auth.uid() = user_id);

-- Dishes Policies
create policy "Users can view their own dishes" on public.dishes
  for select using (auth.uid() = user_id);

create policy "Users can insert their own dishes" on public.dishes
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own dishes" on public.dishes
  for update using (auth.uid() = user_id);

create policy "Users can delete their own dishes" on public.dishes
  for delete using (auth.uid() = user_id);

-- Dish Reviews Policies
create policy "Users can view their own dish reviews" on public.dish_reviews
  for select using (auth.uid() = user_id);

create policy "Users can insert their own dish reviews" on public.dish_reviews
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own dish reviews" on public.dish_reviews
  for update using (auth.uid() = user_id);

create policy "Users can delete their own dish reviews" on public.dish_reviews
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- STORAGE BUCKETS CONFIGURATION (To be run in Supabase SQL editor)
-- ==============================================================================
insert into storage.buckets (id, name, public) 
values 
  ('restaurant-images', 'restaurant-images', true),
  ('dish-images', 'dish-images', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Public image access" on storage.objects
  for select using (bucket_id in ('restaurant-images', 'dish-images', 'avatars'));

create policy "Authenticated users can upload images" on storage.objects
  for insert with check (
    bucket_id in ('restaurant-images', 'dish-images', 'avatars')
    and auth.role() = 'authenticated'
  );

create policy "Users can update their own uploaded images" on storage.objects
  for update using (auth.uid() = owner);

create policy "Users can delete their own uploaded images" on storage.objects
  for delete using (auth.uid() = owner);
