import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Utensils, MapPin, Compass, BarChart3, BookmarkCheck, LogOut, User as UserIcon, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn, Button } from '../common/Button';

export const Navbar: React.FC<{ onOpenQuickAdd: () => void }> = ({ onOpenQuickAdd }) => {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: Compass },
    { to: '/restaurants', label: 'Quán ăn', icon: Utensils },
    { to: '/visits', label: 'Nhật ký ghé thăm', icon: BookmarkCheck },
    { to: '/dishes', label: 'Món ăn', icon: Utensils },
    { to: '/map', label: 'Bản đồ', icon: MapPin },
    { to: '/statistics', label: 'Thống kê', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-nav border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-amber-400 flex items-center justify-center text-white text-xl shadow-md group-hover:scale-105 transition-transform">
            🍜
          </div>
          <div>
            <span className="font-display font-black text-lg tracking-tight text-stone-900 group-hover:text-brand-600 transition-colors">
              Food Diary
            </span>
            <span className="hidden sm:inline-block ml-1.5 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-100 text-brand-700">
              Journal
            </span>
          </div>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-100/80 p-1.5 rounded-2xl border border-stone-200/50">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150',
                    isActive
                      ? 'bg-white text-brand-600 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/60'
                  )
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        {/* User profile & Actions */}
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenQuickAdd}
            className="rounded-xl shadow-sm hover:shadow-brand-500/20"
            leftIcon={<Plus className="w-4 h-4" />}
          >
            <span className="hidden sm:inline">Ghi nhật ký</span>
            <span className="sm:hidden">Thêm</span>
          </Button>

          {user ? (
            <div className="flex items-center gap-2">
              <NavLink
                to="/profile"
                className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/70 transition-colors text-xs font-medium text-stone-700"
              >
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="Avatar" className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-brand-200 text-brand-800 flex items-center justify-center font-bold text-[10px]">
                    {user.full_name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden lg:inline max-w-[100px] truncate">{user.full_name || user.email}</span>
                {isDemoMode && (
                  <span className="text-[9px] bg-amber-200 text-amber-900 px-1 py-0.5 rounded font-bold">
                    DEMO
                  </span>
                )}
              </NavLink>

              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="p-2 text-stone-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <NavLink to="/login">
              <Button variant="outline" size="sm">
                Đăng nhập
              </Button>
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
};
