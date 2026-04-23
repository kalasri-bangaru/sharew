
# Google Maps API Setup Guide

To enable shortest-road distance calculations and interactive maps in ShareWheels, follow these steps:

## 1. Billing and the Free Tier
Google Cloud Platform (GCP) requires a billing account to use Maps APIs. 
- **The Good News**: Google provides a **$200 monthly credit** for Google Maps Platform. 
- **What this means**: For a small app or development, you will likely **never pay anything**, as the credit covers thousands of requests per month.
- **Verification**: You will need to add a credit/debit card to your GCP account to verify your identity and enable the APIs.

## 2. Get an API Key
- Go to the [Google Cloud Console](https://console.cloud.google.com/).
- Create a new project (e.g., "ShareWheels").
- Go to **APIs & Services > Credentials**.
- Click **+ CREATE CREDENTIALS** and select **API key**.

## 3. Enable Required APIs
Search for and enable these two APIs in the **Library**:
1. **Distance Matrix API**: Used for real road distance calculations.
2. **Maps Embed API**: Used for the visual route map.

## 4. Add to Environment Variables
Add your key to the `.env` file in the root directory:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_key_here
```

## Heuristic Fallback Mode
If you do not add an API key, the app will use a **Heuristic AI Engine** to calculate distances based on city names, allowing you to test the fair-share logic without a Google account.
