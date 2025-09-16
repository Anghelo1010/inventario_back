require('dotenv').config();

// All database credentials and settings are now pulled from the .env file.
const config = {
  // Local development configuration
  local: {
    user: process.env.DB_USER_LOCAL,
    password: process.env.DB_PASSWORD_LOCAL,
    database: process.env.DB_NAME_LOCAL,
    host: process.env.DB_HOST_LOCAL,
    port: process.env.DB_PORT_LOCAL,
  },
  // Online/Production configuration for Supabase
  online: {
    connectionString: `postgresql://${process.env.DB_USER_ONLINE}:${process.env.DB_PASSWORD_ONLINE}@db.zahfklsctldrilixurpb.supabase.co:5432/postgres`
  }
};

// Select the configuration based on the NODE_ENV environment variable
const currentConfig = process.env.NODE_ENV === 'production'
  ? config.online
  : config.local;

module.exports = currentConfig;