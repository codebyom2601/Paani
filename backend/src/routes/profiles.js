const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const { validateProfileQuery } = require('../middleware/validation');
const { getProfilesByFloatId } = require('../models/database');

// Get profiles for a specific float
router.get('/:floatId', optionalAuth, validateProfileQuery, async (req, res) => {
  try {
    const { floatId } = req.params;
    const filters = req.query;
    
    const profiles = await getProfilesByFloatId(floatId, filters);
    
    if (profiles.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No profiles found',
        message: `No profiles found for float ID: ${floatId}`,
      });
    }
    
    res.json({
      success: true,
      data: profiles,
      count: profiles.length,
      floatId: floatId,
      filters: filters,
    });
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profiles',
      message: error.message,
    });
  }
});

// Get profiles at a specific depth
router.get('/:floatId/depth/:depth', optionalAuth, async (req, res) => {
  try {
    const { floatId, depth } = req.params;
    const depthValue = parseFloat(depth);
    
    if (isNaN(depthValue) || depthValue < 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid depth value',
        message: 'Depth must be a positive number',
      });
    }
    
    const profiles = await getProfilesByFloatId(floatId, {
      minDepth: depthValue - 5, // ±5m tolerance
      maxDepth: depthValue + 5,
    });
    
    res.json({
      success: true,
      data: profiles,
      count: profiles.length,
      floatId: floatId,
      targetDepth: depthValue,
    });
  } catch (error) {
    console.error('Error fetching profiles at depth:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profiles at depth',
      message: error.message,
    });
  }
});

// Get temperature profile for a float
router.get('/:floatId/temperature', optionalAuth, async (req, res) => {
  try {
    const { floatId } = req.params;
    const { startDate, endDate } = req.query;
    
    const filters = { startDate, endDate };
    const profiles = await getProfilesByFloatId(floatId, filters);
    
    // Extract temperature vs depth data
    const temperatureProfile = profiles
      .filter(p => p.temperature !== null)
      .map(p => ({
        depth: p.depth,
        temperature: p.temperature,
        profile_date: p.profile_date,
        latitude: p.latitude,
        longitude: p.longitude,
      }))
      .sort((a, b) => a.depth - b.depth);
    
    res.json({
      success: true,
      data: temperatureProfile,
      count: temperatureProfile.length,
      floatId: floatId,
      parameter: 'temperature',
    });
  } catch (error) {
    console.error('Error fetching temperature profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch temperature profile',
      message: error.message,
    });
  }
});

// Get salinity profile for a float
router.get('/:floatId/salinity', optionalAuth, async (req, res) => {
  try {
    const { floatId } = req.params;
    const { startDate, endDate } = req.query;
    
    const filters = { startDate, endDate };
    const profiles = await getProfilesByFloatId(floatId, filters);
    
    // Extract salinity vs depth data
    const salinityProfile = profiles
      .filter(p => p.salinity !== null)
      .map(p => ({
        depth: p.depth,
        salinity: p.salinity,
        profile_date: p.profile_date,
        latitude: p.latitude,
        longitude: p.longitude,
      }))
      .sort((a, b) => a.depth - b.depth);
    
    res.json({
      success: true,
      data: salinityProfile,
      count: salinityProfile.length,
      floatId: floatId,
      parameter: 'salinity',
    });
  } catch (error) {
    console.error('Error fetching salinity profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch salinity profile',
      message: error.message,
    });
  }
});

// Get BGC (Biogeochemical) parameters for a float
router.get('/:floatId/bgc', optionalAuth, async (req, res) => {
  try {
    const { floatId } = req.params;
    const { startDate, endDate } = req.query;
    
    const filters = { startDate, endDate };
    const profiles = await getProfilesByFloatId(floatId, filters);
    
    // Extract BGC parameters
    const bgcProfile = profiles
      .filter(p => p.oxygen !== null || p.chlorophyll !== null || p.turbidity !== null || p.ph !== null)
      .map(p => ({
        depth: p.depth,
        oxygen: p.oxygen,
        chlorophyll: p.chlorophyll,
        turbidity: p.turbidity,
        ph: p.ph,
        profile_date: p.profile_date,
        latitude: p.latitude,
        longitude: p.longitude,
      }))
      .sort((a, b) => a.depth - b.depth);
    
    res.json({
      success: true,
      data: bgcProfile,
      count: bgcProfile.length,
      floatId: floatId,
      parameters: ['oxygen', 'chlorophyll', 'turbidity', 'ph'],
    });
  } catch (error) {
    console.error('Error fetching BGC profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch BGC profile',
      message: error.message,
    });
  }
});

module.exports = router;
