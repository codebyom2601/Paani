const express = require('express');
const router = express.Router();
const { authenticateUser, optionalAuth } = require('../middleware/auth');
const { validateFloatQuery, validateLocationQuery } = require('../middleware/validation');
const { 
  getFloats, 
  getFloatById, 
  getFloatsNearLocation,
  getDatabaseStats 
} = require('../models/database');

// Get all floats with optional filters
router.get('/', optionalAuth, validateFloatQuery, async (req, res) => {
  try {
    const filters = req.query;
    const floats = await getFloats(filters);
    
    res.json({
      success: true,
      data: floats,
      count: floats.length,
      filters: filters,
    });
  } catch (error) {
    console.error('Error fetching floats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch floats',
      message: error.message,
    });
  }
});

// Get specific float by ID
router.get('/:floatId', optionalAuth, async (req, res) => {
  try {
    const { floatId } = req.params;
    const float = await getFloatById(floatId);
    
    if (!float) {
      return res.status(404).json({
        success: false,
        error: 'Float not found',
        message: `No float found with ID: ${floatId}`,
      });
    }
    
    res.json({
      success: true,
      data: float,
    });
  } catch (error) {
    console.error('Error fetching float:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch float',
      message: error.message,
    });
  }
});

// Get floats near a specific location
router.get('/near/:latitude/:longitude', optionalAuth, validateLocationQuery, async (req, res) => {
  try {
    const { latitude, longitude } = req.params;
    const { radius } = req.query;
    
    const floats = await getFloatsNearLocation(
      parseFloat(latitude), 
      parseFloat(longitude), 
      parseFloat(radius)
    );
    
    res.json({
      success: true,
      data: floats,
      count: floats.length,
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        radius: parseFloat(radius),
      },
    });
  } catch (error) {
    console.error('Error fetching nearby floats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch nearby floats',
      message: error.message,
    });
  }
});

// Get database statistics
router.get('/stats/overview', optionalAuth, async (req, res) => {
  try {
    const stats = await getDatabaseStats();
    
    res.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching database stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch database statistics',
      message: error.message,
    });
  }
});

// Get ocean regions
router.get('/regions/list', optionalAuth, async (req, res) => {
  try {
    const { pool } = require('../models/database');
    const client = await pool.connect();
    
    const result = await client.query(`
      SELECT DISTINCT ocean_region, COUNT(*) as float_count
      FROM floats 
      WHERE ocean_region IS NOT NULL 
      GROUP BY ocean_region 
      ORDER BY float_count DESC
    `);
    
    client.release();
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error('Error fetching ocean regions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch ocean regions',
      message: error.message,
    });
  }
});

// Get countries
router.get('/countries/list', optionalAuth, async (req, res) => {
  try {
    const { pool } = require('../models/database');
    const client = await pool.connect();
    
    const result = await client.query(`
      SELECT DISTINCT country, COUNT(*) as float_count
      FROM floats 
      WHERE country IS NOT NULL 
      GROUP BY country 
      ORDER BY float_count DESC
    `);
    
    client.release();
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch countries',
      message: error.message,
    });
  }
});

module.exports = router;
