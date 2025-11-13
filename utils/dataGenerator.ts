
import type { StockDataPoint } from '../types';

export const generateHistoricalStockData = (ticker: string): StockDataPoint[] => {
  const data: StockDataPoint[] = [];
  const today = new Date();
  let currentPrice = 100 + Math.random() * 200; // Start price between 100 and 300

  // Simple hash function to create a seed from the ticker
  let seed = 0;
  for (let i = 0; i < ticker.length; i++) {
    seed += ticker.charCodeAt(i);
  }

  const pseudoRandom = () => {
      var x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
  }


  for (let i = 90; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    // Simulate daily price change with some volatility
    const changePercent = (pseudoRandom() - 0.5) * 0.1; // Fluctuate up to 5%
    const changeAmount = currentPrice * changePercent;
    currentPrice += changeAmount;

    // Ensure price doesn't go below a reasonable floor
    if (currentPrice < 10) {
        currentPrice = 10 + pseudoRandom() * 5;
    }

    data.push({
      date: date.toISOString().split('T')[0], // Format as YYYY-MM-DD
      price: parseFloat(currentPrice.toFixed(2)),
    });
  }

  return data;
};
