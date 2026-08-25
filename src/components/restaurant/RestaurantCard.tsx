import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, Navigation, ArrowRight } from 'lucide-react';
import { Restaurant } from '../../types';
import { getWouldReturnLabel } from '../../lib/formatters';
import { calculateDistance, formatDistance } from '../../lib/geoUtils';
import { useLocation } from '../../context/LocationContext';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onToggleFavorite?: (e: React.MouseEvent, id: string) => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant, onToggleFavorite }) => {
  const { coords } = useLocation();
  const returnInfo = getWouldReturnLabel(restaurant.would_return);

  // Dynamic distance calculation
  const distance =
    restaurant.distance !== undefined
      ? restaurant.distance
      : coords && restaurant.latitude && restaurant.longitude
      ? calculateDistance(coords.latitude, coords.longitude, restaurant.latitude, restaurant.longitude)
      : null;

  return (
    <div className="group relative flex flex-col bg-white rounded-3xl overflow-hidden border border-stone-200/80 hover:border-brand-300 shadow-card hover:shadow-elevated transition-all duration-300">
      {/* Cover Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
        {restaurant.cover_image ? (
          <img
            src={restaurant.cover_image}
            alt={restaurant.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-4xl bg-stone-100 text-stone-300">
            🍽️
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Favorite Button */}
        <button
          type="button"
          onClick={(e) => onToggleFavorite && onToggleFavorite(e, restaurant.id)}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm text-stone-700 hover:text-rose-500 transition-all shadow-sm active:scale-90"
          aria-label="Yêu thích"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              restaurant.is_favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-600'
            }`}
          />
        </button>

        {/* Category & Price Range Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-white/90 backdrop-blur-md text-stone-800 shadow-sm">
            {restaurant.category}
          </span>
          <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-black/40 backdrop-blur-md text-amber-300">
            {restaurant.price_range}
          </span>
        </div>

        {/* Score & Would Return in bottom overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500 text-white font-bold text-xs shadow-md">
            <Star className="w-3.5 h-3.5 fill-white stroke-none" />
            <span>{restaurant.overall_rating.toFixed(1)}</span>
          </div>

          <div
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border backdrop-blur-md bg-white/95 shadow-sm ${returnInfo.color}`}
          >
            <span className="mr-1">{returnInfo.icon}</span>
            <span>{returnInfo.label}</span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/restaurants/${restaurant.id}`} className="focus:outline-none">
            <h3 className="text-base font-bold text-stone-900 font-display line-clamp-1 group-hover:text-brand-600 transition-colors">
              {restaurant.name}
            </h3>
          </Link>

          {restaurant.address && (
            <p className="text-xs text-stone-500 flex items-start gap-1 mt-1 line-clamp-2">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-stone-400 mt-0.5" />
              <span>{restaurant.address}</span>
            </p>
          )}
        </div>

        {/* Footer info: Distance & Detailed link */}
        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <div className="flex items-center gap-1 font-medium">
            {distance !== null ? (
              <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                <Navigation className="w-3 h-3" />
                {formatDistance(distance)}
              </span>
            ) : (
              <span>Chưa định vị</span>
            )}
          </div>

          <Link
            to={`/restaurants/${restaurant.id}`}
            className="flex items-center gap-1 text-brand-600 font-bold hover:text-brand-700 text-xs"
          >
            Chi tiết
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
