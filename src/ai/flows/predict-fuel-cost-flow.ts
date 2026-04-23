'use server';
/**
 * @fileOverview Calculates estimated fuel consumption and total journey cost.
 * Strictly uses the formula: 
 * 1. Fuel Required = Distance / Mileage
 * 2. Fuel Cost = Fuel Required * Price
 * 3. Total Trip Cost = Fuel Cost + Overhead (Tolls, etc.)
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFuelCostInputSchema = z.object({
  distanceKm: z.number(),
  carName: z.string().optional(),
  fuelType: z.enum(['petrol', 'diesel', 'electric']).default('petrol'),
  mileage: z.number().describe('km per litre or km per unit (kWh)'),
  passengerCount: z.number().default(1),
  overheadCost: z.number().optional().describe('Tolls or other trip overheads in ₹'),
});
export type PredictFuelCostInput = z.infer<typeof PredictFuelCostInputSchema>;

const PredictFuelCostOutputSchema = z.object({
  fuelNeeded: z.number().describe('Total fuel in Liters or Units required'),
  fuelCost: z.number().describe('Calculated fuel cost only in ₹'),
  totalCost: z.number().describe('Total estimated cost in ₹ (Fuel + Overhead)'),
  explanation: z.string(),
});
export type PredictFuelCostOutput = z.infer<typeof PredictFuelCostOutputSchema>;

export async function predictFuelCost(input: PredictFuelCostInput): Promise<PredictFuelCostOutput> {
  return predictFuelCostFlow(input);
}

const predictFuelCostFlow = ai.defineFlow(
  {
    name: 'predictFuelCostFlow',
    inputSchema: PredictFuelCostInputSchema,
    outputSchema: PredictFuelCostOutputSchema,
  },
  async input => {
    // Standardized prices
    const prices = {
      petrol: 110.0,
      diesel: 98.0,
      electric: 10.0,
    };

    // FORMULA 1: Fuel Required (litres) = Distance (km) ÷ Car Mileage (km per litre)
    const fuelNeeded = input.distanceKm / (input.mileage || 1);

    // FORMULA 2: Fuel Cost = Fuel Required × Price per litre
    const fuelCost = fuelNeeded * prices[input.fuelType];

    // FORMULA 3: Total Journey Expenditure (Fuel + Overhead/Tolls)
    const overhead = input.overheadCost || 0;
    const totalCost = Math.round(fuelCost + overhead);

    const fuelUnit = input.fuelType === 'electric' ? 'kWh' : 'L';

    return {
      fuelNeeded: Number(fuelNeeded.toFixed(2)),
      fuelCost: Math.round(fuelCost),
      totalCost: totalCost,
      explanation: `${input.distanceKm}km ÷ ${input.mileage}km/${fuelUnit.toLowerCase()} = ${fuelNeeded.toFixed(2)}${fuelUnit}. Fuel Cost: ₹${Math.round(fuelCost)}. Overhead/Tolls: ₹${overhead}. Total: ₹${totalCost}.`,
    };
  }
);
