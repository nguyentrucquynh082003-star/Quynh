import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Calendar, DollarSign, Users, MapPin, Store } from 'lucide-react';
import { Visit } from '../types';
import { visitService } from '../services/visitService';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { formatDate, formatCurrency, getTransportLabel } from '../lib/formatters';
import { useToast } from '../context/ToastContext';

export const VisitsPage: React.FC = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  const loadVisits = async () => {
    try {
      setIsLoading(true);
      const data = await visitService.getVisits();
      setVisits(data);
    } catch (err) {
      console.error(err);
      showToast('Không thể tải nhật ký ghé quán', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVisits();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
            Nhật ký các lần đi ăn
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Tổng cộng {visits.length} lần ghé quán đã được ghi lại
          </p>
        </div>

        <Link to="/visits/new">
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
            Ghi nhật ký mới
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-3xl border border-stone-100 space-y-3">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : visits.length === 0 ? (
        <EmptyState
          title="Chưa có lần đi ăn nào được ghi lại"
          description="Hãy ghi lại bữa ăn gần nhất của bạn: quán nào, món gì, ngon không và chi phí ra sao."
          actionLabel="Ghi nhật ký đầu tiên"
          onAction={() => window.location.assign('/visits/new')}
        />
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => {
            const trans = getTransportLabel(visit.transport);
            return (
              <div
                key={visit.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 hover:border-brand-300 shadow-card hover:shadow-elevated transition-all space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <Link
                      to={`/restaurants/${visit.restaurant_id}`}
                      className="text-base font-bold text-stone-900 hover:text-brand-600 font-display flex items-center gap-1.5 transition-colors"
                    >
                      <Store className="w-4 h-4 text-brand-500" />
                      {visit.restaurant_name || visit.restaurant?.name || 'Quán ăn'}
                    </Link>
                    <div className="flex items-center gap-2 mt-1 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(visit.visit_date)}
                      </span>
                      {visit.companion && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {visit.companion}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-black text-brand-600 font-display">
                      {formatCurrency(visit.total_spent)}
                    </span>
                    {visit.transport && (
                      <div className="text-xs text-stone-500 flex items-center justify-end gap-1 mt-0.5">
                        <span>{trans.icon}</span>
                        <span>{trans.label}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {visit.general_note && (
                  <p className="text-xs text-stone-700 bg-stone-50 p-3 rounded-2xl leading-relaxed">
                    "{visit.general_note}"
                  </p>
                )}

                {/* Dishes reviewed in this visit */}
                {visit.dish_reviews && visit.dish_reviews.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-bold uppercase text-stone-400 tracking-wider">
                      Món đã ăn ({visit.dish_reviews.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {visit.dish_reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs font-semibold text-amber-900"
                        >
                          <span>{rev.dish_name || 'Món ăn'}</span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-200 font-bold text-[10px]">
                            ⭐ {rev.rating.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Photos */}
                {visit.photos && visit.photos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pt-2">
                    {visit.photos.map((p, idx) => (
                      <img
                        key={idx}
                        src={p}
                        alt="Visit snap"
                        className="w-20 h-20 rounded-2xl object-cover border border-stone-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
