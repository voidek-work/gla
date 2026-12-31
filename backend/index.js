
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const dotenv = require('dotenv');

// Load environment variables (priority: explicit process.env > backend/.env.deploy > backend/.env)
const envDeployPath = path.join(__dirname, '.env.deploy');
if (fs.existsSync(envDeployPath)) {
  dotenv.config({ path: envDeployPath });
}
dotenv.config({ path: path.join(__dirname, '.env') });

// Import dependencies
const express = require('express');
const { Pool } = require('pg');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const multer = require('multer');

const { createStorage } = require('./services/storage');
const appSettings = require('./services/settings');
const { createBookingRouter } = require('./routes/booking');
const { createChatRouter } = require('./routes/chat');
const { createWebhooksRouter } = require('./routes/webhooks');
const { createAdminApiRouter } = require('./routes/adminApi');
const { createPortalProxyMiddleware } = require('./routes/portalProxy');

// --- App & Middleware Setup ---
const app = express();
const port = process.env.PORT || 3000;

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

fs.mkdirSync(path.join(__dirname, 'public', 'uploads', 'chat'), { recursive: true });

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

// CORS for local Astro dev server and configured origins
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowed = (appSettings.getString('ALLOWED_ORIGINS') || 'http://localhost:4321,https://sto-batumi.ge')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (origin && (allowed.includes(origin) || process.env.NODE_ENV !== 'production')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-CRM-Signature');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

app.use(createPortalProxyMiddleware());

app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('[security] SESSION_SECRET is not set; using ephemeral random secret for this process.');
}
const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000,
    },
  })
);

app.set('trust proxy', 1);

// --- Multer Setup for Promotion File Uploads ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

const ALLOWED_PROMO_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const fileFilter = (req, file, cb) => {
  if (ALLOWED_PROMO_MIMES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PNG, JPEG, and WebP files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// --- Database Connection ---
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  connectionTimeoutMillis: 2000,
});

const appStorage = createStorage(pool);

// --- Authentication Middleware ---
const checkAuth = (req, res, next) => {
  if (req.session.isAuthenticated) {
    return next();
  }
  res.redirect('/login');
};

const checkAuthApi = (req, res, next) => {
  if (req.session.isAuthenticated) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
};

// --- PUBLIC API ROUTES ---

const MOCK_PROMOTIONS = [
  {
    id: 1,
    title_ru: 'Скидка 10% на обслуживание системы охлаждения',
    description_ru: 'Термостаты, помпы, радиаторы и антифриз. Запишитесь онлайн!',
    title_en: '10% Off Cooling System Service',
    description_en: 'Thermostats, water pumps, radiators, and coolant.',
    title_ka: '10% ფასდაკლება გაგრილების სისტემაზე',
    description_ka: 'თერმოსტატები, პომპები, რადიატორები და ანტიფრიზი.',
    image_src: '/img/icons/radiator.svg',
    is_active: true,
  },
];

