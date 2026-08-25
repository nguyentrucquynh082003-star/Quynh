import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Dish, DishReview } from '../types';
import { dishService } from '../services/dishService';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { Rating } from '../components/common/Rating';
import { formatCurrency, formatDate } from '../lib/formatters';
import { ArrowLeft, Store, Star, ThumbsUp, Heart } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const DishDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [dish, setDish] = useState<Dish | null>(null);
  const [reviews, setReviews] = useState<DishReview[]>([]);
  const [avgRating, setAvgRating] = useState<number>(0);
  const [crossStats, setCrossStats] = useState<{
    restaurantId: string;
    restaurantName: string;
    avgRating: number;
    timesOrdered: number;
  }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    dishService
      .getDishDetailWithComparison(id)
      .then((data) => {
        setDish(data.dish);
        setReviews(data.reviews);
        setAvgRating(data.averageRating);
        setCrossStats(data.crossRestaurantStats);
      })
      .catch((err) => {
        console.error(err);
        showToast('Lỗi khi tải chi tiết món ăn', 'error');
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold">Không tìm thấy món ăn này</h2>
        <Button variant="primary" onClick={() => navigate('/dishes')} className="mt-4">
          Quay lại danh sách món
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-3 py-2 rounded-xl transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại
      </button>

      {/* Hero card */}
      <div className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-card">
        <div className="relative aspect-[16/9] bg-stone-100">
          {dish.image_url ? (
            <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">🍲</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            {dish.category && (
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-brand-500 text-white shadow-sm">
                {dish.category}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-black font-display">{dish.name}</h1>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-amber-300 font-display">
                {formatCurrency(dish.price)}
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-xl text-xs font-bold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{avgRating.toFixed(1)} / 10</span>
              </div>
            </div>
          </div>
        </div>

        {dish.description && (
          <div className="p-6 border-b border-stone-100">
            <p className="text-sm text-stone-600">{dish.description}</p>
          </div>
        )}
      </div>

      {/* Cross-restaurant comparison */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card space-y-4">
        <h3 className="font-bold text-stone-900 font-display text-base">
          So sánh món này giữa các quán ăn
        </h3>
        <p className="text-xs text-stone-500">
          Điểm đánh giá trung bình món "{dish.name}" tại từng địa điểm bạn từng thử
        </p>

        <div className="space-y-3 pt-2">
          {crossStats.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 border border-stone-150"
            >
              <Link
                to={`/restaurants/${item.restaurantId}`}
                className="flex items-center gap-2 font-bold text-stone-900 text-sm hover:text-brand-600 transition-colors"
              >
                <Store className="w-4 h-4 text-brand-500" />
                <span>{item.restaurantName}</span>
              </Link>

              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-500">Đã ăn {item.timesOrdered} lần</span>
                <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-white font-bold text-xs shadow-sm">
                  ⭐ {item.avgRating.toFixed(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Individual reviews */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-card space-y-4">
        <h3 className="font-bold text-stone-900 font-display text-base">
          Lịch sử nhận xét của bạn ({reviews.length})
        </h3>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-400">Chưa có đánh giá chi tiết nào cho món này.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-stone-50/80 border border-stone-150 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-800">
                      ⭐ {rev.rating.toFixed(1)} / 10
                    </span>
                    {rev.would_order_again && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                        Sẽ gọi lại
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-stone-400">
                    {formatDate(rev.created_at)}
                  </span>
                </div>
                {rev.comment && <p className="text-xs text-stone-700 italic">"{rev.comment}"</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
