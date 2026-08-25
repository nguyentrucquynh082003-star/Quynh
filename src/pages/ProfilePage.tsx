import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ImageUploader } from '../components/common/ImageUploader';
import { storageService } from '../services/storageService';
import { useToast } from '../context/ToastContext';
import { User, Mail, Shield, Download, RefreshCw, LogOut } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, isDemoMode, logout } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');

  const handleExportData = () => {
    const restaurants = localStorage.getItem('food_diary_restaurants') || '[]';
    const visits = localStorage.getItem('food_diary_visits') || '[]';
    const dishes = localStorage.getItem('food_diary_dishes') || '[]';
    const reviews = localStorage.getItem('food_diary_reviews') || '[]';

    const fullExport = {
      user,
      restaurants: JSON.parse(restaurants),
      visits: JSON.parse(visits),
      dishes: JSON.parse(dishes),
      reviews: JSON.parse(reviews),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(fullExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `food_diary_backup_${new Date().toISOString().substring(0, 10)}.json`;
    link.click();
    showToast('Đã xuất toàn bộ dữ liệu nhật ký thành công!', 'success');
  };

  const handleResetData = () => {
    if (window.confirm('Bạn có chắc muốn đặt lại dữ liệu demo ban đầu?')) {
      localStorage.removeItem('food_diary_restaurants');
      localStorage.removeItem('food_diary_visits');
      localStorage.removeItem('food_diary_dishes');
      localStorage.removeItem('food_diary_reviews');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
          Hồ sơ cá nhân & Cài đặt
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Quản lý tài khoản và sao lưu dữ liệu cá nhân
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-card space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-3xl overflow-hidden bg-brand-100 border-2 border-brand-300 flex items-center justify-center shrink-0 shadow-sm">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-black text-brand-600 font-display">
                {user?.full_name?.charAt(0) || 'U'}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-stone-900 text-lg font-display">
              {user?.full_name || 'Người dùng ẩm thực'}
            </h3>
            <p className="text-xs text-stone-500">{user?.email}</p>
            {isDemoMode && (
              <span className="inline-block mt-1 text-[10px] uppercase font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                Chế độ trải nghiệm (Demo Mode)
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-stone-100">
          <Input
            label="Họ và tên"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
          />

          <Input
            label="Email tài khoản"
            value={user?.email || ''}
            disabled
            leftIcon={<Mail className="w-4 h-4" />}
            helperText="Email được bảo vệ bởi Supabase Row Level Security"
          />
        </div>

        {/* Data Export & Backup Section */}
        <div className="space-y-3 pt-4 border-t border-stone-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
            Dữ liệu & Quyền riêng tư
          </h4>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportData}
              leftIcon={<Download className="w-4 h-4" />}
              className="flex-1"
            >
              Xuất dữ liệu JSON (Backup)
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleResetData}
              leftIcon={<RefreshCw className="w-4 h-4" />}
              className="flex-1"
            >
              Khôi phục dữ liệu mẫu
            </Button>
          </div>
        </div>

        {/* Sign Out */}
        <div className="pt-4 border-t border-stone-100 flex justify-end">
          <Button
            variant="danger"
            size="sm"
            onClick={logout}
            leftIcon={<LogOut className="w-4 h-4" />}
          >
            Đăng xuất
          </Button>
        </div>
      </div>
    </div>
  );
};
