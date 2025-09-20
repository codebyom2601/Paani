const Joi = require('joi');

// Validation schemas
const schemas = {
  // Float query parameters
  floatQuery: Joi.object({
    status: Joi.string().valid('active', 'inactive', 'lost').optional(),
    ocean_region: Joi.string().optional(),
    country: Joi.string().optional(),
    limit: Joi.number().integer().min(1).max(1000).optional(),
  }),

  // Profile query parameters
  profileQuery: Joi.object({
    minDepth: Joi.number().min(0).optional(),
    maxDepth: Joi.number().min(0).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().optional(),
    limit: Joi.number().integer().min(1).max(10000).optional(),
  }),

  // Natural language query
  naturalQuery: Joi.object({
    query: Joi.string().min(1).max(1000).required(),
    context: Joi.string().max(2000).optional(),
  }),

  // Location-based query
  locationQuery: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    radius: Joi.number().min(0.1).max(1000).default(100).optional(),
  }),
};

// Generic validation middleware
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid input data',
        details: errorDetails,
      });
    }

    // Replace the original data with validated and sanitized data
    req[property] = value;
    next();
  };
};

// Specific validation middlewares
const validateFloatQuery = validate(schemas.floatQuery, 'query');
const validateProfileQuery = validate(schemas.profileQuery, 'query');
const validateNaturalQuery = validate(schemas.naturalQuery, 'body');
const validateLocationQuery = validate(schemas.locationQuery, 'params');

module.exports = {
  validateFloatQuery,
  validateProfileQuery,
  validateNaturalQuery,
  validateLocationQuery,
  schemas,
};
