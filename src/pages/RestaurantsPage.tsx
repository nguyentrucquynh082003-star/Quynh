import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, SlidersHorizontal, ArrowUpDown, LayoutGrid, List } from 'lucide-react';
import { Restaurant, FilterState } from '../types';
import { restaurantService } from '../services/restaurantService';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';
import { SearchBar } from '../components/common/SearchBar';
import { FilterPanel } from '../components/restaurant/FilterPanel';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { useLocation } from '../context/LocationContext';
import { calculateDistance } from '../lib/geoUtils';
import { useToast } from '../context/ToastContext';

export const RestaurantsPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { coords } = useLocation();
  const { showToast } = useToast();

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: '',
    priceRange: '',
    wouldReturn: '',
    minRating: null,
    maxRating: null,
    maxDistance: null,
    sortBy: 'rating_desc',
    onlyFavorites: false,
  });

  const loadRestaurants = async () => {
    try {
      setIsLoading(true);
      const data = await restaurantService.getRestaurants();
      setRestaurants(data);
    } catch (err) {
      console.error(err);
      showToast('Không thể tải danh sách quán', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const handleToggleFavorite = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const item = restaurants.find((r) => r.id === id);
    if (!item) return;

    const newFav = !item.is_favorite;
    setRestaurants((prev) =>
      prev.map((r) => (r.id === id ? { ...r, is_favorite: newFav } : r))
    );

    await restaurantService.toggleFavorite(id, newFav);
    showToast(newFav ? 'Đã thêm vào mục yêu thích ❤️' : 'Đã bỏ yêu thích', 'info');
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      category: '',
      priceRange: '',
      wouldReturn: '',
      minRating: null,
      maxRating: null,
      maxDistance: null,
      sortBy: 'rating_desc',
      onlyFavorites: false,
    });
  };

  // Filter & Sort Pipeline
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .map((r) => {
        const distance =
          coords && r.latitude && r.longitude
            ? calculateDistance(coords.latitude, coords.longitude, r.latitude, r.longitude)
            : null;
        return { ...r, distance: distance ?? undefined };
      })
      .filter((r) => {
        // Search query
        if (filters.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          const matchName = r.name.toLowerCase().includes(q);
          const matchAddress = r.address?.toLowerCase().includes(q);
          const matchCategory = r.category.toLowerCase().includes(q);
          if (!matchName && !matchAddress && !matchCategory) return false;
        }

        // Category
        if (filters.category && r.category !== filters.category) return false;

        // Price range
        if (filters.priceRange && r.price_range !== filters.priceRange) return false;

        // Would return
        if (filters.wouldReturn && r.would_return !== filters.wouldReturn) return false;

        // Rating
        if (filters.minRating !== null && r.overall_rating < filters.minRating) return false;
        if (filters.maxRating !== null && r.overall_rating > filters.maxRating) return false;

        // Favorites
        if (filters.onlyFavorites && !r.is_favorite) return false;

        return true;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case 'rating_desc':
            return b.overall_rating - a.overall_rating;
          case 'rating_asc':
            return a.overall_rating - b.overall_rating;
          case 'distance_asc':
            if (a.distance === undefined) return 1;
            if (b.distance === undefined) return -1;
            return a.distance - b.distance;
          case 'name_asc':
            return a.name.localeCompare(b.name);
          case 'date_desc':
          default:
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
  }, [restaurants, filters, coords]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
            Khám phá Quán ăn
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Tổng cộng {restaurants.length} quán ăn đã được bạn lưu lại trong nhật ký
          </p>
        </div>

        <Link to="/restaurants/new">
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
            Thêm quán mới
          </Button>
        </Link>
      </div>

      {/* Search & Actions Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1">
          <SearchBar
            value={filters.searchQuery}
            onChange={(val) => setFilters({ ...filters, searchQuery: val })}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Filter toggle button */}
          <Button
            variant={showFilters ? 'primary' : 'outline'}
            size="md"
            onClick={() => setShowFilters(!showFilters)}
            leftIcon={<SlidersHorizontal className="w-4 h-4" />}
          >
            Bộ lọc
            {(filters.category ||
              filters.priceRange ||
              filters.wouldReturn ||
              filters.minRating !== null ||
              filters.onlyFavorites) && (
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse ml-1" />
            )}
          </Button>

          {/* Sort Selector */}
          <div className="relative">
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
              className="appearance-none bg-white border border-stone-200/80 rounded-xl px-3.5 py-2.5 pr-8 text-xs font-semibold text-stone-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="rating_desc">⭐ Điểm cao nhất</option>
              <option value="rating_asc">⭐ Điểm thấp nhất</option>
              <option value="distance_asc">📍 Gần tôi nhất</option>
              <option value="date_desc">📅 Mới thêm gần đây</option>
              <option value="name_asc">🔤 Tên A-Z</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onReset={handleResetFilters}
          onClose={() => setShowFilters(false)}
        />
      )}

      {/* Restaurants List / Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl p-4 border border-stone-100 space-y-3">
              <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredRestaurants.length === 0 ? (
        <EmptyState
          title="Không tìm thấy quán ăn phù hợp"
          description="Hãy thử điều chỉnh bộ lọc hoặc thêm một quán ăn mới vào nhật ký của bạn."
          actionLabel="Đặt lại bộ lọc"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
};
