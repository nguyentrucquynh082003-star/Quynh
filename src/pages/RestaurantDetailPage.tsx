import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Star,
  CalendarPlus,
  Phone,
  Globe,
  Edit,
  Trash2,
  ArrowLeft,
  Navigation,
  Utensils,
  History,
  Image as ImageIcon,
  FileText,
  Plus
} from 'lucide-react';
import { Restaurant, Visit, Dish } from '../types';
import { restaurantService } from '../services/restaurantService';
import { visitService } from '../services/visitService';
import { dishService } from '../services/dishService';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { getWouldReturnLabel, formatCurrency, formatDate, getTransportLabel } from '../lib/formatters';
import { calculateDistance, formatDistance } from '../lib/geoUtils';
import { useLocation } from '../context/LocationContext';
import { useToast } from '../context/ToastContext';

export const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { coords } = useLocation();
  const { showToast } = useToast();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'dishes' | 'visits' | 'photos' | 'notes'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

  const loadData = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const [restData, visitData, dishData] = await Promise.all([
        restaurantService.getRestaurantById(id),
        visitService.getVisitsByRestaurant(id),
        dishService.getDishes(id),
      ]);
      setRestaurant(restData);
      setVisits(visitData);
      setDishes(dishData);
    } catch (err) {
      console.error(err);
      showToast('Lỗi tải thông tin chi tiết quán', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleToggleFavorite = async () => {
    if (!restaurant) return;
    const newFav = !restaurant.is_favorite;
    setRestaurant({ ...restaurant, is_favorite: newFav });
    await restaurantService.toggleFavorite(restaurant.id, newFav);
    showToast(newFav ? 'Đã thêm vào yêu thích ❤️' : 'Đã bỏ yêu thích', 'info');
  };

  const handleDelete = async () => {
    if (!restaurant) return;
    try {
      setIsDeleting(true);
      await restaurantService.deleteRestaurant(restaurant.id);
      showToast('Đã xóa quán ăn khỏi nhật ký', 'success');
      navigate('/restaurants');
    } catch (err) {
      console.error(err);
      showToast('Không thể xóa quán', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-64 sm:h-80 w-full rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 rounded-2xl md:col-span-2" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="text-center py-16 space-y-4">
        <h2 className="text-xl font-bold text-stone-800">Không tìm thấy quán ăn này</h2>
        <Button variant="primary" onClick={() => navigate('/restaurants')}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  const returnInfo = getWouldReturnLabel(restaurant.would_return);
  const distance =
    coords && restaurant.latitude && restaurant.longitude
      ? calculateDistance(coords.latitude, coords.longitude, restaurant.latitude, restaurant.longitude)
      : null;

  const totalSpentAtRestaurant = visits.reduce((sum, v) => sum + (Number(v.total_spent) || 0), 0);

  // All photos collected from restaurant cover & visits
  const allPhotos: string[] = [];
  if (restaurant.cover_image) allPhotos.push(restaurant.cover_image);
  visits.forEach((v) => {
    if (v.photos) allPhotos.push(...v.photos);
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/restaurants')}
          className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-3 py-2 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Tất cả quán
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFavorite}
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 transition-colors"
            title="Yêu thích"
          >
            <Heart
              className={`w-5 h-5 ${
                restaurant.is_favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-400'
              }`}
            />
          </button>
          <Link to={`/restaurants/${restaurant.id}/edit`}>
            <button className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 transition-colors">
              <Edit className="w-5 h-5" />
            </button>
          </Link>
          <button
            onClick={() => setIsConfirmDeleteOpen(true)}
            className="p-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Hero Banner Header */}
      <div className="relative rounded-3xl overflow-hidden bg-stone-900 min-h-[300px] flex flex-col justify-end p-6 sm:p-8 text-white shadow-elevated">
        {restaurant.cover_image && (
          <img
            src={restaurant.cover_image}
            alt={restaurant.name}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-brand-500 text-white shadow-sm">
              {restaurant.category}
            </span>
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-white/20 backdrop-blur-md text-amber-300">
              {restaurant.price_range}
            </span>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold backdrop-blur-md bg-white/90 ${returnInfo.color}`}
            >
              <span className="mr-1">{returnInfo.icon}</span>
              {returnInfo.label}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-display text-white">
            {restaurant.name}
          </h1>

          {restaurant.address && (
            <p className="text-sm text-stone-300 flex items-center gap-1.5 max-w-2xl">
              <MapPin className="w-4 h-4 shrink-0 text-brand-400" />
              <span>{restaurant.address}</span>
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-stone-300">
            {distance !== null && (
              <span className="flex items-center gap-1 bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-lg">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                Cách bạn {formatDistance(distance)}
              </span>
            )}
            {restaurant.phone && (
              <a
                href={`tel:${restaurant.phone}`}
                className="flex items-center gap-1 hover:text-white transition-colors bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-lg"
              >
                <Phone className="w-3.5 h-3.5" />
                {restaurant.phone}
              </a>
            )}
            {restaurant.website && (
              <a
                href={restaurant.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 hover:text-white transition-colors bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-lg"
              >
                <Globe className="w-3.5 h-3.5" />
                Trang web
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Quick Action to Add a Visit to this restaurant */}
      <div className="bg-brand-50 border border-brand-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 text-brand-900">
          <div className="p-2.5 rounded-xl bg-brand-500 text-white">
            <CalendarPlus className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold">Vừa ghé lại quán này?</h4>
            <p className="text-xs text-brand-700">Ghi lại lần đi ăn, các món đã thử và cảm nhận mới</p>
          </div>
        </div>
        <Link to={`/visits/new?restaurant_id=${restaurant.id}`} className="w-full sm:w-auto">
          <Button variant="primary" size="sm" className="w-full">
            + Ghi lại lần ghé này
          </Button>
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-stone-200 overflow-x-auto gap-2 text-sm font-semibold">
        {[
          { key: 'overview', label: 'Tổng quan', icon: Star },
          { key: 'dishes', label: `Món ăn (${dishes.length})`, icon: Utensils },
          { key: 'visits', label: `Lịch sử ghé (${visits.length})`, icon: History },
          { key: 'photos', label: `Hình ảnh (${allPhotos.length})`, icon: ImageIcon },
          { key: 'notes', label: 'Ghi chú & Cảm nhận', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 py-3 px-4 border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-brand-500 text-brand-600 font-bold'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Rating Matrix */}
          <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card space-y-5">
            <h3 className="font-bold text-stone-900 font-display text-base">
              Bảng điểm đánh giá chi tiết
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 space-y-1">
                <span className="text-xs font-semibold text-stone-500 uppercase">🍲 Chất lượng món</span>
                <div className="text-xl font-bold text-stone-900">
                  {restaurant.food_rating ? `${restaurant.food_rating.toFixed(1)} / 10` : 'Chưa có'}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 space-y-1">
                <span className="text-xs font-semibold text-stone-500 uppercase">💁 Thái độ phục vụ</span>
                <div className="text-xl font-bold text-stone-900">
                  {restaurant.service_rating ? `${restaurant.service_rating.toFixed(1)} / 10` : 'Chưa có'}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 space-y-1">
                <span className="text-xs font-semibold text-stone-500 uppercase">✨ Không gian & Vệ sinh</span>
                <div className="text-xl font-bold text-stone-900">
                  {restaurant.atmosphere_rating
                    ? `${restaurant.atmosphere_rating.toFixed(1)} / 10`
                    : 'Chưa có'}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 space-y-1">
                <span className="text-xs font-semibold text-stone-500 uppercase">🛵 Giao thông & Đỗ xe</span>
                <div className="text-xl font-bold text-stone-900">
                  {restaurant.traffic_rating ? `${restaurant.traffic_rating.toFixed(1)} / 10` : 'Chưa có'}
                </div>
              </div>
            </div>

            {restaurant.description && (
              <div className="pt-3 border-t border-stone-100">
                <h4 className="text-xs font-bold uppercase text-stone-500 tracking-wider mb-1">
                  Mô tả quán
                </h4>
                <p className="text-sm text-stone-700 leading-relaxed">{restaurant.description}</p>
              </div>
            )}
          </div>

          {/* Quick Metrics sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card text-center space-y-2">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Điểm tổng thể
              </span>
              <div className="text-4xl font-black text-amber-500 font-display">
                {restaurant.overall_rating.toFixed(1)}
              </div>
              <p className="text-xs text-stone-500">Thang điểm 1 - 10</p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card space-y-3">
              <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Thống kê cá nhân
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span className="text-stone-500">Số lần ghé:</span>
                  <span className="font-bold text-stone-900">{visits.length} lần</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100">
                  <span className="text-stone-500">Tổng chi tiêu:</span>
                  <span className="font-bold text-brand-600 font-display">
                    {formatCurrency(totalSpentAtRestaurant)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-500">Món ăn đã thử:</span>
                  <span className="font-bold text-stone-900">{dishes.length} món</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Dishes */}
      {activeTab === 'dishes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-stone-900 font-display">Thực đơn & Các món đã thưởng thức</h3>
            <Link to={`/dishes?restaurant_id=${restaurant.id}`}>
              <Button size="sm" variant="outline" leftIcon={<Plus className="w-4 h-4" />}>
                Thêm món ăn
              </Button>
            </Link>
          </div>

          {dishes.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-stone-200">
              <p className="text-sm text-stone-500">Chưa có món ăn nào được lưu cho quán này.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dishes.map((dish) => (
                <Link
                  key={dish.id}
                  to={`/dishes/${dish.id}`}
                  className="flex items-center gap-3 p-3.5 bg-white rounded-2xl border border-stone-200/80 hover:border-brand-300 shadow-sm hover:shadow-card transition-all"
                >
                  <div className="w-16 h-16 rounded-xl bg-stone-100 overflow-hidden shrink-0">
                    {dish.image_url ? (
                      <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">🍲</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-stone-900 text-sm truncate">{dish.name}</h4>
                    <p className="text-xs font-bold text-brand-600 mt-0.5">{formatCurrency(dish.price)}</p>
                    {dish.category && (
                      <span className="inline-block mt-1 text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">
                        {dish.category}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Visit History */}
      {activeTab === 'visits' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-stone-900 font-display">Lịch sử các lần đến quán</h3>
            <Link to={`/visits/new?restaurant_id=${restaurant.id}`}>
              <Button size="sm" variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                Thêm lần ghé mới
              </Button>
            </Link>
          </div>

          {visits.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-stone-200">
              <p className="text-sm text-stone-500">Bạn chưa ghi chép lần ghé nào cho quán này.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-brand-200 ml-4 space-y-6 py-2">
              {visits.map((visit) => {
                const trans = getTransportLabel(visit.transport);
                return (
                  <div key={visit.id} className="relative pl-6">
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-brand-500 border-2 border-white shadow-sm" />
                    <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                        <span className="text-sm font-bold text-stone-900 font-display">
                          📅 {formatDate(visit.visit_date)}
                        </span>
                        <span className="text-sm font-black text-brand-600 font-display">
                          {formatCurrency(visit.total_spent)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        {visit.transport && (
                          <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 font-medium">
                            {trans.icon} {trans.label}
                          </span>
                        )}
                        {visit.companion && (
                          <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 font-medium">
                            👥 {visit.companion}
                          </span>
                        )}
                      </div>

                      {visit.general_note && (
                        <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl">
                          "{visit.general_note}"
                        </p>
                      )}

                      {/* Photos if any */}
                      {visit.photos && visit.photos.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pt-1">
                          {visit.photos.map((photo, i) => (
                            <img
                              key={i}
                              src={photo}
                              alt="Visit snap"
                              className="w-16 h-16 rounded-xl object-cover border border-stone-200"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Photos */}
      {activeTab === 'photos' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card">
          <h3 className="font-bold text-stone-900 font-display text-base mb-4">
            Kho ảnh ({allPhotos.length} ảnh)
          </h3>
          {allPhotos.length === 0 ? (
            <p className="text-sm text-stone-400 text-center py-6">Chưa có ảnh chụp nào</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {allPhotos.map((photo, index) => (
                <div key={index} className="aspect-square rounded-2xl overflow-hidden border border-stone-200 group">
                  <img
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Notes */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card space-y-4">
          <h3 className="font-bold text-stone-900 font-display text-base">Ghi chú & Kinh nghiệm đi ăn</h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            {restaurant.description || 'Chưa có ghi chú riêng cho quán này.'}
          </p>
        </div>
      )}

      <ConfirmDialog
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Xóa quán ăn này?"
        message="Hành động này sẽ xóa toàn bộ dữ liệu lịch sử ghé quán và thực đơn liên quan."
        confirmText="Xóa vĩnh viễn"
        isLoading={isDeleting}
      />
    </div>
  );
};
