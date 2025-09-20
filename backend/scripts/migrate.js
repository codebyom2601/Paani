const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_V8tuKTH3Yweo@ep-orange-rice-a8oh1jdl-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: { rejectUnauthorized: false },
});

async function runMigrations() {
  const client = await pool.connect();
  
  try {
    console.log('🌊 Starting FloatChat database migrations...');
    
    // Create floats table
    await client.query(`
      CREATE TABLE IF NOT EXISTS floats (
        id SERIAL PRIMARY KEY,
        float_id VARCHAR(50) UNIQUE NOT NULL,
        wmo_id VARCHAR(20),
        platform_type VARCHAR(50),
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        deployment_date DATE,
        last_profile_date DATE,
        total_profiles INTEGER DEFAULT 0,
        status VARCHAR(20) DEFAULT 'active',
        ocean_region VARCHAR(50),
        country VARCHAR(100),
        institution VARCHAR(200),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Created floats table');

    // Create profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        float_id VARCHAR(50) NOT NULL,
        profile_number INTEGER NOT NULL,
        profile_date TIMESTAMP NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        depth DECIMAL(8, 2),
        temperature DECIMAL(6, 3),
        salinity DECIMAL(6, 3),
        pressure DECIMAL(8, 2),
        oxygen DECIMAL(8, 3),
        chlorophyll DECIMAL(8, 3),
        turbidity DECIMAL(8, 3),
        ph DECIMAL(4, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (float_id) REFERENCES floats(float_id) ON DELETE CASCADE
      );
    `);
    console.log('✅ Created profiles table');

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_floats_location ON floats(latitude, longitude);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_floats_deployment_date ON floats(deployment_date);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_profiles_float_id ON profiles(float_id);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_profiles_date ON profiles(profile_date);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_profiles_depth ON profiles(depth);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_profiles_location ON profiles(latitude, longitude);
    `);
    console.log('✅ Created database indexes');

    // Create updated_at trigger function
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    // Create trigger for floats table
    await client.query(`
      DROP TRIGGER IF EXISTS update_floats_updated_at ON floats;
      CREATE TRIGGER update_floats_updated_at
        BEFORE UPDATE ON floats
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log('✅ Created update triggers');

    console.log('🎉 Database migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function closeConnection() {
  await pool.end();
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('✅ Migrations completed');
      return closeConnection();
    })
    .catch((error) => {
      console.error('❌ Migration error:', error);
      process.exit(1);
    });
}

module.exports = { runMigrations, closeConnection };
