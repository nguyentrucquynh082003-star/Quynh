import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Store,
  Calendar,
  DollarSign,
  Car,
  Users,
  Utensils,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Camera
} from 'lucide-react';
import { Restaurant, TransportType, WouldReturnStatus } from '../types';
import { restaurantService } from '../services/restaurantService';
import { visitService } from '../services/visitService';
import { dishService } from '../services/dishService';
import { storageService } from '../services/storageService';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Textarea } from '../components/common/Textarea';
import { Rating } from '../components/common/Rating';
import { ImageUploader } from '../components/common/ImageUploader';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

interface DishReviewFormItem {
  name: string;
  price: number;
  rating: number;
  taste_rating: number;
  portion_rating: number;
  price_rating: number;
  comment: string;
  would_order_again: boolean;
}

export const VisitNewPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedRestaurantId = searchParams.get('restaurant_id');
  const { user } = useAuth();
  const { showToast } = useToast();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoadingRest, setIsLoadingRest] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Restaurant & Date
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(preselectedRestaurantId || '');
  const [visitDate, setVisitDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [companion, setCompanion] = useState<string>('');

  // Step 2: Transport & Atmosphere
  const [transport, setTransport] = useState<TransportType>('motorbike');
  const [trafficRating, setTrafficRating] = useState<number>(8);
  const [trafficNote, setTrafficNote] = useState<string>('');
  const [serviceNote, setServiceNote] = useState<string>('');

  // Step 3: Dishes Eaten & Reviews
  const [dishesEaten, setDishesEaten] = useState<DishReviewFormItem[]>([
    {
      name: '',
      price: 0,
      rating: 8.5,
      taste_rating: 8.5,
      portion_rating: 8.0,
      price_rating: 8.0,
      comment: '',
      would_order_again: true,
    },
  ]);

  // Step 4: Bill, Rating & Photos
  const [totalSpent, setTotalSpent] = useState<number>(0);
  const [generalNote, setGeneralNote] = useState<string>('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [overallRating, setOverallRating] = useState<number>(8.5);
  const [wouldReturn, setWouldReturn] = useState<WouldReturnStatus>('YES');

  useEffect(() => {
    restaurantService
      .getRestaurants()
      .then((res) => {
        setRestaurants(res);
        if (!selectedRestaurantId && res.length > 0) {
          setSelectedRestaurantId(res[0].id);
        }
      })
      .finally(() => setIsLoadingRest(false));
  }, []);

  // Update totalSpent sum automatically when dish prices change if totalSpent is 0 or matches previous sum
  const calculatedDishSum = dishesEaten.reduce((sum, d) => sum + (Number(d.price) || 0), 0);

  const handleAddDish = () => {
    setDishesEaten([
      ...dishesEaten,
      {
        name: '',
        price: 0,
        rating: 8.5,
        taste_rating: 8.5,
        portion_rating: 8.0,
        price_rating: 8.0,
        comment: '',
        would_order_again: true,
      },
    ]);
  };

  const handleRemoveDish = (index: number) => {
    setDishesEaten(dishesEaten.filter((_, idx) => idx !== index));
  };

  const handleDishChange = (index: number, field: keyof DishReviewFormItem, value: any) => {
    const updated = [...dishesEaten];
    updated[index] = { ...updated[index], [field]: value };
    setDishesEaten(updated);
  };

  const handlePhotoUpload = async (file: File) => {
    const url = await storageService.uploadImage(file, 'restaurant-images');
    if (url) {
      setUploadedPhotos((prev) => [...prev, url]);
      return url;
    }
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedRestaurantId) {
      showToast('Vui lòng chọn quán ăn đã ghé', 'error');
      setCurrentStep(1);
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Create Dishes in database if they don't exist yet for this restaurant
      const createdReviewList = [];
      for (const dishItem of dishesEaten) {
        if (!dishItem.name.trim()) continue;

        // Find or create dish
        let existingDishes = await dishService.getDishes(selectedRestaurantId);
        let dish = existingDishes.find(
          (d) => d.name.toLowerCase().trim() === dishItem.name.toLowerCase().trim()
        );

        if (!dish) {
          dish = await dishService.createDish({
            user_id: user?.id || '',
            restaurant_id: selectedRestaurantId,
            name: dishItem.name.trim(),
            price: dishItem.price || 0,
            category: 'Món chính',
            is_favorite: dishItem.rating >= 9.0,
          });
        }

        createdReviewList.push({
          user_id: user?.id || '',
          dish_id: dish.id,
          rating: dishItem.rating,
          taste_rating: dishItem.taste_rating,
          portion_rating: dishItem.portion_rating,
          price_rating: dishItem.price_rating,
          comment: dishItem.comment,
          would_order_again: dishItem.would_order_again,
        });
      }

      // 2. Create Visit
      const finalBill = totalSpent > 0 ? totalSpent : calculatedDishSum;
      const createdVisit = await visitService.createVisitWithReviews(
        {
          user_id: user?.id || '',
          restaurant_id: selectedRestaurantId,
          visit_date: visitDate,
          total_spent: finalBill,
          transport,
          traffic_rating: trafficRating,
          traffic_note: trafficNote,
          companion,
          general_note: generalNote,
          service_note: serviceNote,
          photos: uploadedPhotos,
        },
        createdReviewList
      );

      // 3. Update restaurant overall rating & would_return if needed
      await restaurantService.updateRestaurant(selectedRestaurantId, {
        overall_rating: overallRating,
        would_return: wouldReturn,
      });

      showToast('Đã lưu nhật ký bữa ăn thành công! 🎉', 'success');
      navigate(`/restaurants/${selectedRestaurantId}`);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Lỗi khi lưu nhật ký', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, label: 'Địa điểm & Ngày đi' },
    { num: 2, label: 'Phương tiện & Giao thông' },
    { num: 3, label: 'Món ăn & Đánh giá' },
    { num: 4, label: 'Tổng kết & Hình ảnh' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 font-display">
              Ghi nhật ký lần đi ăn
            </h1>
            <p className="text-xs text-stone-500">
              Lưu lại trải nghiệm chân thực của bạn
            </p>
          </div>
        </div>

        <Link to="/restaurants/new">
          <Button variant="outline" size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
            Quán mới?
          </Button>
        </Link>
      </div>

      {/* Multi-step Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => (
            <React.Fragment key={step.num}>
              <div
                onClick={() => setCurrentStep(step.num)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    currentStep === step.num
                      ? 'bg-brand-500 text-white shadow-sm ring-4 ring-brand-100'
                      : currentStep > step.num
                      ? 'bg-emerald-500 text-white'
                      : 'bg-stone-100 text-stone-500 group-hover:bg-stone-200'
                  }`}
                >
                  {currentStep > step.num ? '✓' : step.num}
                </div>
                <span
                  className={`hidden sm:inline text-xs font-semibold ${
                    currentStep === step.num ? 'text-stone-900 font-bold' : 'text-stone-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    currentStep > step.num ? 'bg-emerald-500' : 'bg-stone-100'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-card space-y-6">
        {/* STEP 1 */}
        {currentStep === 1 && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="font-bold text-stone-900 text-base font-display flex items-center gap-2">
              <Store className="w-5 h-5 text-brand-500" />
              Bước 1: Chọn quán ăn & thời gian
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Quán ăn bạn đã ghé <span className="text-rose-500">*</span>
                </label>
                {restaurants.length === 0 ? (
                  <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-xs">
                    Bạn chưa có quán ăn nào trong danh sách. Hãy tạo quán mới trước nhé!
                    <Link to="/restaurants/new" className="block mt-2 font-bold underline">
                      + Tạo quán ăn đầu tiên
                    </Link>
                  </div>
                ) : (
                  <select
                    value={selectedRestaurantId}
                    onChange={(e) => setSelectedRestaurantId(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 p-3 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} - {r.category} ({r.address || 'Không có địa chỉ'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Ngày ghé ăn"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                />

                <Input
                  label="Đi cùng ai?"
                  placeholder="VD: Đi với bạn thân, Gia đình, Người yêu, Đi một mình..."
                  value={companion}
                  onChange={(e) => setCompanion(e.target.value)}
                  leftIcon={<Users className="w-4 h-4" />}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {currentStep === 2 && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="font-bold text-stone-900 text-base font-display flex items-center gap-2">
              <Car className="w-5 h-5 text-brand-500" />
              Bước 2: Trải nghiệm di chuyển & phục vụ
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Phương tiện di chuyển đến quán
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[
                    { type: 'motorbike', label: 'Xe máy', icon: '🛵' },
                    { type: 'car', label: 'Ô tô', icon: '🚗' },
                    { type: 'walk', label: 'Đi bộ', icon: '🚶' },
                    { type: 'bus', label: 'Xe buýt', icon: '🚌' },
                    { type: 'other', label: 'Khác', icon: '🚀' },
                  ].map((t) => (
                    <button
                      key={t.type}
                      type="button"
                      onClick={() => setTransport(t.type as TransportType)}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                        transport === t.type
                          ? 'bg-brand-50 border-brand-400 text-brand-700 font-bold ring-2 ring-brand-400/30 shadow-sm'
                          : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <span className="text-xl">{t.icon}</span>
                      <span className="text-xs">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-150 space-y-3">
                <Rating
                  label="🛵 Đánh giá giao thông & chỗ để xe"
                  value={trafficRating}
                  onChange={setTrafficRating}
                />
                <Input
                  placeholder="VD: Đường dễ đi, có chỗ để xe máy rộng, ngõ hơi nhỏ..."
                  value={trafficNote}
                  onChange={(e) => setTrafficNote(e.target.value)}
                />
              </div>

              <Textarea
                label="Thái độ phục vụ của nhân viên"
                placeholder="VD: Nhân viên lễ phép, ra đồ ăn rất nhanh hoặc đông khách chờ hơi lâu..."
                value={serviceNote}
                onChange={(e) => setServiceNote(e.target.value)}
                rows={2}
              />
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {currentStep === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-stone-900 text-base font-display flex items-center gap-2">
                <Utensils className="w-5 h-5 text-brand-500" />
                Bước 3: Món ăn đã gọi & đánh giá chi tiết
              </h3>
              <Button size="sm" variant="outline" onClick={handleAddDish} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Thêm món khác
              </Button>
            </div>

            <div className="space-y-4">
              {dishesEaten.map((dish, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-stone-50/90 border border-stone-200/90 space-y-4 relative"
                >
                  <div className="flex items-center justify-between border-b border-stone-200/60 pb-2">
                    <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                      Món #{idx + 1}
                    </span>
                    {dishesEaten.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveDish(idx)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Tên món ăn"
                      placeholder="VD: Mì bò tái cay, Bánh xèo..."
                      value={dish.name}
                      onChange={(e) => handleDishChange(idx, 'name', e.target.value)}
                      required
                    />

                    <Input
                      label="Giá tiền (VNĐ)"
                      type="number"
                      placeholder="VD: 85000"
                      value={dish.price || ''}
                      onChange={(e) =>
                        handleDishChange(idx, 'price', parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>

                  {/* Dish Ratings */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-3.5 rounded-xl border border-stone-150">
                    <Rating
                      label="Điểm tổng món này"
                      value={dish.rating}
                      onChange={(v) => handleDishChange(idx, 'rating', v)}
                    />
                    <Rating
                      label="Độ ngon miệng (Taste)"
                      value={dish.taste_rating}
                      onChange={(v) => handleDishChange(idx, 'taste_rating', v)}
                    />
                    <Rating
                      label="Định lượng / Độ đầy đặn"
                      value={dish.portion_rating}
                      onChange={(v) => handleDishChange(idx, 'portion_rating', v)}
                    />
                    <Rating
                      label="Xứng đáng giá tiền (Value)"
                      value={dish.price_rating}
                      onChange={(v) => handleDishChange(idx, 'price_rating', v)}
                    />
                  </div>

                  <Input
                    placeholder="Nhận xét riêng cho món này (VD: Nước dùng thơm ngọt, thịt mềm...)"
                    value={dish.comment}
                    onChange={(e) => handleDishChange(idx, 'comment', e.target.value)}
                  />

                  <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dish.would_order_again}
                      onChange={(e) => handleDishChange(idx, 'would_order_again', e.target.checked)}
                      className="rounded text-brand-500 focus:ring-brand-400"
                    />
                    <span>Lần sau sẽ gọi lại món này 😋</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {currentStep === 4 && (
          <div className="space-y-5 animate-fade-in">
            <h3 className="font-bold text-stone-900 text-base font-display flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Bước 4: Tổng hóa đơn & Cảm nhận chung
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Tổng số tiền đã chi (Hóa đơn)"
                  type="number"
                  placeholder={calculatedDishSum > 0 ? `${calculatedDishSum}` : 'VD: 250000'}
                  value={totalSpent || ''}
                  onChange={(e) => setTotalSpent(parseFloat(e.target.value) || 0)}
                  helperText={
                    calculatedDishSum > 0
                      ? `Tổng giá các món vừa nhập: ${calculatedDishSum.toLocaleString('vi-VN')} ₫`
                      : undefined
                  }
                  leftIcon={<DollarSign className="w-4 h-4" />}
                />

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Đánh giá tổng quán cho lần đi này
                  </label>
                  <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                    <Rating value={overallRating} onChange={setOverallRating} />
                  </div>
                </div>
              </div>

              {/* Photos upload */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Hình ảnh chụp bữa ăn / Không gian
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  {uploadedPhotos.map((p, idx) => (
                    <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-stone-200">
                      <img src={p} alt="Upload preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <ImageUploader
                  value=""
                  onChange={() => {}}
                  onFileSelect={handlePhotoUpload}
                  helperText="Chụp hoặc upload nhiều ảnh món ăn / hóa đơn"
                />
              </div>

              <Textarea
                label="Cảm nhận chung & Lời khuyên cho lần sau"
                placeholder="VD: Nên đi sớm trước 12h trưa để không phải đợi bàn, nhớ gọi thêm quẩy giòn..."
                value={generalNote}
                onChange={(e) => setGeneralNote(e.target.value)}
                rows={3}
              />

              {/* Would Return */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Sau lần này, bạn có muốn quay lại quán?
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
                      onClick={() => setWouldReturn(opt.status as WouldReturnStatus)}
                      className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                        wouldReturn === opt.status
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
            </div>
          </div>
        )}

        {/* Wizard Step Action Buttons */}
        <div className="pt-6 border-t border-stone-100 flex items-center justify-between">
          {currentStep > 1 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCurrentStep((prev) => prev - 1)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Quay lại
            </Button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <Button
              type="button"
              variant="primary"
              onClick={() => setCurrentStep((prev) => prev + 1)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Tiếp theo
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Lưu nhật ký ăn uống 🎉
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
