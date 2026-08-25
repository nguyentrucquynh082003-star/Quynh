import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Restaurant, RestaurantCategory, PriceRange, WouldReturnStatus } from '../types';
import { restaurantService } from '../services/restaurantService';
import { storageService } from '../services/storageService';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Textarea } from '../components/common/Textarea';
import { Select } from '../components/common/Select';
import { Rating } from '../components/common/Rating';
import { ImageUploader } from '../components/common/ImageUploader';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, ArrowLeft, Store } from 'lucide-react';

const CATEGORY_OPTIONS = [
  { value: 'Vietnamese', label: 'Ẩm thực Việt Nam 🇻🇳' },
  { value: 'Korean', label: 'Món Hàn Quốc 🇰🇷' },
  { value: 'Japanese', label: 'Món Nhật Bản 🇯🇵' },
  { value: 'Chinese', label: 'Món Trung Hoa 🇨🇳' },
  { value: 'Western', label: 'Món Âu - Mỹ 🍕' },
  { value: 'Cafe', label: 'Cà phê / Trà sữa ☕' },
  { value: 'Dessert', label: 'Tráng miệng / Bánh ngọt 🍰' },
  { value: 'Fast Food', label: 'Đồ ăn nhanh 🍔' },
  { value: 'Street Food', label: 'Ăn vặt / Vỉa hè 🍢' },
  { value: 'Seafood', label: 'Hải sản tươi sống 🦐' },
  { value: 'Vegetarian', label: 'Món chay thanh tịnh 🥗' },
  { value: 'Other', label: 'Khác 🍴' },
];

const PRICE_OPTIONS = [
  { value: '$', label: '$ - Bình dân (< 50k)' },
  { value: '$$', label: '$$ - Hợp lý (50k - 150k)' },
  { value: '$$$', label: '$$$ - Khá cao (150k - 400k)' },
  { value: '$$$$', label: '$$$$ - Cao cấp (> 400k)' },
];

