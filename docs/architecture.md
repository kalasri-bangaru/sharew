
# ShareWheels: System Architecture Documentation

This document outlines the technical architecture of ShareWheels, focusing on its high-trust fuel transparency and AI orchestration.

## 1. System Overview
ShareWheels eliminates arbitrary pricing in carpooling by using real-world road diagnostics. It ensures that every cost split is derived from verified vehicle efficiency and actual journey expenditure.

## 2. Technology Stack
- **Frontend Framework**: Next.js 15 (App Router).
- **Styling**: Tailwind CSS & ShadCN UI.
- **Backend & Database**: Firebase Auth & Cloud Firestore.
- **Intelligence Layer**: Genkit & Gemini 2.5 Flash.
- **Routing Engine**: OpenRouteService (ORS) for road metrics.

## 3. The Role of Genkit and Gemini AI
Genkit serves as the orchestration layer for all intelligent logic in the application.

### A. Generative AI (Gemini 2.5 Flash)
- **Road Diagnostics Engine**: Every trip diagnostics flow now calls Gemini to generate a "Smart Trip Insight." This provides riders with human-readable information about highway types, expected road conditions, and landmark pit stops specific to their route.
- **Ride Planning Assistant**: Powers the interactive travel assistant that answers rider queries about packing, route safety, and pit stops.
- **Optimal Meeting Points**: Suggests safe, well-lit, and convenient boarding spots along the AI-verified route.
- **Review Summarization**: Analyzes and summarizes rider feedback to provide a quick "Trust Context" for driver profiles.

### B. Genkit Flows (Structured Intelligence)
- **Verified Road Diagnostics**: Wraps raw routing data into "Flows" that provide human-readable explanations of highway paths and AI-generated trip insights.
- **Fair-Share Engine**: Orchestrates the fuel prediction logic using schemas (Zod) to ensure 100% data integrity between the server and the UI.
- **Consistency**: Ensures that mathematical calculations (Fuel = D/E) are accompanied by a transparent "Diagnostic Log" and "AI Insight" displayed to both riders and drivers.

## 4. The Fair-Share Logic Engine
The core of the application is a mathematical cost-splitting engine:
1. **Verified Road Distance (D)**: Calculated via ORS (Road metrics, not straight lines).
2. **Vehicle Efficiency (E)**: Provided by the driver (km/l or km/unit).
3. **Verified Fuel Consumption (F)**: $F = D / E$.
4. **Base Fuel Cost (C)**: $F \times \text{Current Fuel Price}$.
5. **Total Expenditure (T)**: $C + \text{Actual Tolls}$ (Entered by driver at destination).
6. **Individual Share**: $T / \text{Actual Occupants Count}$ (Only Driver + passengers who actually joined).

## 5. Security & Trust
- **Conditional Toll Logic**: Informative plain-text notices appear only for journeys where tolls are shared at the destination.
- **Role-Based Access**: Only verified drivers can post journeys.
- **Transparent Settlement**: Final split is displayed to all members based on real occupants, ensuring the driver cannot overcharge for empty seats.
