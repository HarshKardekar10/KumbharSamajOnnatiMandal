// ============================================================
// KUMBHAR SAMAJ — PRODUCTION SERVER
// ============================================================

const express      = require('express');
const cors         = require('cors');
const admin        = require('firebase-admin');
const multer       = require('multer');
const path         = require('path');
const dotenv       = require('dotenv');
const fs           = require('fs');

dotenv.config();

// ── Firebase Initialization ──────────────────────────────────
let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  // Production: loaded from environment variable
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (e) {
    console.error('❌ Failed to parse FIREBASE_SERVICE_ACCOUNT:', e.message);
    process.exit(1);
  }
} else {
  // Local development: loaded from file
  serviceAccount = require('./config/serviceAccountKey.json');
}

const firebaseConfig = { credential: admin.credential.cert(serviceAccount) };
if (process.env.FIREBASE_STORAGE_BUCKET) {
  firebaseConfig.storageBucket = process.env.FIREBASE_STORAGE_BUCKET;
}

admin.initializeApp(firebaseConfig);

const db   = admin.firestore();
const auth = admin.auth();
console.log('✅ Firebase Connected');

let bucket = null;
try {
  if (process.env.FIREBASE_STORAGE_BUCKET) {
    bucket = admin.storage().bucket();
    console.log('✅ Firebase Storage Connected');
  }
} catch (err) {
  console.warn('⚠️  Firebase Storage unavailable:', err.message);
}

// ── Express Setup ─────────────────────────────────────────────
const app = express();

// ── CORS ─────────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : [
      'http://localhost:3000',
      'https://kumbharsamajonnatimandal.com',
      'https://www.kumbharsamajonnatimandal.com',
    ];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    console.warn('⚠️  CORS blocked origin:', origin);
    return callback(new Error('CORS: Origin not allowed'));
  },
  methods:        ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials:    true,
}));

app.options('*', cors());

// ── Body Parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ── Static Uploads ───────────────────────────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// ── File Upload Config ────────────────────────────────────────
const upload = multer({ storage: multer.memoryStorage() });

// ── Firebase Storage Upload Helper ───────────────────────────
const uploadFileToStorage = async (file, folder = 'uploads') => {
  if (bucket) {
    const timestamp = Date.now();
    const ext       = path.extname(file.originalname) || '.jpg';
    const safeName  = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    const filename  = `${folder}/${timestamp}-${safeName}`;
    const blob      = bucket.file(filename);
    const stream    = blob.createWriteStream({
      metadata:  { contentType: file.mimetype },
      resumable: false,
    });

    return new Promise((resolve, reject) => {
      stream.on('error', reject);
      stream.on('finish', async () => {
        try {
          await blob.makePublic();
          resolve(`https://storage.googleapis.com/${bucket.name}/${filename}`);
        } catch (err) {
          reject(err);
        }
      });
      stream.end(file.buffer);
    });
  }

  // Fallback: local disk
  const timestamp = Date.now();
  const ext       = path.extname(file.originalname) || '.jpg';
  const filename  = `file-${timestamp}${ext}`;
  const filepath  = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, file.buffer);
  return `/uploads/${filename}`;
};

// ── Auth Middlewares ─────────────────────────────────────────
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = await auth.verifyIdToken(token);
    req.user      = await auth.getUser(decoded.uid);
    next();
  } catch (err) {
    console.error('❌ Token verification failed:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const adminCheck = (req, res, next) => {
  if (req.user?.customClaims?.isAdmin === true) return next();
  return res.status(403).json({ message: 'Admin access required' });
};

// ============================================================
// ROUTES
// ============================================================

// ── Health Check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status:    'ok',
    env:       process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    version:   '1.0.0',
  });
});

// ── Homepage Data ─────────────────────────────────────────────
app.get('/api/homepage-data', async (req, res) => {
  try {
    let latestNews = [];
    try {
      const postsSnap = await db.collection('posts').orderBy('createdAt', 'desc').limit(4).get();
      latestNews = postsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (err) {
      const postsSnap = await db.collection('posts').limit(4).get();
      latestNews = postsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    }

    const matrimonySnap       = await db.collection('matrimonyProfiles').limit(6).get();
    const matrimonyHighlights = matrimonySnap.docs.map(d => ({ id: d.id, ...d.data() }));

    let upcomingEvents = [];
    try {
      const eventsSnap = await db.collection('events').orderBy('date', 'desc').limit(5).get();
      upcomingEvents   = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (err) { /* no events collection yet */ }

    res.status(200).json({ latestNews, matrimonyHighlights, upcomingEvents });
  } catch (err) {
    console.error('Homepage data error:', err);
    res.status(500).json({ message: 'Error fetching homepage data' });
  }
});

// ── Posts CRUD ────────────────────────────────────────────────
app.get('/api/posts', async (req, res) => {
  try {
    let posts = [];
    try {
      const snap = await db.collection('posts').orderBy('createdAt', 'desc').get();
      posts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch {
      const snap = await db.collection('posts').get();
      posts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    res.status(200).json(posts);
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ message: 'Error fetching posts' });
  }
});

app.get('/api/posts/:id', async (req, res) => {
  try {
    const doc = await db.collection('posts').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ message: 'Post not found' });
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching post' });
  }
});

