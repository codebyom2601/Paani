const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const { validateNaturalQuery } = require('../middleware/validation');
const { executeNaturalQuery, explainQuery, suggestQueries } = require('../utils/ai');

// Execute natural language query
router.post('/', optionalAuth, validateNaturalQuery, async (req, res) => {
  try {
    const { query, context } = req.body;
    
    console.log('🌊 Processing natural language query:', query);
    
    const result = await executeNaturalQuery(query, context);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          naturalQuery: result.naturalQuery,
          sqlQuery: result.sqlQuery,
          results: result.results,
          count: result.count,
          timestamp: new Date().toISOString(),
        },
        message: `Query executed successfully. Found ${result.count} results.`,
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Query execution failed',
        message: result.error,
        data: {
          naturalQuery: result.naturalQuery,
          results: [],
          count: 0,
        },
      });
    }
  } catch (error) {
    console.error('Error processing query:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to process the query',
    });
  }
});

// Get query explanation
router.post('/explain', optionalAuth, async (req, res) => {
  try {
    const { sqlQuery } = req.body;
    
    if (!sqlQuery) {
      return res.status(400).json({
        success: false,
        error: 'Missing SQL query',
        message: 'Please provide a SQL query to explain',
      });
    }
    
    const explanation = await explainQuery(sqlQuery);
    
    res.json({
      success: true,
      data: {
        sqlQuery: sqlQuery,
        explanation: explanation,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error explaining query:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to explain query',
      message: error.message,
    });
  }
});

// Get query suggestions
router.post('/suggest', optionalAuth, async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Missing query',
        message: 'Please provide a query to get suggestions for',
      });
    }
    
    const suggestions = await suggestQueries(query);
    
    res.json({
      success: true,
      data: {
        originalQuery: query,
        suggestions: suggestions,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error generating suggestions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate suggestions',
      message: error.message,
    });
  }
});

// Get demo queries
router.get('/demos', optionalAuth, async (req, res) => {
  try {
    const demoQueries = [
      {
        id: 1,
        title: 'Show salinity profiles near the equator',
        query: 'Show me salinity profiles near the equator in March 2023',
        description: 'Get salinity data from floats near the equator during March 2023',
        category: 'Salinity Analysis',
      },
      {
        id: 2,
        title: 'Compare BGC parameters in Arabian Sea',
        query: 'Compare BGC parameters in the Arabian Sea for last 6 months',
        description: 'Analyze biogeochemical parameters in the Arabian Sea region',
        category: 'BGC Analysis',
      },
      {
        id: 3,
        title: 'Find nearest ARGO floats',
        query: 'What are the nearest ARGO floats to latitude 15.5, longitude 70.2?',
        description: 'Locate ARGO floats near a specific coordinate',
        category: 'Location Search',
      },
      {
        id: 4,
        title: 'Temperature at 100m depth',
        query: 'Temperature at 100m depth in Arabian Sea',
        description: 'Get temperature measurements at 100m depth in Arabian Sea',
        category: 'Temperature Analysis',
      },
      {
        id: 5,
        title: 'Active floats by region',
        query: 'Show me all active floats in the Arabian Sea',
        description: 'List all currently active ARGO floats in the Arabian Sea',
        category: 'Float Status',
      },
      {
        id: 6,
        title: 'Recent deployments',
        query: 'Show floats deployed in the last 6 months',
        description: 'Find recently deployed ARGO floats',
        category: 'Deployment Analysis',
      },
    ];
    
    res.json({
      success: true,
      data: demoQueries,
      count: demoQueries.length,
      message: 'Demo queries retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching demo queries:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch demo queries',
      message: error.message,
    });
  }
});

// Test AI connection
router.get('/test', optionalAuth, async (req, res) => {
  try {
    const testQuery = 'Show me all active floats';
    const result = await executeNaturalQuery(testQuery);
    
    res.json({
      success: true,
      message: 'AI service is working correctly',
      data: {
        testQuery: testQuery,
        aiWorking: result.success,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error testing AI connection:', error);
    res.status(500).json({
      success: false,
      error: 'AI service test failed',
      message: error.message,
    });
  }
});

module.exports = router;
