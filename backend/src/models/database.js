const { Pool } = require('pg');
const { dbConfig } = require('../config/database');

// Database connection pool
const pool = new Pool(dbConfig);

// Test database connection
async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('✅ Database connected successfully:', result.rows[0].now);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

// Get all floats with optional filters
async function getFloats(filters = {}) {
  const client = await pool.connect();
  try {
    let query = `
      SELECT 
        float_id, wmo_id, platform_type, latitude, longitude,
        deployment_date, last_profile_date, total_profiles, status,
        ocean_region, country, institution, created_at, updated_at
      FROM floats
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    // Add filters
    if (filters.status) {
      paramCount++;
      query += ` AND status = $${paramCount}`;
      params.push(filters.status);
    }

    if (filters.ocean_region) {
      paramCount++;
      query += ` AND ocean_region = $${paramCount}`;
      params.push(filters.ocean_region);
    }

    if (filters.country) {
      paramCount++;
      query += ` AND country = $${paramCount}`;
      params.push(filters.country);
    }

    // Add ordering
    query += ` ORDER BY deployment_date DESC`;

    // Add limit if specified
    if (filters.limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      params.push(filters.limit);
    }

    const result = await client.query(query, params);
    return result.rows;
  } finally {
    client.release();
  }
}

// Get float by ID
async function getFloatById(floatId) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT * FROM floats WHERE float_id = $1',
      [floatId]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

// Get profiles for a specific float
async function getProfilesByFloatId(floatId, filters = {}) {
  const client = await pool.connect();
  try {
    let query = `
      SELECT 
        profile_number, profile_date, latitude, longitude,
        depth, temperature, salinity, pressure, oxygen,
        chlorophyll, turbidity, ph
      FROM profiles
      WHERE float_id = $1
    `;
    const params = [floatId];
    let paramCount = 1;

    // Add filters
    if (filters.minDepth !== undefined) {
      paramCount++;
      query += ` AND depth >= $${paramCount}`;
      params.push(filters.minDepth);
    }

    if (filters.maxDepth !== undefined) {
      paramCount++;
      query += ` AND depth <= $${paramCount}`;
      params.push(filters.maxDepth);
    }

    if (filters.startDate) {
      paramCount++;
      query += ` AND profile_date >= $${paramCount}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      paramCount++;
      query += ` AND profile_date <= $${paramCount}`;
      params.push(filters.endDate);
    }

    // Add ordering
    query += ` ORDER BY profile_date DESC, depth ASC`;

    // Add limit if specified
    if (filters.limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      params.push(filters.limit);
    }

    const result = await client.query(query, params);
    return result.rows;
  } finally {
    client.release();
  }
}

// Get floats near a location
async function getFloatsNearLocation(latitude, longitude, radiusKm = 100) {
  const client = await pool.connect();
  try {
    // Using Haversine formula for distance calculation
    const query = `
      SELECT 
        float_id, wmo_id, platform_type, latitude, longitude,
        deployment_date, last_profile_date, total_profiles, status,
        ocean_region, country, institution,
        (
          6371 * acos(
            cos(radians($1)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(latitude))
          )
        ) AS distance_km
      FROM floats
      WHERE (
        6371 * acos(
          cos(radians($1)) * cos(radians(latitude)) * 
          cos(radians(longitude) - radians($2)) + 
          sin(radians($1)) * sin(radians(latitude))
        )
      ) <= $3
      ORDER BY distance_km ASC
    `;
    
    const result = await client.query(query, [latitude, longitude, radiusKm]);
    return result.rows;
  } finally {
    client.release();
  }
}

// Execute custom SQL query (for AI-generated queries)
async function executeQuery(sqlQuery, params = []) {
  const client = await pool.connect();
  try {
    // Basic SQL injection protection - only allow SELECT queries
    const trimmedQuery = sqlQuery.trim().toLowerCase();
    if (!trimmedQuery.startsWith('select')) {
      throw new Error('Only SELECT queries are allowed');
    }

    // Check for dangerous keywords
    const dangerousKeywords = ['drop', 'delete', 'insert', 'update', 'alter', 'create', 'truncate'];
    const hasDangerousKeyword = dangerousKeywords.some(keyword => 
      trimmedQuery.includes(keyword)
    );
    
    if (hasDangerousKeyword) {
      throw new Error('Query contains potentially dangerous keywords');
    }

    const result = await client.query(sqlQuery, params);
    return result.rows;
  } finally {
    client.release();
  }
}

// Get database statistics
async function getDatabaseStats() {
  const client = await pool.connect();
  try {
    const floatCount = await client.query('SELECT COUNT(*) as count FROM floats');
    const profileCount = await client.query('SELECT COUNT(*) as count FROM profiles');
    const activeFloats = await client.query("SELECT COUNT(*) as count FROM floats WHERE status = 'active'");
    
    return {
      totalFloats: parseInt(floatCount.rows[0].count),
      totalProfiles: parseInt(profileCount.rows[0].count),
      activeFloats: parseInt(activeFloats.rows[0].count),
    };
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  testConnection,
  getFloats,
  getFloatById,
  getProfilesByFloatId,
  getFloatsNearLocation,
  executeQuery,
  getDatabaseStats,
};
