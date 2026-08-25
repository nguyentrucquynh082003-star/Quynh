import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { Dish, DishReview } from '../types';
import { INITIAL_DEMO_DISHES, INITIAL_DEMO_REVIEWS, DEMO_USER_ID } from '../lib/mockData';

const LOCAL_STORAGE_DISHES_KEY = 'food_diary_dishes';

function getLocalDishes(): Dish[] {
  const saved = localStorage.getItem(LOCAL_STORAGE_DISHES_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_DEMO_DISHES;
    }
  }
  localStorage.setItem(LOCAL_STORAGE_DISHES_KEY, JSON.stringify(INITIAL_DEMO_DISHES));
  return INITIAL_DEMO_DISHES;
}

function saveLocalDishes(list: Dish[]) {
  localStorage.setItem(LOCAL_STORAGE_DISHES_KEY, JSON.stringify(list));
}

export const dishService = {
  async getDishes(restaurantId?: string): Promise<Dish[]> {
    if (!isSupabaseConfigured) {
      let dishes = getLocalDishes();
      if (restaurantId) {
        dishes = dishes.filter((d) => d.restaurant_id === restaurantId);
      }
      return dishes;
    }

    try {
      let query = supabase
        .from('dishes')
        .select(`
          *,
          restaurants:restaurant_id (name)
        `);

      if (restaurantId) {
        query = query.eq('restaurant_id', restaurantId);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data as any[])?.map((item) => ({
        ...item,
        restaurant_name: item.restaurants?.name,
      })) || [];
    } catch (err) {
      console.warn('Fallback local for getDishes:', err);
      let dishes = getLocalDishes();
      if (restaurantId) {
        dishes = dishes.filter((d) => d.restaurant_id === restaurantId);
      }
      return dishes;
    }
  },

  async getDishById(id: string): Promise<Dish | null> {
    const dishes = await this.getDishes();
    return dishes.find((d) => d.id === id) || null;
  },

  async getDishDetailWithComparison(id: string): Promise<{
    dish: Dish | null;
    reviews: DishReview[];
    averageRating: number;
    crossRestaurantStats: {
      restaurantId: string;
      restaurantName: string;
      avgRating: number;
      timesOrdered: number;
    }[];
  }> {
    const dish = await this.getDishById(id);
    if (!dish) {
      return { dish: null, reviews: [], averageRating: 0, crossRestaurantStats: [] };
    }

    // In demo or live, get all reviews for this dish (or same dish name across restaurants)
    const allDishes = await this.getDishes();
    const sameDishes = allDishes.filter(
      (d) => d.name.toLowerCase().trim() === dish.name.toLowerCase().trim()
    );

    // Get reviews
    const savedReviews = localStorage.getItem('food_diary_reviews');
    const allReviews: DishReview[] = savedReviews ? JSON.parse(savedReviews) : INITIAL_DEMO_REVIEWS;

    const dishReviews = allReviews.filter((r) => sameDishes.some((d) => d.id === r.dish_id));

    const avgRating =
      dishReviews.length > 0
        ? dishReviews.reduce((sum, r) => sum + r.rating, 0) / dishReviews.length
        : 8.5;

    // Cross-restaurant breakdown
    const crossRestaurantStats = sameDishes.map((d) => {
      const revs = allReviews.filter((r) => r.dish_id === d.id);
      const rating = revs.length > 0 ? revs.reduce((sum, r) => sum + r.rating, 0) / revs.length : 8.0;
      return {
        restaurantId: d.restaurant_id,
        restaurantName: d.restaurant_name || 'Quán ăn',
        avgRating: Math.round(rating * 10) / 10,
        timesOrdered: revs.length || 1,
      };
    });

    return {
      dish,
      reviews: dishReviews,
      averageRating: Math.round(avgRating * 10) / 10,
      crossRestaurantStats,
    };
  },

  async createDish(dish: Omit<Dish, 'id' | 'created_at' | 'updated_at'>): Promise<Dish> {
    if (!isSupabaseConfigured) {
      const dishes = getLocalDishes();
      const newDish: Dish = {
        ...dish,
        id: 'dish-' + Math.random().toString(36).substring(2, 9),
        user_id: dish.user_id || DEMO_USER_ID,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      saveLocalDishes([newDish, ...dishes]);
      return newDish;
    }

    const { data, error } = await supabase
      .from('dishes')
      .insert([dish])
      .select()
      .single();

    if (error) throw error;
    return data as Dish;
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<boolean> {
    if (!isSupabaseConfigured) {
      const dishes = getLocalDishes();
      const index = dishes.findIndex((d) => d.id === id);
      if (index !== -1) {
        dishes[index].is_favorite = isFavorite;
        saveLocalDishes(dishes);
        return true;
      }
      return false;
    }

    const { error } = await supabase
      .from('dishes')
      .update({ is_favorite: isFavorite })
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  async deleteDish(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) {
      const dishes = getLocalDishes();
      saveLocalDishes(dishes.filter((d) => d.id !== id));
      return true;
    }

    const { error } = await supabase
      .from('dishes')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
};
