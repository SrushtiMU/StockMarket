
import { GoogleGenAI, Type } from "@google/genai";
import type { StockDataPoint, PredictionResult } from '../types';

const predictionSchema = {
  type: Type.OBJECT,
  properties: {
    predictions: {
      type: Type.ARRAY,
      description: 'An array of 30 objects, each representing a predicted stock price for the next 30 days.',
      items: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING, description: 'The predicted date in YYYY-MM-DD format.' },
          price: { type: Type.NUMBER, description: 'The predicted closing price.' },
        },
        required: ['date', 'price'],
      },
    },
    metrics: {
      type: Type.OBJECT,
      description: 'Calculated technical indicators based on the provided historical data.',
      properties: {
        ma50: { type: Type.NUMBER, description: 'The 50-day Simple Moving Average (SMA) for the last available day.' },
        rsi: { type: Type.NUMBER, description: 'The 14-day Relative Strength Index (RSI) for the last available day.' },
        macd: { type: Type.NUMBER, description: 'The MACD line value for the last available day (using standard 12, 26, 9 periods).' },
      },
       required: ['ma50', 'rsi', 'macd'],
    },
    analysis: {
      type: Type.STRING,
      description: "A brief, 2-3 sentence qualitative analysis of the stock's recent performance and prediction outlook."
    },
  },
  required: ['predictions', 'metrics', 'analysis'],
};


export const getStockPrediction = async (historicalData: StockDataPoint[]): Promise<PredictionResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const lastDate = historicalData[historicalData.length - 1].date;

  const prompt = `
    You are an expert financial analyst and a machine learning model specializing in stock market prediction.
    Given the following historical stock data for the past 90 days, perform the following tasks:

    Historical Data (last 90 days):
    ${JSON.stringify(historicalData)}

    Today's date (the last date in the historical data) is ${lastDate}.

    Tasks:
    1.  Analyze the historical data trend.
    2.  Predict the stock price for the next 30 calendar days, starting from the day after ${lastDate}. The prediction should exhibit realistic, but not excessively volatile, fluctuations.
    3.  Calculate the following technical indicators based *only* on the provided historical data:
        *   The 50-day Simple Moving Average (SMA) for the last available day.
        *   The 14-day Relative Strength Index (RSI) for the last available day.
        *   The MACD line value for the last available day (using standard 12-day EMA, 26-day EMA).
    4.  Provide a brief, 2-3 sentence qualitative analysis of the stock's recent performance and your prediction's outlook.

    Return your response *only* in the structured JSON format defined by the provided schema. Do not include any markdown formatting like \`\`\`json.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: predictionSchema,
    },
  });
  
  const jsonText = response.text.trim();
  const result: PredictionResult = JSON.parse(jsonText);

  // Validate the response structure (simple check)
  if (!result.predictions || !result.metrics || !result.analysis) {
    throw new Error('Invalid response format from AI model.');
  }

  return result;
};
