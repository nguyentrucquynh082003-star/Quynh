import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export const storageService = {
  async uploadImage(file: File, bucket: 'restaurant-images' | 'dish-images' | 'avatars' = 'restaurant-images'): Promise<string | null> {
    if (!isSupabaseConfigured) {
      // In local demo mode, create a local preview URL
      return URL.createObjectURL(file);
    }

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        throw uploadError;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      return data.publicUrl;
    } catch (err) {
      console.error('Upload failed:', err);
      // Fallback
      return URL.createObjectURL(file);
    }
  },

  async deleteImage(url: string, bucket: 'restaurant-images' | 'dish-images' | 'avatars' = 'restaurant-images'): Promise<boolean> {
    if (!isSupabaseConfigured || !url) return true;

    try {
      const parts = url.split('/');
      const fileName = parts[parts.length - 1];
      if (!fileName) return true;

      const { error } = await supabase.storage.from(bucket).remove([fileName]);
      if (error) {
        console.warn('Storage remove error:', error);
      }
      return true;
    } catch (err) {
      console.error('Delete image error:', err);
      return false;
    }
  }
};
