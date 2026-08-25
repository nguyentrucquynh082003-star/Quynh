import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { StatisticsData } from '../types';
import { statsService } from '../services/statsService';
import { formatCurrency } from '../lib/formatters';
import { Skeleton } from '../components/common/Skeleton';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Store,
  Utensils,
  Award,
  Heart
} from 'lucide-react';

const COLORS = ['#f17424', '#f5964f', '#f9bd85', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
const RETURN_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export const StatisticsPage: React.FC = () => {
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    statsService
      .getStatistics()
      .then((data) => setStats(data))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const returnPieData = [
    { name: '❤️ Muốn quay lại', value: stats.returnStats.yes },
    { name: '🤔 Cân nhắc', value: stats.returnStats.maybe },
    { name: '❌ Không quay lại', value: stats.returnStats.no },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
          Thống kê & Xu hướng ẩm thực
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Phân tích chi tiêu, thói quen đi ăn và bảng xếp hạng cá nhân của bạn
        </p>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Tổng chi tiêu
          </span>
          <div className="text-xl sm:text-2xl font-black text-brand-600 font-display">
            {formatCurrency(stats.totalSpent)}
          </div>
          <p className="text-[11px] text-stone-500">{stats.totalVisits} lần đi ăn</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Điểm TB quán
          </span>
          <div className="text-xl sm:text-2xl font-black text-amber-500 font-display">
            ⭐ {stats.averageRating.toFixed(1)} / 10
          </div>
          <p className="text-[11px] text-stone-500">
            Cao nhất: {stats.highestRating} | Thấp nhất: {stats.lowestRating}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Tỷ lệ muốn quay lại
          </span>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 font-display">
            {stats.totalRestaurants > 0
              ? `${Math.round((stats.returnStats.yes / stats.totalRestaurants) * 100)}%`
              : '0%'}
          </div>
          <p className="text-[11px] text-stone-500">
            {stats.returnStats.yes} / {stats.totalRestaurants} quán
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
            Món đã thưởng thức
          </span>
          <div className="text-xl sm:text-2xl font-black text-stone-900 font-display">
            {stats.totalDishes} món
          </div>
          <p className="text-[11px] text-stone-500">Trên {stats.totalRestaurants} quán khác nhau</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly spending bar chart */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-stone-900 font-display text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              Chi tiêu theo tháng (VNĐ)
            </h3>
          </div>

          <div className="h-64 w-full">
            {stats.spendingByMonth.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                Chưa có dữ liệu theo tháng
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.spendingByMonth}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(val) => `${Math.round(val / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Chi tiêu']}
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid #e7e5e4',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    }}
                  />
                  <Bar dataKey="amount" fill="#f17424" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Would return ratio Pie Chart */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-card space-y-4">
          <h3 className="font-bold text-stone-900 font-display text-base flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-emerald-500" />
            Tỷ lệ quyết định quay lại
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={returnPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {returnPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={RETURN_COLORS[index % RETURN_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid #e7e5e4',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-4 text-xs font-semibold">
            {returnPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: RETURN_COLORS[idx] }}
                />
                <span>
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top 10 Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Restaurants */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-card space-y-4">
          <h3 className="font-bold text-stone-900 font-display text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Top 10 Quán ăn xuất sắc nhất
          </h3>

          <div className="space-y-2.5">
            {stats.topRestaurants.map((r, idx) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-100"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="truncate">
                    <span className="font-bold text-sm text-stone-900 truncate block">{r.name}</span>
                    <span className="text-[11px] text-stone-500">{r.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-white font-bold text-xs">
                    ⭐ {r.overall_rating.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rating Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-card space-y-4">
          <h3 className="font-bold text-stone-900 font-display text-base flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Phân bổ điểm đánh giá
          </h3>

          <div className="space-y-4 pt-2">
            {stats.ratingDistribution.map((dist, idx) => {
              const percentage =
                stats.totalRestaurants > 0
                  ? Math.round((dist.count / stats.totalRestaurants) * 100)
                  : 0;

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-stone-700">
                    <span>Thang điểm {dist.range}</span>
                    <span>
                      {dist.count} quán ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
