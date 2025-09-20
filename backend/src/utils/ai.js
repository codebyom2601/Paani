const { GoogleGenerativeAI } = require('@google/generative-ai');
const { executeQuery } = require('../models/database');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyBiyvAYrN4AMjBg-mRAF58UBSKeUGQDVsg');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

// Database schema information for AI context
const SCHEMA_INFO = `
Database Schema for ARGO Oceanographic Data:

FLOATS table:
- float_id (VARCHAR): Unique ARGO float identifier
- wmo_id (VARCHAR): WMO identifier
- platform_type (VARCHAR): Type of platform (usually 'Argo')
- latitude (DECIMAL): Current latitude (-90 to 90)
- longitude (DECIMAL): Current longitude (-180 to 180)
- deployment_date (DATE): When the float was deployed
- last_profile_date (DATE): Last profile data received
- total_profiles (INTEGER): Total number of profiles
- status (VARCHAR): Float status ('active', 'inactive', 'lost')
- ocean_region (VARCHAR): Ocean region name (e.g., 'Arabian Sea', 'Equatorial Indian Ocean')
- country (VARCHAR): Deploying country
- institution (VARCHAR): Deploying institution

PROFILES table:
- float_id (VARCHAR): Foreign key to floats table
- profile_number (INTEGER): Profile sequence number
- profile_date (TIMESTAMP): When the profile was taken
- latitude (DECIMAL): Profile location latitude
- longitude (DECIMAL): Profile location longitude
- depth (DECIMAL): Measurement depth in meters (0-2000)
- temperature (DECIMAL): Temperature in Celsius
- salinity (DECIMAL): Salinity in PSU (Practical Salinity Units)
- pressure (DECIMAL): Pressure in dbar
- oxygen (DECIMAL): Dissolved oxygen in mg/L
- chlorophyll (DECIMAL): Chlorophyll concentration
- turbidity (DECIMAL): Turbidity measurement
- ph (DECIMAL): pH value

Sample queries:
- "Show me all active floats in the Arabian Sea"
- "Get temperature profiles for float 6901234"
- "Find floats near latitude 15.5, longitude 70.2"
- "Show salinity data at 100m depth for all floats"
- "Compare BGC parameters in the Arabian Sea"
`;

// Convert natural language to SQL
async function convertToSQL(naturalQuery, context = '') {
  try {
    const prompt = `
You are an expert SQL query generator for oceanographic ARGO data analysis.

${SCHEMA_INFO}

User Query: "${naturalQuery}"
Additional Context: "${context}"

Instructions:
1. Convert the natural language query to a valid PostgreSQL SELECT statement
2. Only use SELECT queries - no INSERT, UPDATE, DELETE, or DROP statements
3. Use proper JOINs when needed between floats and profiles tables
4. Include appropriate WHERE clauses for filtering
5. Use ORDER BY for sorting when relevant
6. Limit results to reasonable numbers (use LIMIT clause)
7. Return only the SQL query, no explanations

SQL Query:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const sqlQuery = response.text().trim();

    // Clean up the SQL query
    const cleanedQuery = sqlQuery
      .replace(/```sql/gi, '')
      .replace(/```/gi, '')
      .trim();

    return cleanedQuery;
  } catch (error) {
    console.error('Error converting to SQL:', error);
    throw new Error('Failed to convert natural language to SQL');
  }
}

// Execute natural language query
async function executeNaturalQuery(naturalQuery, context = '') {
  try {
    console.log('🤖 Converting natural language to SQL...');
    const sqlQuery = await convertToSQL(naturalQuery, context);
    console.log('📝 Generated SQL:', sqlQuery);

    console.log('🔍 Executing SQL query...');
    const results = await executeQuery(sqlQuery);
    console.log('✅ Query executed successfully, returned', results.length, 'rows');

    return {
      success: true,
      naturalQuery: naturalQuery,
      sqlQuery: sqlQuery,
      results: results,
      count: results.length,
    };
  } catch (error) {
    console.error('❌ Error executing natural query:', error);
    return {
      success: false,
      naturalQuery: naturalQuery,
      error: error.message,
      results: [],
      count: 0,
    };
  }
}

// Generate query explanation
async function explainQuery(sqlQuery) {
  try {
    const prompt = `
Explain this SQL query in simple terms for oceanographic data analysis:

SQL Query: ${sqlQuery}

${SCHEMA_INFO}

Provide a clear explanation of what this query does, what data it retrieves, and what insights it might provide for oceanographic research.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const explanation = response.text().trim();

    return explanation;
  } catch (error) {
    console.error('Error generating explanation:', error);
    return 'Unable to generate explanation for this query.';
  }
}

// Suggest related queries
async function suggestQueries(naturalQuery) {
  try {
    const prompt = `
Based on this oceanographic query, suggest 3 related queries that would be useful for ARGO data analysis:

Original Query: "${naturalQuery}"

${SCHEMA_INFO}

Suggest queries that would complement the original query or provide additional insights. Return only the suggested queries, one per line.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const suggestions = response.text().trim().split('\n').filter(s => s.trim());

    return suggestions.slice(0, 3); // Return max 3 suggestions
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return [
      'Show me all active floats in the Arabian Sea',
      'Get temperature profiles for the most recent data',
      'Find floats deployed in the last 6 months'
    ];
  }
}

module.exports = {
  convertToSQL,
  executeNaturalQuery,
  explainQuery,
  suggestQueries,
};
