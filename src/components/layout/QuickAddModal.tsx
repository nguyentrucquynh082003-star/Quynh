import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, CalendarPlus, UtensilsCrossed } from 'lucide-react';
import { Modal } from '../common/Modal';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ghi chép nhanh" description="Chọn hành động bạn muốn thực hiện" maxWidth="sm">
      <div className="grid grid-cols-1 gap-3">
        <button
          onClick={() => handleNavigate('/visits/new')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-brand-200 bg-brand-50/60 hover:bg-brand-100/70 transition-all text-left group"
        >
          <div className="p-3 rounded-xl bg-brand-500 text-white shadow-sm group-hover:scale-110 transition-transform">
            <CalendarPlus className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-stone-900">Ghi lại lần đi ăn mới</h4>
            <p className="text-xs text-stone-500 mt-0.5">Lưu quán, hóa đơn, món đã ăn & cảm nhận</p>
          </div>
        </button>

        <button
          onClick={() => handleNavigate('/restaurants/new')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-stone-200 bg-stone-50 hover:bg-stone-100/80 transition-all text-left group"
        >
          <div className="p-3 rounded-xl bg-amber-500 text-white shadow-sm group-hover:scale-110 transition-transform">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-stone-900">Thêm quán ăn mới</h4>
            <p className="text-xs text-stone-500 mt-0.5">Lưu địa chỉ, tọa độ, phân loại & đánh giá quán</p>
          </div>
        </button>

        <button
          onClick={() => handleNavigate('/dishes')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-stone-200 bg-stone-50 hover:bg-stone-100/80 transition-all text-left group"
        >
          <div className="p-3 rounded-xl bg-emerald-500 text-white shadow-sm group-hover:scale-110 transition-transform">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-stone-900">Quản lý món ăn</h4>
            <p className="text-xs text-stone-500 mt-0.5">Xem & thêm các món ngon từng thưởng thức</p>
          </div>
        </button>
      </div>
    </Modal>
  );
};
