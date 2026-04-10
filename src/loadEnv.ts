import { config } from 'dotenv';
import { resolve } from 'path';

// Always load backend/.env regardless of process cwd (e.g. mastra dev from a subfolder).
config({ path: resolve(__dirname, '../.env') });
