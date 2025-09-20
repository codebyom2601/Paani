require('dotenv').config();

const dbConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_V8tuKTH3Yweo@ep-orange-rice-a8oh1jdl-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require',
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
  acquireTimeoutMillis: 10000,
};

const appConfig = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET || 'floatchat_jwt_secret_key_2025_sih_hackathon',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clerkSecretKey: process.env.CLERK_SECRET_KEY || 'sk_test_lbMxirKzKwHiI32K8syMUJcWu3mweVHNgOdg8os5Lq',
  geminiApiKey: process.env.GEMINI_API_KEY || 'AIzaSyBiyvAYrN4AMjBg-mRAF58UBSKeUGQDVsg',
};

module.exports = {
  dbConfig,
  appConfig,
};
