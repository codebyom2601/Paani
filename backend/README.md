# FloatChat Backend API

Express.js backend server for the FloatChat oceanographic data analysis platform.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your actual values
   ```

3. **Set up database:**
   ```bash
   # Run migrations
   npm run db:migrate
   
   # Seed with sample data
   npm run db:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

## 📊 Database Schema

### Floats Table
- `id` - Primary key
- `float_id` - Unique ARGO float identifier
- `wmo_id` - WMO identifier
- `platform_type` - Type of platform (Argo, etc.)
- `latitude` - Current latitude
- `longitude` - Current longitude
- `deployment_date` - When the float was deployed
- `last_profile_date` - Last profile data received
- `total_profiles` - Total number of profiles
- `status` - Float status (active, inactive, etc.)
- `ocean_region` - Ocean region name
- `country` - Deploying country
- `institution` - Deploying institution

### Profiles Table
- `id` - Primary key
- `float_id` - Foreign key to floats table
- `profile_number` - Profile sequence number
- `profile_date` - When the profile was taken
- `latitude` - Profile location latitude
- `longitude` - Profile location longitude
- `depth` - Measurement depth in meters
- `temperature` - Temperature in Celsius
- `salinity` - Salinity in PSU
- `pressure` - Pressure in dbar
- `oxygen` - Dissolved oxygen in mg/L
- `chlorophyll` - Chlorophyll concentration
- `turbidity` - Turbidity measurement
- `ph` - pH value

## 🔧 API Endpoints

### Health Check
- `GET /health` - Server health status

### Floats
- `GET /api/floats` - Get all floats (with optional filters)
- `GET /api/floats/:id` - Get specific float details
- `GET /api/floats/near/:lat/:lng` - Get floats near location

### Profiles
- `GET /api/profiles/:floatId` - Get profiles for a float
- `GET /api/profiles/:floatId/depth/:depth` - Get profiles at specific depth

### Query
- `POST /api/query` - Execute natural language query via AI

## 🛠️ Scripts

- `npm run dev` - Start development server with nodemon
- `npm run start` - Start production server
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## 🔐 Environment Variables

Required environment variables (see `env.example`):

- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `CLERK_SECRET_KEY` - Clerk authentication secret
- `GEMINI_API_KEY` - Google Gemini API key
- `JWT_SECRET` - JWT signing secret
- `CORS_ORIGIN` - Allowed CORS origin

## 📝 Sample Data

The seed script includes sample ARGO float data from the Arabian Sea and Equatorial Indian Ocean regions, including:

- 5 sample floats with realistic coordinates
- Multiple depth profiles for each float
- Temperature, salinity, and BGC parameters
- Proper timestamps and metadata

## 🔒 Security

- SQL injection protection for custom queries
- Only SELECT queries allowed for AI-generated SQL
- CORS configuration for frontend access
- Helmet.js for security headers
- Input validation with Joi

## 📈 Performance

- Connection pooling for database
- Indexed columns for fast queries
- Query optimization for location-based searches
- Efficient pagination support
