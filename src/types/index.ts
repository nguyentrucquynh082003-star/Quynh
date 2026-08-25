// Database Entity Types for Food Diary

export type WouldReturnStatus = 'YES' | 'MAYBE' | 'NO';

export type PriceRange = '$' | '$$' | '$$$' | '$$$$';

export type TransportType = 'motorbike' | 'car' | 'bus' | 'walk' | 'bicycle' | 'other';

export type RestaurantCategory = 
  | 'Vietnamese' 
  | 'Korean' 
  | 'Japanese' 
  | 'Chinese' 
  | 'Western' 
  | 'Cafe' 
  | 'Dessert' 
  | 'Fast Food' 
  | 'Street Food' 
  | 'Seafood' 
  | 'Vegetarian' 
  | 'Other';

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  preferred_currency?: string;
  created_at?: string;
}

export interface Restaurant {
  id: string;
  user_id: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  category: RestaurantCategory;
  price_range: PriceRange;
  phone?: string;
  website?: string;
  description?: string;
  cover_image?: string;
  
  // Aggregate / Overall Ratings (1-10)
  traffic_rating?: number;
  service_rating?: number;
  atmosphere_rating?: number;
  food_rating?: number;
  overall_rating: number;
  
  would_return: WouldReturnStatus;
  is_favorite: boolean;
  
  created_at: string;
  updated_at: string;

  // Virtual / Computed fields
  distance?: number; // Distance in km calculated from user location
  visit_count?: number;
  last_visit_date?: string;
  dishes?: Dish[];
}

export interface Visit {
  id: string;
  user_id: string;
  restaurant_id: string;
  restaurant_name?: string;
  restaurant?: Restaurant;
  visit_date: string;
  total_spent: number;
  transport?: TransportType;
  traffic_rating?: number;
  traffic_note?: string;
  companion?: string;
  general_note?: string;
  service_note?: string;
  photos?: string[];
  created_at: string;
  updated_at: string;
  
  // Nested reviews in this visit
  dish_reviews?: DishReview[];
}

export interface Dish {
  id: string;
  user_id: string;
  restaurant_id: string;
  restaurant_name?: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  image_url?: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;

  // Aggregated fields
  average_rating?: number;
  times_ordered?: number;
  reviews?: DishReview[];
}

export interface DishReview {
  id: string;
  user_id: string;
  visit_id: string;
  dish_id: string;
  dish_name?: string;
  restaurant_name?: string;
  restaurant_id?: string;
  rating: number; // 1-10
  taste_rating?: number;
  portion_rating?: number;
  price_rating?: number;
  comment?: string;
  would_order_again: boolean;
  created_at: string;
  updated_at: string;
}

export interface FilterState {
  searchQuery: string;
  category: string;
  priceRange: string;
  wouldReturn: string;
  minRating: number | null;
  maxRating: number | null;
  maxDistance: number | null;
  sortBy: 'rating_desc' | 'rating_asc' | 'distance_asc' | 'date_desc' | 'date_asc' | 'name_asc';
  onlyFavorites: boolean;
}

export interface StatisticsData {
  totalRestaurants: number;
  totalDishes: number;
  totalVisits: number;
  totalSpent: number;
  averageRating: number;
  highestRating: number;
  lowestRating: number;
  returnStats: {
    yes: number;
    maybe: number;
    no: number;
  };
  spendingByMonth: {
    month: string;
    amount: number;
    visits: number;
  }[];
  spendingByCategory: {
    category: string;
    amount: number;
    count: number;
  }[];
  ratingDistribution: {
    range: string;
    count: number;
  }[];
  topRestaurants: Restaurant[];
  topDishes: {
    dish: Dish;
    avgRating: number;
    orderCount: number;
  }[];
}
