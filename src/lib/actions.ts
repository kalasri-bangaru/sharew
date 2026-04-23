
'use server';

import { calculateDistance } from '@/ai/flows/calculate-distance-flow';
import { predictFuelCost, type PredictFuelCostInput } from '@/ai/flows/predict-fuel-cost-flow';

export async function getDistanceEstimate(start: string, end: string) {
  try {
    const result = await calculateDistance({ startLocation: start, endLocation: end });
    return { 
      success: true, 
      distance: result.distanceKm, 
      distanceText: result.distanceText,
      durationText: result.durationText,
      durationSeconds: result.durationSeconds,
      explanation: result.explanation,
      aiInsight: result.aiInsight
    };
  } catch (error: any) {
    console.error('Action Error (getDistanceEstimate):', error.message);
    return { 
      success: false, 
      error: error.message || "Unable to calculate driving route distance. Please check city names." 
    };
  }
}

export async function getFuelCostPrediction(input: PredictFuelCostInput) {
  try {
    const result = await predictFuelCost(input);
    return { success: true, ...result };
  } catch (error: any) {
    console.error('Action Error (getFuelCostPrediction):', error.message);
    return { success: false, error: error.message };
  }
}
