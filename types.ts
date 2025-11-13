
export interface StockDataPoint {
  date: string;
  price: number;
}

export interface Metrics {
  ma50: number;
  rsi: number;
  macd: number;
}

export interface PredictionResult {
  predictions: StockDataPoint[];
  metrics: Metrics;
  analysis: string;
}
