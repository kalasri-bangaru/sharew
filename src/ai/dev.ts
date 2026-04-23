import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-ride-reviews.ts';
import '@/ai/flows/gemini-assisted-ride-planning.ts';
import '@/ai/flows/suggest-optimal-meeting-points.ts';