// Get all active promotions
app.get('/api/promotions', async (req, res) => {
  const allowMemory = appSettings.getBoolean('CRM_MOCK') || process.env.ALLOW_MEMORY_STORAGE === 'true';
  if (allowMemory && process.env.USE_PG_IN_MOCK !== 'true') {
    return res.json(MOCK_PROMOTIONS);
  }
  try {
    const { rows } = await pool.query('SELECT * FROM promotions WHERE is_active = true ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    if (allowMemory) {
      return res.json(MOCK_PROMOTIONS);
    }
    console.error('Error fetching promotions:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Booking, Hybrid WhatsApp Chat, and CRM Webhooks
app.use('/api/booking', createBookingRouter(appStorage));
app.use('/api/chat', createChatRouter(appStorage));
app.use('/api/webhooks/crm', createWebhooksRouter(appStorage));
app.use('/admin/api', checkAuthApi, createAdminApiRouter(appStorage));

// --- ADMIN PANEL ROUTES ---

// Login page
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map();

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// Handle login
app.post('/login', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (record && now - record.firstAt < LOGIN_WINDOW_MS && record.count >= LOGIN_MAX_ATTEMPTS) {
    return res.status(429).render('login', { error: 'Too many login attempts. Please try again later.' });
  }

  const { username, password } = req.body || {};
  const validUser = safeEqual(username, process.env.ADMIN_USERNAME);
  const validPass = safeEqual(password, process.env.ADMIN_PASSWORD);

  if (validUser && validPass) {
    loginAttempts.delete(ip);
    req.session.isAuthenticated = true;
    res.redirect('/admin');
  } else {
    if (!record || now - record.firstAt >= LOGIN_WINDOW_MS) {
      loginAttempts.set(ip, { count: 1, firstAt: now });
    } else {
      record.count += 1;
    }
    res.status(401).render('login', { error: 'Invalid username or password' });
  }
});

// Handle logout
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.redirect('/admin');
    }
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

// Admin dashboard - promotions, bookings, chats, and settings
app.get('/admin', checkAuth, async (req, res) => {
  const allowMemory = appSettings.getBoolean('CRM_MOCK') || process.env.ALLOW_MEMORY_STORAGE === 'true';
  if (allowMemory && process.env.USE_PG_IN_MOCK !== 'true') {
    return res.render('admin', { promotions: MOCK_PROMOTIONS });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM promotions ORDER BY id DESC');
    res.render('admin', { promotions: rows });
  } catch (err) {
    if (allowMemory) {
      return res.render('admin', { promotions: MOCK_PROMOTIONS });
    }
    console.error(err);
    res.status(500).send('Error fetching promotions');
  }
});

// Add new promotion
app.post('/admin/add', checkAuth, upload.single('image'), async (req, res) => {
  const { title_ru, description_ru, title_en, description_en, title_ka, description_ka } = req.body;
  let image_src = req.body.image_src_url;

  if (req.file) {
    image_src = '/uploads/' + req.file.filename;
  }

  try {
    await pool.query(
      'INSERT INTO promotions (title_ru, description_ru, title_en, description_en, title_ka, description_ka, image_src) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [title_ru, description_ru, title_en, description_en, title_ka, description_ka, image_src]
    );
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error adding promotion');
  }
});

// Show edit form
app.get('/admin/edit/:id', checkAuth, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM promotions WHERE id = $1', [req.params.id]);
    if (rows.length > 0) {
      res.render('edit', { promotion: rows[0] });
    } else {
      res.status(404).send('Promotion not found');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching promotion');
  }
});

// Update promotion
app.post('/admin/update/:id', checkAuth, upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { title_ru, description_ru, title_en, description_en, title_ka, description_ka, is_active } = req.body;
  let image_src = req.body.image_src_url_existing;

  if (req.file) {
    image_src = '/uploads/' + req.file.filename;
  } else if (req.body.image_src_url_new) {
    image_src = req.body.image_src_url_new;
  }

  const isActiveBool = is_active === 'on';
  try {
    await pool.query(
      'UPDATE promotions SET title_ru = $1, description_ru = $2, title_en = $3, description_en = $4, title_ka = $5, description_ka = $6, image_src = $7, is_active = $8 WHERE id = $9',
      [title_ru, description_ru, title_en, description_en, title_ka, description_ka, image_src, isActiveBool, id]
    );
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating promotion');
  }
});

// Delete promotion
app.post('/admin/delete/:id', checkAuth, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM promotions WHERE id = $1', [req.params.id]);
    console.log('Rows affected by DELETE:', result.rowCount);
    res.redirect('/admin');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting promotion');
  }
});

// --- Server Start ---
async function start() {
  try {
    await appSettings.init(pool);
  } catch (err) {
    console.error('[settings] Initialization failed:', err);
    process.exit(1);
  }

  app.listen(port, () => {
    const snap = appSettings.getSnapshot();
    console.log(
      'Server running on http://localhost:' +
        port +
        ' (CRM_MOCK=' +
        appSettings.getBoolean('CRM_MOCK') +
        ', settings=' +
        snap.storageMode +
        ')'
    );
    console.log('Admin panel: http://localhost:' + port + '/admin');
    console.log('Public API: http://localhost:' + port + '/api/promotions');
  });
}

start();
