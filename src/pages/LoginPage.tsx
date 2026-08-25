import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { Mail, Lock, Sparkles, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Vui lòng nhập địa chỉ email');
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Đăng nhập không thành công');
    }
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-brand-600 to-amber-400 text-white text-3xl shadow-elevated mb-4">
          🍜
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
          Chào mừng trở lại!
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Mở cuốn nhật ký ẩm thực cá nhân của bạn
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-card rounded-3xl sm:px-10 border border-stone-200/70 space-y-6">
          {/* Quick Demo Mode Banner if Supabase not configured */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <span className="font-bold">Trải nghiệm tức thì: </span>
              Bạn có thể sử dụng ngay chế độ Khách (Demo Mode) với dữ liệu mẫu đầy đủ mà không cần đăng ký.
              <button
                type="button"
                onClick={handleDemoLogin}
                className="mt-2 block w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-center shadow-sm transition-all"
              >
                Vào ngay với Demo Account ✨
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-stone-200"></div>
            <span className="flex-shrink mx-4 text-xs font-semibold uppercase text-stone-400">hoặc đăng nhập</span>
            <div className="flex-grow border-t border-stone-200"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-600">
                {error}
              </div>
            )}

            <Input
              label="Email"
              type="email"
              placeholder="tenban@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              helperText={!isSupabaseConfigured ? 'Khi chưa cấu hình Supabase, hệ thống hỗ trợ đăng nhập demo tự động' : undefined}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3 text-sm font-bold"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Đăng nhập
            </Button>
          </form>

          <div className="text-center text-xs text-stone-500 pt-2 border-t border-stone-100">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
