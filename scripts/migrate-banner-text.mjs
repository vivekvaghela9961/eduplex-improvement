// Migration script to alter bannerImageUrl column to TEXT
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

async function migrate() {
    console.log('Running migration: ALTER COLUMN bannerImageUrl to TEXT...');
    try {
        await sql`ALTER TABLE courses ALTER COLUMN "bannerImageUrl" TYPE TEXT`;
        console.log('✅ Migration complete: bannerImageUrl is now TEXT type');
    } catch (err) {
        if (err.message?.includes('already of type text')) {
            console.log('✅ Column is already TEXT, skipping.');
        } else {
            console.error('Migration failed:', err.message);
        }
    }
}

migrate();
