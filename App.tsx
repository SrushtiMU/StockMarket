
import React, { useState, useCallback } from 'react';
import { StockChart } from './components/StockChart';
import { MetricCard } from './components/MetricCard';
import { getStockPrediction } from './services/geminiService';
import { generateHistoricalStockData } from './utils/dataGenerator';
import type { StockDataPoint, Metrics, PredictionResult } from './types';
import { SearchIcon, LoaderIcon, AlertTriangleIcon } from './components/Icons';

const App: React.FC = () => {
  const [ticker, setTicker] = useState<string>('GEM');
  const [historicalData, setHistoricalData] = useState<StockDataPoint[]>([]);
  const [predictedData, setPredictedData] = useState<StockDataPoint[]>([]);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = useCallback(async () => {
    if (!ticker) {
      setError('Please enter a stock ticker.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setHistoricalData([]);
    setPredictedData([]);
    setMetrics(null);
    setAnalysis('');

    try {
      const generatedData = generateHistoricalStockData(ticker);
      
      const result: PredictionResult = await getStockPrediction(generatedData);

      // Create a seamless connection point for the chart
      const lastHistoricalPoint = generatedData[generatedData.length - 1];
      const connectedPrediction = [lastHistoricalPoint, ...result.predictions];

      setHistoricalData(generatedData);
      setPredictedData(connectedPrediction);
      setMetrics(result.metrics);
      setAnalysis(result.analysis);

    } catch (e) {
      console.error(e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unexpected error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [ticker]);

  return (
    <div className="bg-slate-900 min-h-screen text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            Stock Price Prediction Dashboard
          </h1>
          <p className="text-slate-400 mt-2">
            Using AI to forecast market trends and analyze performance metrics.
          </p>
        </header>

        <main>
          <div className="bg-slate-800/50 rounded-lg shadow-2xl p-6 mb-8 backdrop-blur-sm border border-slate-700">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative flex-grow w-full sm:w-auto">
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  placeholder="Enter Stock Ticker (e.g., GOOGL)"
                  className="w-full bg-slate-900 border border-slate-600 rounded-md py-3 pl-4 pr-12 text-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition duration-200"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <SearchIcon className="h-6 w-6 text-slate-500" />
                </div>
              </div>
              <button
                onClick={handlePredict}
                disabled={isLoading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-3 px-8 rounded-md hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <LoaderIcon className="animate-spin h-5 w-5" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  'Predict Prices'
                )}
              </button>
            </div>
          </div>

          {error && (
             <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-8 flex items-center gap-3">
              <AlertTriangleIcon className="h-6 w-6"/>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {historicalData.length > 0 ? (
            <div className="grid grid-cols-1 gap-8">
              <div className="bg-slate-800/50 rounded-lg shadow-2xl p-4 sm:p-6 backdrop-blur-sm border border-slate-700">
                <h2 className="text-2xl font-bold mb-4 text-white">Price Chart for {ticker}</h2>
                <div className="h-96">
                  <StockChart historicalData={historicalData} predictedData={predictedData} />
                </div>
              </div>
              
              <div>
                <h2 className="text-2xl font-bold mb-4 text-white">Technical Indicators</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <MetricCard label="50-Day Moving Avg." value={metrics?.ma50?.toFixed(2) ?? 'N/A'} />
                  <MetricCard label="14-Day RSI" value={metrics?.rsi?.toFixed(2) ?? 'N/A'} />
                  <MetricCard label="MACD" value={metrics?.macd?.toFixed(2) ?? 'N/A'} />
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-lg shadow-2xl p-6 backdrop-blur-sm border border-slate-700">
                <h2 className="text-2xl font-bold mb-3 text-white">AI-Powered Analysis</h2>
                <p className="text-slate-300 leading-relaxed">{analysis}</p>
              </div>

            </div>
          ) : (
             <div className="text-center py-16 px-6 bg-slate-800/50 rounded-lg shadow-2xl border border-slate-700">
                <h2 className="text-2xl font-bold text-white">Welcome to the Dashboard</h2>
                <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
                    Enter a stock ticker symbol above and click "Predict Prices" to generate an AI-driven forecast and view key technical analysis metrics.
                </p>
             </div>
          )}
           <footer className="text-center mt-12 text-slate-500 text-sm">
              <p>Disclaimer: This tool is for educational purposes only. Predictions are generated by an AI model and should not be considered financial advice.</p>
           </footer>
        </main>
      </div>
    </div>
  );
};

export default App;