export const RestaurantFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const [formData, setFormData] = useState<Partial<Restaurant>>({
    name: '',
    address: '',
    latitude: undefined,
    longitude: undefined,
    category: 'Vietnamese',
    price_range: '$$',
    phone: '',
    website: '',
    description: '',
    cover_image: '',
    food_rating: 8.5,
    service_rating: 8.0,
    atmosphere_rating: 8.0,
    traffic_rating: 7.5,
    overall_rating: 8.0,
    would_return: 'YES',
    is_favorite: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      setIsFetching(true);
      restaurantService
        .getRestaurantById(id)
        .then((res) => {
          if (res) setFormData(res);
        })
        .finally(() => setIsFetching(false));
    }
  }, [id, isEditing]);

  // Recalculate overall rating if individual scores change
  const handleScoreChange = (field: string, val: number) => {
    const updated = { ...formData, [field]: val };
    const food = updated.food_rating || 8;
    const serv = updated.service_rating || 8;
    const atmo = updated.atmosphere_rating || 8;
    const traf = updated.traffic_rating || 7;
    // Weighted formula: Food (45%), Service (25%), Atmosphere (15%), Traffic (15%)
    const overall = Math.round((food * 0.45 + serv * 0.25 + atmo * 0.15 + traf * 0.15) * 10) / 10;
    setFormData({ ...updated, overall_rating: overall });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      showToast('Vui lòng nhập tên quán ăn', 'error');
      return;
    }

    try {
      setIsLoading(true);
      if (isEditing && id) {
        await restaurantService.updateRestaurant(id, formData);
        showToast('Đã cập nhật thông tin quán!', 'success');
        navigate(`/restaurants/${id}`);
      } else {
        const created = await restaurantService.createRestaurant({
          user_id: user?.id || '',
          name: formData.name.trim(),
          address: formData.address || '',
          latitude: formData.latitude,
          longitude: formData.longitude,
          category: (formData.category as RestaurantCategory) || 'Vietnamese',
          price_range: (formData.price_range as PriceRange) || '$$',
          phone: formData.phone || '',
          website: formData.website || '',
          description: formData.description || '',
          cover_image: formData.cover_image || '',
          food_rating: formData.food_rating,
          service_rating: formData.service_rating,
          atmosphere_rating: formData.atmosphere_rating,
          traffic_rating: formData.traffic_rating,
          overall_rating: formData.overall_rating || 8.0,
          would_return: (formData.would_return as WouldReturnStatus) || 'YES',
          is_favorite: Boolean(formData.is_favorite),
        });
        showToast('Đã thêm quán mới vào nhật ký!', 'success');
        navigate(`/restaurants/${created.id}`);
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Có lỗi xảy ra khi lưu', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Back bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 font-display">
            {isEditing ? 'Chỉnh sửa thông tin quán' : 'Thêm quán ăn mới'}
          </h1>
          <p className="text-xs text-stone-500">
            Lưu lại thông tin địa điểm và những đánh giá tổng thể của bạn
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-card space-y-6">
        {/* Cover Photo */}
        <ImageUploader
          label="Ảnh đại diện quán"
          value={formData.cover_image}
          onChange={(url) => setFormData({ ...formData, cover_image: url })}
          onFileSelect={(file) => storageService.uploadImage(file, 'restaurant-images')}
          helperText="Chọn ảnh đẹp của quán hoặc không gian để dễ nhận biết"
        />

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Tên quán ăn"
              placeholder="VD: Phở Thìn Lò Đúc"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <Select
            label="Danh mục ẩm thực"
            options={CATEGORY_OPTIONS}
            value={formData.category || 'Vietnamese'}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
          />

          <Select
            label="Mức giá trung bình"
            options={PRICE_OPTIONS}
            value={formData.price_range || '$$'}
            onChange={(e) => setFormData({ ...formData, price_range: e.target.value as any })}
          />

          <div className="sm:col-span-2">
            <Input
              label="Địa chỉ quán"
              placeholder="VD: 13 Lò Đúc, Hai Bà Trưng, Hà Nội"
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              leftIcon={<MapPin className="w-4 h-4" />}
            />
          </div>

          <Input
            label="Tọa độ Vĩ độ (Latitude)"
            type="number"
            step="any"
            placeholder="VD: 21.0185"
            value={formData.latitude ?? ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                latitude: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
          />

          <Input
            label="Tọa độ Kinh độ (Longitude)"
            type="number"
            step="any"
            placeholder="VD: 105.8569"
            value={formData.longitude ?? ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                longitude: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
          />

          <Input
            label="Số điện thoại"
            placeholder="VD: 098 123 4567"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />

          <Input
            label="Website / Fanpage"
            placeholder="https://..."
            value={formData.website || ''}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          />

          <div className="sm:col-span-2">
            <Textarea
              label="Mô tả / Cảm nhận ban đầu"
              placeholder="Ghi chú về không gian, đặc trưng hương vị hoặc lời giới thiệu..."
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        {/* Rating Breakdown */}
        <div className="pt-4 border-t border-stone-100 space-y-4">
          <h3 className="text-sm font-bold text-stone-900 font-display uppercase tracking-wider">
            Đánh giá tổng quan (1 - 10)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-stone-50/70 p-5 rounded-2xl border border-stone-150">
            <Rating
              label="🍲 Món ăn (Food)"
              value={formData.food_rating || 8}
              onChange={(v) => handleScoreChange('food_rating', v)}
            />

            <Rating
              label="💁 Phục vụ (Service)"
              value={formData.service_rating || 8}
              onChange={(v) => handleScoreChange('service_rating', v)}
            />

            <Rating
              label="✨ Không gian (Atmosphere)"
              value={formData.atmosphere_rating || 8}
              onChange={(v) => handleScoreChange('atmosphere_rating', v)}
            />

            <Rating
              label="🛵 Giao thông / Đỗ xe (Traffic)"
              value={formData.traffic_rating || 7}
              onChange={(v) => handleScoreChange('traffic_rating', v)}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-brand-50 rounded-2xl border border-brand-200/80">
            <div>
              <span className="text-xs uppercase font-bold text-brand-800 tracking-wider">
                Điểm tổng thể đề xuất (Overall Score)
              </span>
              <p className="text-xs text-brand-600">Tự động tính từ các tiêu chí trên</p>
            </div>
            <div className="text-2xl font-black text-brand-600 font-display">
              {formData.overall_rating?.toFixed(1) || '8.0'}
            </div>
          </div>
        </div>

        {/* Would Return Selection */}
        <div className="pt-4 border-t border-stone-100 space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
            Bạn có muốn quay lại quán này không?
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { status: 'YES', label: 'Muốn quay lại', icon: '❤️', color: 'border-rose-300 bg-rose-50 text-rose-700' },
              { status: 'MAYBE', label: 'Cân nhắc', icon: '🤔', color: 'border-amber-300 bg-amber-50 text-amber-700' },
              { status: 'NO', label: 'Không quay lại', icon: '❌', color: 'border-stone-300 bg-stone-100 text-stone-700' },
            ].map((opt) => (
              <button
                key={opt.status}
                type="button"
                onClick={() => setFormData({ ...formData, would_return: opt.status as WouldReturnStatus })}
                className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                  formData.would_return === opt.status
                    ? `${opt.color} ring-2 ring-offset-1 font-bold shadow-sm`
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                <span className="text-lg">{opt.icon}</span>
                <span className="text-xs font-semibold">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-6 border-t border-stone-100 flex items-center justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {isEditing ? 'Lưu thay đổi' : 'Lưu quán ăn'}
          </Button>
        </div>
      </form>
    </div>
  );
};
