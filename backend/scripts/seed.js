const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_V8tuKTH3Yweo@ep-orange-rice-a8oh1jdl-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: { rejectUnauthorized: false },
});

// Sample ARGO float data for testing
const sampleFloats = [
  {
    float_id: '6901234',
    wmo_id: '6901234',
    platform_type: 'Argo',
    latitude: 15.5,
    longitude: 70.2,
    deployment_date: '2023-01-15',
    last_profile_date: '2024-01-10',
    total_profiles: 156,
    status: 'active',
    ocean_region: 'Arabian Sea',
    country: 'India',
    institution: 'INCOIS',
  },
  {
    float_id: '6901235',
    wmo_id: '6901235',
    platform_type: 'Argo',
    latitude: 8.3,
    longitude: 76.9,
    deployment_date: '2023-03-20',
    last_profile_date: '2024-01-08',
    total_profiles: 142,
    status: 'active',
    ocean_region: 'Arabian Sea',
    country: 'India',
    institution: 'INCOIS',
  },
  {
    float_id: '6901236',
    wmo_id: '6901236',
    platform_type: 'Argo',
    latitude: 0.0,
    longitude: 80.5,
    deployment_date: '2023-02-10',
    last_profile_date: '2024-01-12',
    total_profiles: 168,
    status: 'active',
    ocean_region: 'Equatorial Indian Ocean',
    country: 'India',
    institution: 'INCOIS',
  },
  {
    float_id: '6901237',
    wmo_id: '6901237',
    platform_type: 'Argo',
    latitude: 12.8,
    longitude: 77.6,
    deployment_date: '2023-04-05',
    last_profile_date: '2024-01-05',
    total_profiles: 134,
    status: 'active',
    ocean_region: 'Arabian Sea',
    country: 'India',
    institution: 'INCOIS',
  },
  {
    float_id: '6901238',
    wmo_id: '6901238',
    platform_type: 'Argo',
    latitude: 18.9,
    longitude: 72.8,
    deployment_date: '2023-01-25',
    last_profile_date: '2024-01-15',
    total_profiles: 178,
    status: 'active',
    ocean_region: 'Arabian Sea',
    country: 'India',
    institution: 'INCOIS',
  },
];

// Sample profile data for testing
const sampleProfiles = [
  // Float 6901234 profiles
  {
    float_id: '6901234',
    profile_number: 1,
    profile_date: '2023-01-20T00:00:00Z',
    latitude: 15.5,
    longitude: 70.2,
    depth: 0,
    temperature: 28.5,
    salinity: 35.2,
    pressure: 0,
    oxygen: 4.8,
    chlorophyll: 0.3,
    turbidity: 0.1,
    ph: 8.1,
  },
  {
    float_id: '6901234',
    profile_number: 1,
    profile_date: '2023-01-20T00:00:00Z',
    latitude: 15.5,
    longitude: 70.2,
    depth: 50,
    temperature: 27.8,
    salinity: 35.4,
    pressure: 50,
    oxygen: 4.5,
    chlorophyll: 0.2,
    turbidity: 0.1,
    ph: 8.0,
  },
  {
    float_id: '6901234',
    profile_number: 1,
    profile_date: '2023-01-20T00:00:00Z',
    latitude: 15.5,
    longitude: 70.2,
    depth: 100,
    temperature: 25.2,
    salinity: 35.6,
    pressure: 100,
    oxygen: 3.8,
    chlorophyll: 0.1,
    turbidity: 0.05,
    ph: 7.9,
  },
  {
    float_id: '6901234',
    profile_number: 1,
    profile_date: '2023-01-20T00:00:00Z',
    latitude: 15.5,
    longitude: 70.2,
    depth: 200,
    temperature: 22.1,
    salinity: 35.8,
    pressure: 200,
    oxygen: 2.9,
    chlorophyll: 0.05,
    turbidity: 0.02,
    ph: 7.8,
  },
  // Float 6901235 profiles
  {
    float_id: '6901235',
    profile_number: 1,
    profile_date: '2023-03-25T00:00:00Z',
    latitude: 8.3,
    longitude: 76.9,
    depth: 0,
    temperature: 29.2,
    salinity: 34.8,
    pressure: 0,
    oxygen: 5.1,
    chlorophyll: 0.4,
    turbidity: 0.15,
    ph: 8.2,
  },
  {
    float_id: '6901235',
    profile_number: 1,
    profile_date: '2023-03-25T00:00:00Z',
    latitude: 8.3,
    longitude: 76.9,
    depth: 100,
    temperature: 26.8,
    salinity: 35.2,
    pressure: 100,
    oxygen: 4.2,
    chlorophyll: 0.2,
    turbidity: 0.08,
    ph: 8.0,
  },
  // Float 6901236 profiles (near equator)
  {
    float_id: '6901236',
    profile_number: 1,
    profile_date: '2023-02-15T00:00:00Z',
    latitude: 0.0,
    longitude: 80.5,
    depth: 0,
    temperature: 30.1,
    salinity: 34.5,
    pressure: 0,
    oxygen: 5.3,
    chlorophyll: 0.5,
    turbidity: 0.2,
    ph: 8.3,
  },
  {
    float_id: '6901236',
    profile_number: 1,
    profile_date: '2023-02-15T00:00:00Z',
    latitude: 0.0,
    longitude: 80.5,
    depth: 100,
    temperature: 28.5,
    salinity: 35.0,
    pressure: 100,
    oxygen: 4.8,
    chlorophyll: 0.3,
    turbidity: 0.1,
    ph: 8.1,
  },
];

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌊 Starting FloatChat database seeding...');
    
    // Clear existing data
    await client.query('DELETE FROM profiles');
    await client.query('DELETE FROM floats');
    console.log('✅ Cleared existing data');

    // Insert sample floats
    for (const float of sampleFloats) {
      await client.query(`
        INSERT INTO floats (
          float_id, wmo_id, platform_type, latitude, longitude,
          deployment_date, last_profile_date, total_profiles, status,
          ocean_region, country, institution
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        float.float_id, float.wmo_id, float.platform_type, float.latitude,
        float.longitude, float.deployment_date, float.last_profile_date,
        float.total_profiles, float.status, float.ocean_region, float.country,
        float.institution
      ]);
    }
    console.log(`✅ Inserted ${sampleFloats.length} sample floats`);

    // Insert sample profiles
    for (const profile of sampleProfiles) {
      await client.query(`
        INSERT INTO profiles (
          float_id, profile_number, profile_date, latitude, longitude,
          depth, temperature, salinity, pressure, oxygen, chlorophyll,
          turbidity, ph
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `, [
        profile.float_id, profile.profile_number, profile.profile_date,
        profile.latitude, profile.longitude, profile.depth, profile.temperature,
        profile.salinity, profile.pressure, profile.oxygen, profile.chlorophyll,
        profile.turbidity, profile.ph
      ]);
    }
    console.log(`✅ Inserted ${sampleProfiles.length} sample profiles`);

    // Verify data
    const floatCount = await client.query('SELECT COUNT(*) FROM floats');
    const profileCount = await client.query('SELECT COUNT(*) FROM profiles');
    
    console.log(`📊 Database seeded successfully!`);
    console.log(`   - Floats: ${floatCount.rows[0].count}`);
    console.log(`   - Profiles: ${profileCount.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function closeConnection() {
  await pool.end();
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding completed');
      return closeConnection();
    })
    .catch((error) => {
      console.error('❌ Seeding error:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase, closeConnection };
