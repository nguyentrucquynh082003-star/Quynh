import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardPage } from '../pages/DashboardPage';
import { RestaurantsPage } from '../pages/RestaurantsPage';
import { RestaurantFormPage } from '../pages/RestaurantFormPage';
import { RestaurantDetailPage } from '../pages/RestaurantDetailPage';
import { VisitsPage } from '../pages/VisitsPage';
import { VisitNewPage } from '../pages/VisitNewPage';
import { DishesPage } from '../pages/DishesPage';
import { DishDetailPage } from '../pages/DishDetailPage';
import { MapPage } from '../pages/MapPage';
import { StatisticsPage } from '../pages/StatisticsPage';
import { ProfilePage } from '../pages/ProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected App Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          
          {/* Restaurants */}
          <Route path="/restaurants" element={<RestaurantsPage />} />
          <Route path="/restaurants/new" element={<RestaurantFormPage />} />
          <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
          <Route path="/restaurants/:id/edit" element={<RestaurantFormPage />} />

          {/* Visits */}
          <Route path="/visits" element={<VisitsPage />} />
          <Route path="/visits/new" element={<VisitNewPage />} />

          {/* Dishes */}
          <Route path="/dishes" element={<DishesPage />} />
          <Route path="/dishes/:id" element={<DishDetailPage />} />

          {/* Map & Statistics & Profile */}
          <Route path="/map" element={<MapPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
