import React, { useRef, useState } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { cn } from './Button';

interface ImageUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  onFileSelect?: (file: File) => Promise<string | null>;
  label?: string;
  helperText?: string;
  className?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  onFileSelect,
  label,
  helperText,
  className,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Kích thước ảnh tối đa là 5MB');
      return;
    }

    // Validate type
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Định dạng ảnh không hợp lệ (hỗ trợ JPG, PNG, WEBP)');
      return;
    }

    if (onFileSelect) {
      try {
        setIsUploading(true);
        const uploadedUrl = await onFileSelect(file);
        if (uploadedUrl) {
          onChange(uploadedUrl);
        }
      } catch (err: any) {
        setError(err.message || 'Lỗi khi upload ảnh');
      } finally {
        setIsUploading(false);
      }
    } else {
      // Fallback preview local object URL or data URL
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onChange(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn('w-full space-y-1.5', className)}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
          {label}
        </label>
      )}

      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 aspect-video max-h-56">
          <img src={value} alt="Uploaded preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white/90 text-stone-800 rounded-lg text-xs font-semibold hover:bg-white transition-colors"
            >
              Đổi ảnh
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-stone-200 hover:border-brand-400 bg-stone-50 hover:bg-brand-50/20 transition-colors rounded-2xl p-6 text-center cursor-pointer flex flex-col items-center justify-center gap-2"
        >
          <div className="p-3 rounded-full bg-white shadow-sm text-stone-400 group-hover:text-brand-500">
            {isUploading ? (
              <span className="inline-block w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <UploadCloud className="w-6 h-6" />
            )}
          </div>
          <div className="text-xs text-stone-600">
            <span className="font-semibold text-brand-600">Click để chọn ảnh</span> hoặc kéo thả vào đây
          </div>
          <p className="text-[11px] text-stone-400">PNG, JPG, WEBP tối đa 5MB</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="text-xs text-rose-500">{error}</p>}
      {helperText && !error && <p className="text-xs text-stone-400">{helperText}</p>}
    </div>
  );
};
