// --- ARCHIVO: app.js ---
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();

const { initializeScopes } = require('./services/scopeService');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const hardwareRoutes = require('./routes/hardware');
const departmentRoutes = require('./routes/departments');
const scopeRoutes = require('./routes/scopes');

const app = express();

app.set('trust proxy', 1); 

const PORT = process.env.PORT || 3000;
const allowedOrigins = [
  process.env.FRONTEND_URL_DEV,
  process.env.FRONTEND_URL_PROD
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('This origin is not allowed by CORS'));
    }
  },
  credentials: true,
};
app.use(cors(corsOptions));

app.use(morgan('dev'));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.COOKIE_SECURE === 'true', 
      httpOnly: true,
      maxAge: 3 * 60 * 1000,
      sameSite: process.env.COOKIE_SECURE === 'true' ? 'none' : 'lax', 
    },
  })
);

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/hardware', hardwareRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/scopes', scopeRoutes);

app.get('/', (req, res) => {
  res.status(200).send('Inventory API is running!');
});

async function startServer() {
  try {
    await initializeScopes();
    app.listen(PORT, () => {
      console.log(`Server is listening on port ${PORT} ✅`);
    });
  } catch (error) {
    console.error('Fatal: Failed to start server:', error);
    process.exit(1);
  }
}

startServer();