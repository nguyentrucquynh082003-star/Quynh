import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationContextType {
  coords: Coordinates | null;
  hasPermission: boolean;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị vị trí');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCoords(userCoords);
        setHasPermission(true);
        setIsLoading(false);
        localStorage.setItem('user_location_permission', 'granted');
      },
      (err) => {
        setIsLoading(false);
        setHasPermission(false);
        // Default to Ho Chi Minh / Hanoi coordinates if permission denied for testing distance
        if (err.code === err.PERMISSION_DENIED) {
          setError('Bạn đã từ chối chia sẻ vị trí');
        } else {
          setError('Không thể lấy vị trí hiện tại');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    const savedPermission = localStorage.getItem('user_location_permission');
    if (savedPermission === 'granted') {
      requestLocation();
    }
  }, [requestLocation]);

  return (
    <LocationContext.Provider value={{ coords, hasPermission, isLoading, error, requestLocation }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
