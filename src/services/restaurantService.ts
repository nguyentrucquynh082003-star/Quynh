import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { Restaurant, FilterState } from '../types';
import { INITIAL_DEMO_RESTAURANTS, DEMO_USER_ID } from '../lib/mockData';

// Local storage key for demo persistence
const LOCAL_STORAGE_RESTAURANTS_KEY = 'food_diary_restaurants';

function getLocalRestaurants(): Restaurant[] {
  const saved = localStorage.getItem(LOCAL_STORAGE_RESTAURANTS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_DEMO_RESTAURANTS;
    }
  }
  localStorage.setItem(LOCAL_STORAGE_RESTAURANTS_KEY, JSON.stringify(INITIAL_DEMO_RESTAURANTS));
  return INITIAL_DEMO_RESTAURANTS;
}

function saveLocalRestaurants(list: Restaurant[]) {
  localStorage.setItem(LOCAL_STORAGE_RESTAURANTS_KEY, JSON.stringify(list));
}

export const restaurantService = {
  async getRestaurants(userId?: string): Promise<Restaurant[]> {
    if (!isSupabaseConfigured) {
      return getLocalRestaurants();
    }

    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .order('overall_rating', { ascending: false });

      if (error) throw error;
      return (data as Restaurant[]) || [];
    } catch (err) {
      console.warn('Using local fallback for getRestaurants due to error:', err);
      return getLocalRestaurants();
    }
  },

  async getRestaurantById(id: string): Promise<Restaurant | null> {
    if (!isSupabaseConfigured) {
      const local = getLocalRestaurants();
      return local.find((r) => r.id === id) || null;
    }

    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Restaurant;
    } catch (err) {
      const local = getLocalRestaurants();
      return local.find((r) => r.id === id) || null;
    }
  },

  async createRestaurant(restaurant: Omit<Restaurant, 'id' | 'created_at' | 'updated_at'>): Promise<Restaurant> {
    if (!isSupabaseConfigured) {
      const local = getLocalRestaurants();
      const newRestaurant: Restaurant = {
        ...restaurant,
        id: 'rest-' + Math.random().toString(36).substring(2, 9),
        user_id: restaurant.user_id || DEMO_USER_ID,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const updated = [newRestaurant, ...local];
      saveLocalRestaurants(updated);
      return newRestaurant;
    }

    const { data, error } = await supabase
      .from('restaurants')
      .insert([restaurant])
      .select()
      .single();

    if (error) throw error;
    return data as Restaurant;
  },

  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<Restaurant> {
    if (!isSupabaseConfigured) {
      const local = getLocalRestaurants();
      const index = local.findIndex((r) => r.id === id);
      if (index === -1) throw new Error('Restaurant not found');
      
      const updatedItem = {
        ...local[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      local[index] = updatedItem;
      saveLocalRestaurants(local);
      return updatedItem;
    }

    const { data, error } = await supabase
      .from('restaurants')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Restaurant;
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<boolean> {
    if (!isSupabaseConfigured) {
      const local = getLocalRestaurants();
      const index = local.findIndex((r) => r.id === id);
      if (index !== -1) {
        local[index].is_favorite = isFavorite;
        saveLocalRestaurants(local);
        return true;
      }
      return false;
    }

    const { error } = await supabase
      .from('restaurants')
      .update({ is_favorite: isFavorite })
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  async deleteRestaurant(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) {
      const local = getLocalRestaurants();
      const filtered = local.filter((r) => r.id !== id);
      saveLocalRestaurants(filtered);
      return true;
    }

    const { error } = await supabase
      .from('restaurants')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
};
