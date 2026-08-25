import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Utensils, MapPin, BarChart3, BookmarkCheck, Plus } from 'lucide-react';
import { cn } from '../common/Button';

interface MobileNavProps {
  onOpenQuickAdd: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenQuickAdd }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/80 px-2 py-1.5 flex items-center justify-around shadow-elevated">
      <NavLink
        to="/"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-medium transition-colors',
            isActive ? 'text-brand-600 font-bold' : 'text-stone-500 hover:text-stone-800'
          )
        }
      >
        <Compass className="w-5 h-5 mb-0.5" />
        <span>Trang chủ</span>
      </NavLink>

      <NavLink
        to="/restaurants"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-medium transition-colors',
            isActive ? 'text-brand-600 font-bold' : 'text-stone-500 hover:text-stone-800'
          )
        }
      >
        <Utensils className="w-5 h-5 mb-0.5" />
        <span>Quán</span>
      </NavLink>

      {/* Floating Center Quick Add Button */}
      <button
        onClick={onOpenQuickAdd}
        className="-top-5 relative bg-gradient-to-tr from-brand-600 to-amber-500 text-white p-3 rounded-full shadow-lg shadow-brand-500/30 hover:scale-105 active:scale-95 transition-transform"
        aria-label="Thêm nhanh"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      <NavLink
        to="/visits"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-medium transition-colors',
            isActive ? 'text-brand-600 font-bold' : 'text-stone-500 hover:text-stone-800'
          )
        }
      >
        <BookmarkCheck className="w-5 h-5 mb-0.5" />
        <span>Nhật ký</span>
      </NavLink>

      <NavLink
        to="/map"
        className={({ isActive }) =>
          cn(
            'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-medium transition-colors',
            isActive ? 'text-brand-600 font-bold' : 'text-stone-500 hover:text-stone-800'
          )
        }
      >
        <MapPin className="w-5 h-5 mb-0.5" />
        <span>Bản đồ</span>
      </NavLink>
    </div>
  );
};
