import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Utensils,
  CalendarPlus,
  Store,
  Heart,
  Star,
  MapPin,
  TrendingUp,
  Compass,
  ArrowRight,
  Sparkles,
  Plus,
  DollarSign,
  History,
  Navigation
} from 'lucide-react';
import { Restaurant, Dish, Visit, StatisticsData } from '../types';
import { restaurantService } from '../services/restaurantService';
import { visitService } from '../services/visitService';
import { dishService } from '../services/dishService';
import { statsService } from '../services/statsService';
import { RestaurantCard } from '../components/restaurant/RestaurantCard';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { formatCurrency, formatDate, getWouldReturnLabel } from '../lib/formatters';
import { useLocation } from '../context/LocationContext';
import { calculateDistance, formatDistance } from '../lib/geoUtils';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { coords, hasPermission, requestLocation } = useLocation();

  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [topRestaurants, setTopRestaurants] = useState<Restaurant[]>([]);
  const [favoriteDishes, setFavoriteDishes] = useState<Dish[]>([]);
  const [recentVisits, setRecentVisits] = useState<Visit[]>([]);
  const [nearbyRestaurants, setNearbyRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        const [statsData, allRestaurants, allVisits, allDishes] = await Promise.all([
          statsService.getStatistics(),
          restaurantService.getRestaurants(),
          visitService.getVisits(),
          dishService.getDishes(),
        ]);

        setStats(statsData);
        setTopRestaurants(allRestaurants.slice(0, 3));
        setFavoriteDishes(allDishes.filter((d) => d.is_favorite).slice(0, 4));
        setRecentVisits(allVisits.slice(0, 4));

        // Nearby
        if (coords) {
          const withDist = allRestaurants
            .map((r) => ({
              ...r,
              distance:
                r.latitude && r.longitude
                  ? calculateDistance(coords.latitude, coords.longitude, r.latitude, r.longitude) ?? undefined
                  : undefined,
            }))
            .filter((r) => r.distance !== undefined)
            .sort((a, b) => (a.distance || 0) - (b.distance || 0))
            .slice(0, 3);
          setNearbyRestaurants(withDist);
        } else {
          setNearbyRestaurants(allRestaurants.slice(0, 3));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [coords]);

  return (
    <div className="space-y-8">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-amber-600 to-orange-500 p-6 sm:p-10 text-white shadow-elevated">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-white/20 backdrop-blur-md text-xs font-bold text-amber-100">
            <Sparkles className="w-3.5 h-3.5" />
            Nhật ký ẩm thực cá nhân của {user?.full_name || 'bạn'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
            Hôm nay bạn muốn thưởng thức món gì?
          </h1>
          <p className="text-sm text-amber-100 leading-relaxed">
            Lưu lại từng bữa ăn ngon, quán quen yêu thích và những trải nghiệm phục vụ chân thực nhất.
          </p>

          {/* Quick Action Buttons */}
          <div className="pt-3 flex flex-wrap gap-3">
            <Link to="/visits/new">
              <Button
                variant="secondary"
                size="md"
                className="bg-white text-stone-900 hover:bg-stone-100 font-bold border-none shadow-md"
                leftIcon={<CalendarPlus className="w-4 h-4 text-brand-600" />}
              >
                Ghi lần đi ăn mới
              </Button>
            </Link>
            <Link to="/restaurants/new">
              <Button
                variant="outline"
                size="md"
                className="bg-white/20 text-white border-white/40 hover:bg-white/30 backdrop-blur-md font-bold"
                leftIcon={<Store className="w-4 h-4" />}
              >
                Thêm quán ăn
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Quán đã ghé</span>
            <div className="p-2 bg-brand-50 rounded-xl text-brand-600">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900 font-display">
            {stats?.totalRestaurants || 0}
          </div>
          <p className="text-[11px] text-stone-500">
            <span className="text-emerald-600 font-bold">
              {stats?.returnStats.yes || 0} quán
            </span>{' '}
            muốn quay lại
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Lần đi ăn</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-600">
              <History className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900 font-display">
            {stats?.totalVisits || 0}
          </div>
          <p className="text-[11px] text-stone-500">Đã lưu trong lịch sử</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Món đã thử</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900 font-display">
            {stats?.totalDishes || 0}
          </div>
          <p className="text-[11px] text-stone-500">Điểm TB: ⭐ {stats?.averageRating.toFixed(1) || '0.0'}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-bold uppercase tracking-wider">Tổng chi tiêu</span>
            <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-brand-600 font-display">
            {formatCurrency(stats?.totalSpent || 0)}
          </div>
          <p className="text-[11px] text-stone-500">Ghi nhận từ hóa đơn</p>
        </div>
      </div>

      {/* Top Restaurants & Favorite Dishes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Restaurants Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <Star className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-stone-900 font-display">Quán đánh giá cao nhất</h2>
            </div>
            <Link to="/restaurants" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {topRestaurants.map((restaurant) => (
              <Link
                key={restaurant.id}
                to={`/restaurants/${restaurant.id}`}
                className="flex items-center gap-4 p-3.5 bg-white rounded-2xl border border-stone-200/80 hover:border-brand-300 shadow-sm hover:shadow-card transition-all group"
              >
                <div className="w-16 h-16 rounded-xl bg-stone-100 overflow-hidden shrink-0">
                  {restaurant.cover_image ? (
                    <img src={restaurant.cover_image} alt={restaurant.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-stone-900 text-sm truncate group-hover:text-brand-600 transition-colors">
                    {restaurant.name}
                  </h3>
                  <p className="text-xs text-stone-500 truncate mt-0.5">{restaurant.address || restaurant.category}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
                      ⭐ {restaurant.overall_rating.toFixed(1)}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-600 font-semibold">
                      {restaurant.price_range}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Favorite Dishes Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                <Heart className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-stone-900 font-display">Món ăn yêu thích</h2>
            </div>
            <Link to="/dishes" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Xem thực đơn <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {favoriteDishes.map((dish) => (
              <Link
                key={dish.id}
                to={`/dishes/${dish.id}`}
                className="p-3.5 bg-white rounded-2xl border border-stone-200/80 hover:border-brand-300 shadow-sm hover:shadow-card transition-all group flex flex-col justify-between"
              >
                <div className="aspect-video w-full rounded-xl bg-stone-100 overflow-hidden mb-2">
                  {dish.image_url ? (
                    <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🍲</div>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-stone-900 truncate group-hover:text-brand-600">{dish.name}</h4>
                  <p className="text-[11px] font-bold text-brand-600 mt-0.5">{formatCurrency(dish.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Visited Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <History className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-stone-900 font-display">Lần đi ăn gần đây</h2>
          </div>
          <Link to="/visits" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Xem nhật ký đầy đủ <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {recentVisits.map((visit) => (
            <div
              key={visit.id}
              className="p-5 bg-white rounded-3xl border border-stone-200/80 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    to={`/restaurants/${visit.restaurant_id}`}
                    className="font-bold text-stone-900 text-sm hover:text-brand-600 transition-colors"
                  >
                    {visit.restaurant_name || 'Quán ăn'}
                  </Link>
                  <p className="text-xs text-stone-400 mt-0.5">{formatDate(visit.visit_date)}</p>
                </div>
                <span className="font-black text-brand-600 text-sm font-display">
                  {formatCurrency(visit.total_spent)}
                </span>
              </div>
              {visit.general_note && (
                <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl line-clamp-2">
                  "{visit.general_note}"
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
