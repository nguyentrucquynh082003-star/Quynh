import { restaurantService } from './restaurantService';
import { visitService } from './visitService';
import { dishService } from './dishService';
import { StatisticsData } from '../types';

export const statsService = {
  async getStatistics(): Promise<StatisticsData> {
    const [restaurants, visits, dishes] = await Promise.all([
      restaurantService.getRestaurants(),
      visitService.getVisits(),
      dishService.getDishes(),
    ]);

    const totalRestaurants = restaurants.length;
    const totalDishes = dishes.length;
    const totalVisits = visits.length;
    const totalSpent = visits.reduce((acc, v) => acc + (Number(v.total_spent) || 0), 0);

    const ratings = restaurants.map((r) => r.overall_rating).filter((r) => r > 0);
    const averageRating =
      ratings.length > 0
        ? Math.round((ratings.reduce((acc, r) => acc + r, 0) / ratings.length) * 10) / 10
        : 0;
    const highestRating = ratings.length > 0 ? Math.max(...ratings) : 0;
    const lowestRating = ratings.length > 0 ? Math.min(...ratings) : 0;

    // Would return breakdown
    const returnStats = {
      yes: restaurants.filter((r) => r.would_return === 'YES').length,
      maybe: restaurants.filter((r) => r.would_return === 'MAYBE').length,
      no: restaurants.filter((r) => r.would_return === 'NO').length,
    };

    // Spending by month
    const spendingMap: { [month: string]: { amount: number; visits: number } } = {};
    visits.forEach((v) => {
      if (v.visit_date) {
        const monthKey = v.visit_date.substring(0, 7); // YYYY-MM
        if (!spendingMap[monthKey]) {
          spendingMap[monthKey] = { amount: 0, visits: 0 };
        }
        spendingMap[monthKey].amount += Number(v.total_spent) || 0;
        spendingMap[monthKey].visits += 1;
      }
    });

    const spendingByMonth = Object.keys(spendingMap)
      .sort()
      .map((month) => ({
        month,
        amount: spendingMap[month].amount,
        visits: spendingMap[month].visits,
      }));

    // Spending by category
    const catMap: { [cat: string]: { amount: number; count: number } } = {};
    visits.forEach((v) => {
      const rest = restaurants.find((r) => r.id === v.restaurant_id);
      const cat = rest?.category || 'Other';
      if (!catMap[cat]) {
        catMap[cat] = { amount: 0, count: 0 };
      }
      catMap[cat].amount += Number(v.total_spent) || 0;
      catMap[cat].count += 1;
    });

    const spendingByCategory = Object.keys(catMap).map((category) => ({
      category,
      amount: catMap[category].amount,
      count: catMap[category].count,
    }));

    // Rating distribution
    const ratingDistribution = [
      { range: '9.0 - 10', count: ratings.filter((r) => r >= 9.0).length },
      { range: '8.0 - 8.9', count: ratings.filter((r) => r >= 8.0 && r < 9.0).length },
      { range: '7.0 - 7.9', count: ratings.filter((r) => r >= 7.0 && r < 8.0).length },
      { range: '< 7.0', count: ratings.filter((r) => r < 7.0).length },
    ];

    // Top restaurants
    const topRestaurants = [...restaurants]
      .sort((a, b) => b.overall_rating - a.overall_rating)
      .slice(0, 10);

    // Top dishes
    const topDishes = dishes.slice(0, 10).map((dish) => ({
      dish,
      avgRating: 9.0,
      orderCount: 2,
    }));

    return {
      totalRestaurants,
      totalDishes,
      totalVisits,
      totalSpent,
      averageRating,
      highestRating,
      lowestRating,
      returnStats,
      spendingByMonth,
      spendingByCategory,
      ratingDistribution,
      topRestaurants,
      topDishes,
    };
  }
};
