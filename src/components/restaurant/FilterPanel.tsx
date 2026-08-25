import React from 'react';
import { FilterState, RestaurantCategory } from '../../types';
import { Button } from '../common/Button';
import { X, RotateCcw } from 'lucide-react';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
  onClose?: () => void;
}

const CATEGORIES: (RestaurantCategory | 'All')[] = [
  'All',
  'Vietnamese',
  'Korean',
  'Japanese',
  'Chinese',
  'Western',
  'Cafe',
  'Dessert',
  'Fast Food',
  'Street Food',
  'Seafood',
  'Vegetarian',
  'Other',
];

const PRICE_RANGES = ['All', '$', '$$', '$$$', '$$$$'];
const WOULD_RETURN_OPTIONS = [
  { value: 'All', label: 'Tất cả' },
  { value: 'YES', label: '❤️ Muốn quay lại' },
  { value: 'MAYBE', label: '🤔 Cân nhắc' },
  { value: 'NO', label: '❌ Không quay lại' },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  onClose,
}) => {
  return (
    <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-card space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-stone-100">
        <h3 className="font-bold text-stone-900 text-sm font-display uppercase tracking-wider">
          Bộ lọc tìm kiếm
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
          {onClose && (
            <button onClick={onClose} className="text-stone-400 hover:text-stone-600 p-1">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2.5">
          Danh mục ẩm thực
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChange({ ...filters, category: cat === 'All' ? '' : cat })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                (filters.category === '' && cat === 'All') || filters.category === cat
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat === 'All' ? 'Tất cả' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2.5">
          Điểm đánh giá (1 - 10)
        </label>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Tất cả', min: null, max: null },
            { label: '⭐ 9 - 10', min: 9, max: 10 },
            { label: '⭐ 8 - 9', min: 8, max: 8.9 },
            { label: '⭐ < 8', min: 0, max: 7.9 },
          ].map((item, idx) => {
            const isSelected = filters.minRating === item.min && filters.maxRating === item.max;
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minRating: item.min,
                    maxRating: item.max,
                  })
                }
                className={`py-2 px-1 rounded-xl text-xs font-bold text-center border transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2.5">
          Mức giá
        </label>
        <div className="flex gap-2">
          {PRICE_RANGES.map((price) => (
            <button
              key={price}
              type="button"
              onClick={() => onChange({ ...filters, priceRange: price === 'All' ? '' : price })}
              className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                (filters.priceRange === '' && price === 'All') || filters.priceRange === price
                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {price === 'All' ? 'Tất cả' : price}
            </button>
          ))}
        </div>
      </div>

      {/* Would Return */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2.5">
          Quyết định quay lại
        </label>
        <div className="grid grid-cols-2 gap-2">
          {WOULD_RETURN_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                onChange({ ...filters, wouldReturn: opt.value === 'All' ? '' : opt.value })
              }
              className={`py-2 px-3 rounded-xl text-xs font-semibold text-left border transition-all ${
                (filters.wouldReturn === '' && opt.value === 'All') ||
                filters.wouldReturn === opt.value
                  ? 'bg-brand-50 border-brand-300 text-brand-700 font-bold'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Only Favorites Toggle */}
      <div className="pt-2">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.onlyFavorites}
            onChange={(e) => onChange({ ...filters, onlyFavorites: e.target.checked })}
            className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500 border-stone-300"
          />
          <span className="text-xs font-bold text-stone-800">
            Chỉ hiển thị quán yêu thích ❤️
          </span>
        </label>
      </div>
    </div>
  );
};
