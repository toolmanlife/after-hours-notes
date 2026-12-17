import { defineConfig } from 'astro/config';
const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL);
const base = process.env.SITE_BASE || '/';
export default defineConfig({output:'static', base, ...(site ? {site} : {})});
