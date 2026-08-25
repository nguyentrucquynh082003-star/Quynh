import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Restaurant } from '../types';
import { restaurantService } from '../services/restaurantService';
import { useLocation } from '../context/LocationContext';
import { calculateDistance, formatDistance } from '../lib/geoUtils';
import { getWouldReturnLabel } from '../lib/formatters';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { Navigation, Star, MapPin, Store, Compass } from 'lucide-react';

// Custom Map Marker Icon Maker using Leaflet DivIcon
const createCustomMarker = (rating: number, isUser = false) => {
  if (isUser) {
    return L.divIcon({
      className: 'custom-user-marker',
      html: `<div style="background-color: #3b82f6; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(59,130,246,0.8); animation: pulse 2s infinite;"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
  }

  return L.divIcon({
    className: 'custom-food-marker',
    html: `
      <div style="
        background: linear-gradient(135deg, #f17424, #f5964f);
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-weight: 800;
        font-size: 11px;
        box-shadow: 0 4px 12px rgba(241, 116, 36, 0.4);
        border: 2px solid white;
        display: flex;
        align-items: center;
        gap: 3px;
        white-space: nowrap;
      ">
        <span>⭐</span> ${rating.toFixed(1)}
      </div>
    `,
    iconSize: [50, 26],
    iconAnchor: [25, 13],
  });
};

// Component to handle pan to user location
const CenterMapOnUser: React.FC<{ coords: { latitude: number; longitude: number } | null }> = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo([coords.latitude, coords.longitude], 14, { duration: 1.5 });
    }
  }, [coords, map]);
  return null;
};

export const MapPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { coords, requestLocation, isLoading: isLocating, hasPermission } = useLocation();

  useEffect(() => {
    restaurantService
      .getRestaurants()
      .then((res) => setRestaurants(res))
      .finally(() => setIsLoading(false));
  }, []);

  // Filter restaurants with valid coordinates
  const restaurantsWithCoords = restaurants.filter(
    (r) => r.latitude !== undefined && r.longitude !== undefined
  );

  // Default Center: Hanoi / HCMC or first restaurant coords
  const defaultCenter: [number, number] = coords
    ? [coords.latitude, coords.longitude]
    : restaurantsWithCoords.length > 0
    ? [restaurantsWithCoords[0].latitude!, restaurantsWithCoords[0].longitude!]
    : [21.0285, 105.8542]; // Hanoi

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-display">
            Bản đồ ẩm thực
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Xem vị trí {restaurantsWithCoords.length} quán ăn đã lưu & khoảng cách từ vị trí của bạn
          </p>
        </div>

        <Button
          variant={hasPermission ? 'outline' : 'primary'}
          size="sm"
          onClick={requestLocation}
          isLoading={isLocating}
          leftIcon={<Navigation className="w-4 h-4" />}
        >
          {hasPermission ? 'Cập nhật vị trí của tôi' : 'Bật định vị GPS'}
        </Button>
      </div>

      {/* Map Container */}
      <div className="relative w-full h-[600px] rounded-3xl overflow-hidden border border-stone-200/80 shadow-card bg-stone-100 z-10">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center">
            <Skeleton className="w-full h-full" />
          </div>
        ) : (
          <MapContainer
            center={defaultCenter}
            zoom={13}
            scrollWheelZoom={true}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* User GPS Pin */}
            {coords && (
              <Marker
                position={[coords.latitude, coords.longitude]}
                icon={createCustomMarker(0, true)}
              >
                <Popup>
                  <div className="text-xs font-bold text-blue-600 p-1">📍 Vị trí hiện tại của bạn</div>
                </Popup>
              </Marker>
            )}

            {/* Restaurant Pins */}
            {restaurantsWithCoords.map((r) => {
              const returnInfo = getWouldReturnLabel(r.would_return);
              const distance = coords
                ? calculateDistance(coords.latitude, coords.longitude, r.latitude!, r.longitude!)
                : null;

              return (
                <Marker
                  key={r.id}
                  position={[r.latitude!, r.longitude!]}
                  icon={createCustomMarker(r.overall_rating)}
                >
                  <Popup className="custom-popup">
                    <div className="w-56 space-y-2 p-1 text-stone-800">
                      {r.cover_image && (
                        <div className="w-full h-24 rounded-xl overflow-hidden">
                          <img src={r.cover_image} alt={r.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-sm font-display text-stone-900 line-clamp-1">{r.name}</h4>
                        <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">{r.address}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-stone-100">
                        <span className="font-bold text-amber-600">⭐ {r.overall_rating.toFixed(1)}</span>
                        {distance !== null && (
                          <span className="text-emerald-600 font-semibold">{formatDistance(distance)}</span>
                        )}
                      </div>

                      <div className="pt-1">
                        <Link
                          to={`/restaurants/${r.id}`}
                          className="block w-full py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-xs font-bold text-center transition-colors"
                        >
                          Xem chi tiết quán
                        </Link>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {coords && <CenterMapOnUser coords={coords} />}
          </MapContainer>
        )}
      </div>
    </div>
  );
};
