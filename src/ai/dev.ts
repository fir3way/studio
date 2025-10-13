import { config } from 'dotenv';
config();

import '@/ai/flows/refine-crawled-text.ts';
import '@/ai/flows/assess-crawled-text-relevance.ts';