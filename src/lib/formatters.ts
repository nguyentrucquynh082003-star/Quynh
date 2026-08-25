import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

export function formatCurrency(amount: number | undefined | null, currency = 'VND'): string {
  if (amount === undefined || amount === null) return '0 ₫';
  if (currency === 'VND') {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

export function formatDate(dateString: string | undefined | null, formatStr = 'dd/MM/yyyy'): string {
  if (!dateString) return '';
  try {
    const date = parseISO(dateString);
    return format(date, formatStr, { locale: vi });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string | undefined | null): string {
  return formatDate(dateString, 'dd/MM/yyyy HH:mm');
}

export function getWouldReturnLabel(status: string | undefined | null) {
  switch (status) {
    case 'YES':
      return { label: 'Muốn quay lại', icon: '❤️', color: 'text-rose-600 bg-rose-50 border-rose-200' };
    case 'MAYBE':
      return { label: 'Cân nhắc', icon: '🤔', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    case 'NO':
      return { label: 'Không quay lại', icon: '❌', color: 'text-stone-600 bg-stone-100 border-stone-200' };
    default:
      return { label: 'Chưa rõ', icon: '❓', color: 'text-stone-500 bg-stone-50 border-stone-200' };
  }
}

export function getTransportLabel(transport: string | undefined | null) {
  switch (transport) {
    case 'motorbike':
      return { label: 'Xe máy', icon: '🛵' };
    case 'car':
      return { label: 'Ô tô', icon: '🚗' };
    case 'bus':
      return { label: 'Xe buýt', icon: '🚌' };
    case 'walk':
      return { label: 'Đi bộ', icon: '🚶' };
    case 'bicycle':
      return { label: 'Xe đạp', icon: '🚲' };
    default:
      return { label: 'Khác', icon: '🚀' };
  }
}
