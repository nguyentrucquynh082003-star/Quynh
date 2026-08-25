import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Dish } from '../types';
import { dishService } from '../services/dishService';
import { restaurantService } from '../services/restaurantService';
import { SearchBar } from '../components/common/SearchBar';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { ImageUploader } from '../components/common/ImageUploader';
import { formatCurrency } from '../lib/formatters';
import { Heart, Plus, Store, Star } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const DishesPage: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [restaurants, setRestaurants] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();

  // New Dish modal state
  const [newDishData, setNewDishData] = useState({
    restaurant_id: '',
    name: '',
    price: 0,
    category: 'Món chính',
    image_url: '',
    description: '',
  });

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [dishesData, restData] = await Promise.all([
        dishService.getDishes(),
        restaurantService.getRestaurants(),
      ]);
      setDishes(dishesData);
      setRestaurants(restData.map((r) => ({ id: r.id, name: r.name })));
      if (restData.length > 0) {
        setNewDishData((prev) => ({ ...prev, restaurant_id: restData[0].id }));
      }
    } catch (err) {
      console.error(err);
      showToast('Lỗi khi tải danh sách món ăn', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleFavorite = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const dish = dishes.find((d) => d.id === id);
    if (!dish) return;

    const newFav = !dish.is_favorite;
    setDishes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, is_favorite: newFav } : d))
    );
    await dishService.toggleFavorite(id, newFav);
    showToast(newFav ? 'Đã thêm món yêu thích ❤️' : 'Đã bỏ yêu thích', 'info');
  };

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishData.name.trim() || !newDishData.restaurant_id) {
      showToast('Vui lòng điền tên món và chọn quán ăn', 'error');
      return;
    }

    try {
      const created = await dishService.createDish({
        user_id: user?.id || '',
        restaurant_id: newDishData.restaurant_id,
        name: newDishData.name.trim(),
        price: newDishData.price,
        category: newDishData.category,
        image_url: newDishData.image_url,
        description: newDishData.description,
        is_favorite: false,
      });
      setDishes((prev) => [created, ...prev]);
      setIsAddModalOpen(false);
      showToast('Đã thêm món ăn mới!', 'success');
      setNewDishData({
        restaurant_id: restaurants[0]?.id || '',
        name: '',
        price: 0,
        category: 'Món chính',
        image_url: '',
        description: '',
      });
    } catch (err: any) {
      showToast('Không thể tạo món mới', 'error');
    }
  };

  const categories = ['All', 'Món chính', 'Món ăn kèm', 'Tráng miệng', 'Đồ uống', 'Khai vị'];

  const filteredDishes = useMemo(() => {
    return dishes.filter((d) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = d.name.toLowerCase().includes(q);
        const matchRest = d.restaurant_name?.toLowerCase().includes(q);
        if (!matchName && !matchRest) return false;
      }
      if (selectedCategory !== 'All' && d.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [dishes, searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
            Thực đơn món ngon đã thử
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Tổng hợp {dishes.length} món ăn đặc sắc từ các quán
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Thêm món mới
        </Button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Tìm tên món ăn hoặc quán..."
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              {cat === 'All' ? 'Tất cả' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl p-4 border border-stone-100 space-y-3">
              <Skeleton className="aspect-video w-full rounded-2xl" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
      ) : filteredDishes.length === 0 ? (
        <EmptyState
          title="Không tìm thấy món ăn"
          description="Hãy thử từ khóa khác hoặc thêm món mới vào thực đơn."
          actionLabel="Thêm món đầu tiên"
          onAction={() => setIsAddModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="group bg-white rounded-3xl overflow-hidden border border-stone-200/80 hover:border-brand-300 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
                {dish.image_url ? (
                  <img
                    src={dish.image_url}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl bg-stone-100 text-stone-300">
                    🍲
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(e, dish.id)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm text-stone-700 hover:text-rose-500 transition-all shadow-sm"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      dish.is_favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-600'
                    }`}
                  />
                </button>

                {dish.category && (
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-white/90 backdrop-blur-md text-stone-800 shadow-sm">
                    {dish.category}
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <Link to={`/dishes/${dish.id}`}>
                    <h3 className="font-bold text-stone-900 text-base font-display group-hover:text-brand-600 transition-colors line-clamp-1">
                      {dish.name}
                    </h3>
                  </Link>
                  {dish.restaurant_name && (
                    <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
                      <Store className="w-3.5 h-3.5 text-stone-400" />
                      <span>{dish.restaurant_name}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                  <span className="font-black text-brand-600 text-sm font-display">
                    {formatCurrency(dish.price)}
                  </span>
                  <Link
                    to={`/dishes/${dish.id}`}
                    className="font-bold text-brand-600 hover:text-brand-700"
                  >
                    Xem đánh giá →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Dish Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Thêm món ăn mới"
        description="Lưu món ăn ngon vào thực đơn quán"
      >
        <form onSubmit={handleCreateDish} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Chọn quán ăn
            </label>
            <select
              value={newDishData.restaurant_id}
              onChange={(e) => setNewDishData({ ...newDishData, restaurant_id: e.target.value })}
              className="w-full rounded-xl border border-stone-200 p-2.5 text-sm bg-white"
              required
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Tên món ăn"
            placeholder="VD: Cơm tấm sườn bì chả"
            value={newDishData.name}
            onChange={(e) => setNewDishData({ ...newDishData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Giá tiền (VNĐ)"
              type="number"
              placeholder="VD: 65000"
              value={newDishData.price || ''}
              onChange={(e) =>
                setNewDishData({ ...newDishData, price: parseFloat(e.target.value) || 0 })
              }
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Phân loại
              </label>
              <select
                value={newDishData.category}
                onChange={(e) => setNewDishData({ ...newDishData, category: e.target.value })}
                className="w-full rounded-xl border border-stone-200 p-2.5 text-sm bg-white"
              >
                <option value="Món chính">Món chính</option>
                <option value="Món ăn kèm">Món ăn kèm</option>
                <option value="Đồ uống">Đồ uống</option>
                <option value="Tráng miệng">Tráng miệng</option>
                <option value="Khai vị">Khai vị</option>
              </select>
            </div>
          </div>

          <ImageUploader
            label="Ảnh món ăn"
            value={newDishData.image_url}
            onChange={(url) => setNewDishData({ ...newDishData, image_url: url })}
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu món ăn
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
