const { verifyToken } = require('@clerk/express');

// Clerk authentication middleware
const authenticateUser = async (req, res, next) => {
  try {
    // Skip authentication for health check and public endpoints
    if (req.path === '/health' || req.path === '/api/health') {
      return next();
    }

    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No valid authorization token provided',
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify the token with Clerk
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY || 'sk_test_lbMxirKzKwHiI32K8syMUJcWu3mweVHNgOdg8os5Lq',
    });

    // Add user info to request
    req.user = {
      id: payload.sub,
      email: payload.email,
      firstName: payload.given_name,
      lastName: payload.family_name,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or expired token',
    });
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY || 'sk_test_lbMxirKzKwHiI32K8syMUJcWu3mweVHNgOdg8os5Lq',
      });
      
      req.user = {
        id: payload.sub,
        email: payload.email,
        firstName: payload.given_name,
        lastName: payload.family_name,
      };
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateUser,
  optionalAuth,
};
