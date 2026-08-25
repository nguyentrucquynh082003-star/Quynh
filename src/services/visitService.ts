import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { Visit, DishReview } from '../types';
import { INITIAL_DEMO_VISITS, INITIAL_DEMO_REVIEWS, DEMO_USER_ID } from '../lib/mockData';

const LOCAL_STORAGE_VISITS_KEY = 'food_diary_visits';
const LOCAL_STORAGE_REVIEWS_KEY = 'food_diary_reviews';

function getLocalVisits(): Visit[] {
  const saved = localStorage.getItem(LOCAL_STORAGE_VISITS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_DEMO_VISITS;
    }
  }
  localStorage.setItem(LOCAL_STORAGE_VISITS_KEY, JSON.stringify(INITIAL_DEMO_VISITS));
  return INITIAL_DEMO_VISITS;
}

function saveLocalVisits(list: Visit[]) {
  localStorage.setItem(LOCAL_STORAGE_VISITS_KEY, JSON.stringify(list));
}

function getLocalReviews(): DishReview[] {
  const saved = localStorage.getItem(LOCAL_STORAGE_REVIEWS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_DEMO_REVIEWS;
    }
  }
  localStorage.setItem(LOCAL_STORAGE_REVIEWS_KEY, JSON.stringify(INITIAL_DEMO_REVIEWS));
  return INITIAL_DEMO_REVIEWS;
}

function saveLocalReviews(list: DishReview[]) {
  localStorage.setItem(LOCAL_STORAGE_REVIEWS_KEY, JSON.stringify(list));
}

export const visitService = {
  async getVisits(): Promise<Visit[]> {
    if (!isSupabaseConfigured) {
      const visits = getLocalVisits();
      const reviews = getLocalReviews();
      return visits.map((v) => ({
        ...v,
        dish_reviews: reviews.filter((r) => r.visit_id === v.id),
      }));
    }

    try {
      const { data, error } = await supabase
        .from('visits')
        .select(`
          *,
          restaurants:restaurant_id (id, name, cover_image, category, price_range),
          dish_reviews:dish_reviews (*)
        `)
        .order('visit_date', { ascending: false });

      if (error) throw error;
      return (data as any[])?.map((item) => ({
        ...item,
        restaurant_name: item.restaurants?.name,
        restaurant: item.restaurants,
      })) || [];
    } catch (err) {
      console.warn('Fallback local for getVisits:', err);
      return getLocalVisits();
    }
  },

  async getVisitsByRestaurant(restaurantId: string): Promise<Visit[]> {
    const allVisits = await this.getVisits();
    return allVisits.filter((v) => v.restaurant_id === restaurantId);
  },

  async getVisitById(id: string): Promise<Visit | null> {
    const allVisits = await this.getVisits();
    return allVisits.find((v) => v.id === id) || null;
  },

  async createVisitWithReviews(
    visitData: Omit<Visit, 'id' | 'created_at' | 'updated_at'>,
    reviews: Omit<DishReview, 'id' | 'visit_id' | 'created_at' | 'updated_at'>[]
  ): Promise<Visit> {
    if (!isSupabaseConfigured) {
      const visits = getLocalVisits();
      const allReviews = getLocalReviews();

      const newVisitId = 'visit-' + Math.random().toString(36).substring(2, 9);
      const newVisit: Visit = {
        ...visitData,
        id: newVisitId,
        user_id: visitData.user_id || DEMO_USER_ID,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const newReviews: DishReview[] = reviews.map((r) => ({
        ...r,
        id: 'rev-' + Math.random().toString(36).substring(2, 9),
        visit_id: newVisitId,
        user_id: visitData.user_id || DEMO_USER_ID,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      saveLocalVisits([newVisit, ...visits]);
      saveLocalReviews([...newReviews, ...allReviews]);

      return {
        ...newVisit,
        dish_reviews: newReviews,
      };
    }

    // Supabase Insert
    const { data: createdVisit, error: visitError } = await supabase
      .from('visits')
      .insert([visitData])
      .select()
      .single();

    if (visitError) throw visitError;

    if (reviews.length > 0) {
      const formattedReviews = reviews.map((r) => ({
        ...r,
        visit_id: createdVisit.id,
        user_id: visitData.user_id,
      }));

      const { error: reviewError } = await supabase
        .from('dish_reviews')
        .insert(formattedReviews);

      if (reviewError) {
        console.error('Error adding dish reviews:', reviewError);
      }
    }

    return createdVisit as Visit;
  },

  async deleteVisit(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) {
      const visits = getLocalVisits();
      const reviews = getLocalReviews();
      saveLocalVisits(visits.filter((v) => v.id !== id));
      saveLocalReviews(reviews.filter((r) => r.visit_id !== id));
      return true;
    }

    const { error } = await supabase
      .from('visits')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
};
