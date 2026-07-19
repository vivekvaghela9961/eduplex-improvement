import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// neon-http is the right driver for Next.js serverless/edge environments.
// We use a module-level singleton so the connection is reused across
// warm invocations of the same serverless function instance.
const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, {
    // Enables query logging in development for debugging slow queries
    logger: process.env.NODE_ENV === 'development',
});