app.post('/api/posts', protect, adminCheck, async (req, res) => {
  try {
    const { title, content, category, isFeatured, images } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const newPost = {
      title,
      content,
      category:   category || 'News',
      isFeatured: isFeatured === true || isFeatured === 'true',
      images:     Array.isArray(images) ? images : [],
      authorName: req.user.displayName || req.user.email || 'Admin',
      createdAt:  admin.firestore.FieldValue.serverTimestamp(),
    };
    const docRef = await db.collection('posts').add(newPost);
    res.status(201).json({ id: docRef.id, message: 'Post created successfully' });
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ message: 'Error creating post' });
  }
});

app.put('/api/posts/:id', protect, adminCheck, async (req, res) => {
  try {
    const { title, content, category, isFeatured, images } = req.body;
    const updates = {
      ...(title   !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(category && { category }),
      isFeatured: isFeatured === true || isFeatured === 'true',
      ...(Array.isArray(images) && { images }),
      updatedAt:  admin.firestore.FieldValue.serverTimestamp(),
    };
    await db.collection('posts').doc(req.params.id).update(updates);
    res.status(200).json({ message: 'Post updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating post' });
  }
});

app.delete('/api/posts/:id', protect, adminCheck, async (req, res) => {
  try {
    await db.collection('posts').doc(req.params.id).delete();
    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting post' });
  }
});

// ── Matrimony Routes ─────────────────────────────────────────
app.get('/api/matrimony/profiles', async (req, res) => {
  try {
    const snap     = await db.collection('matrimonyProfiles').get();
    const profiles = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.status(200).json(profiles);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profiles' });
  }
});

app.get('/api/matrimony/profiles/:id', async (req, res) => {
  try {
    const doc = await db.collection('matrimonyProfiles').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ message: 'Profile not found' });
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

app.get('/api/matrimony/profile', protect, async (req, res) => {
  try {
    const doc = await db.collection('matrimonyProfiles').doc(req.user.uid).get();
    if (!doc.exists) return res.status(404).json({ message: 'No profile found' });
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

app.post('/api/matrimony/profile', protect, async (req, res) => {
  try {
    const profileData = {
      ...req.body,
      userId:    req.user.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await db.collection('matrimonyProfiles').doc(req.user.uid).set(profileData);
    res.status(201).json({ message: 'Profile created successfully', id: req.user.uid });
  } catch (err) {
    res.status(500).json({ message: 'Error creating profile' });
  }
});

app.put('/api/matrimony/profile', protect, async (req, res) => {
  try {
    const profileData = {
      ...req.body,
      userId:    req.user.uid,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await db.collection('matrimonyProfiles').doc(req.user.uid).set(profileData, { merge: true });
    res.status(200).json({ message: 'Profile updated successfully', id: req.user.uid });
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile' });
  }
});

app.delete('/api/matrimony/profile', protect, async (req, res) => {
  try {
    await db.collection('matrimonyProfiles').doc(req.user.uid).delete();
    res.status(200).json({ message: 'Profile deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting profile' });
  }
});

// ── Admin Routes ─────────────────────────────────────────────
app.get('/api/admin/stats', protect, adminCheck, async (req, res) => {
  try {
    const [postsSnap, profilesSnap, usersResult] = await Promise.all([
      db.collection('posts').get(),
      db.collection('matrimonyProfiles').get(),
      auth.listUsers(1000),
    ]);
    res.json({
      totalPosts:    postsSnap.size,
      totalProfiles: profilesSnap.size,
      totalUsers:    usersResult.users.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

app.get('/api/admin/users', protect, adminCheck, async (req, res) => {
  try {
    const result = await auth.listUsers(100);
    const users  = result.users.map(u => ({
      uid:         u.uid,
      email:       u.email,
      displayName: u.displayName || '',
      isAdmin:     u.customClaims?.isAdmin === true,
      createdAt:   u.metadata.creationTime,
      lastLogin:   u.metadata.lastSignInTime,
      disabled:    u.disabled,
    }));
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error listing users' });
  }
});

app.post('/api/admin/set-admin', protect, adminCheck, async (req, res) => {
  try {
    const { uid, isAdmin } = req.body;
    if (!uid) return res.status(400).json({ message: 'UID required' });
    await auth.setCustomUserClaims(uid, { isAdmin: isAdmin === true });
    res.json({ message: `Admin ${isAdmin ? 'granted' : 'revoked'} for ${uid}` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update admin status' });
  }
});

app.delete('/api/admin/users/:uid', protect, adminCheck, async (req, res) => {
  try {
    await auth.deleteUser(req.params.uid);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

app.delete('/api/admin/profiles/:uid', protect, adminCheck, async (req, res) => {
  try {
    await db.collection('matrimonyProfiles').doc(req.params.uid).delete();
    res.json({ message: 'Profile deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete profile' });
  }
});

// TEMPORARY BOOTSTRAP — delete after first use
app.post('/api/admin/bootstrap', async (req, res) => {
  const { uid, secret } = req.body;
  if (secret !== 'kumbhar2024setup') {
    return res.status(403).json({ message: 'Invalid secret' });
  }
  try {
    await auth.setCustomUserClaims(uid, { isAdmin: true });
    res.json({ message: '✅ Admin granted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Upload Routes ─────────────────────────────────────────────
app.post('/api/upload', protect, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  try {
    const url = await uploadFileToStorage(req.file, 'uploads');
    res.status(200).json({ filePath: url });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed' });
  }
});

app.post('/api/upload-multiple', protect, upload.array('images', 10), async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' });
  try {
    const urls = await Promise.all(req.files.map(f => uploadFileToStorage(f, 'uploads')));
    res.status(200).json({ filePaths: urls });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed' });
  }
});

// ── 404 Handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found` });
});

// ── Error Handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

// ── Start Server ──────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});