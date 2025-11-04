// --- 1. SETUP & IMPORTS ---
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const multer = require('multer');
const path = require('path');
const dotenv = require('dotenv');

// --- 2. INITIALIZATION ---
dotenv.config();

const serviceAccount = require('./config/serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();
console.log('✅ Firebase Connected Successfully!');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- 3. MIDDLEWARE ---
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const decodedToken = await auth.verifyIdToken(token);
    req.user = await auth.getUser(decodedToken.uid);
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const adminCheck = (req, res, next) => {
  if (req.user.customClaims && req.user.customClaims.isAdmin === true) {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
};

// --- Multer File Upload Configuration ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, `file-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

// --- 4. API ROUTES & LOGIC ---

/* 🏠 Homepage Data */
app.get('/api/homepage-data', async (req, res) => {
  try {
    const postsSnapshot = await db
      .collection('posts')
      .orderBy('createdAt', 'desc')
      .limit(4)
      .get();
    const latestNews = postsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const matrimonySnapshot = await db
      .collection('matrimonyProfiles')
      .limit(6)
      .get();
    const matrimonyHighlights = matrimonySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const eventsSnapshot = await db
      .collection('events')
      .orderBy('date', 'desc')
      .limit(5)
      .get();
    const upcomingEvents = eventsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).json({ latestNews, matrimonyHighlights, upcomingEvents });
  } catch (error) {
    console.error('Error fetching homepage data:', error);
    res.status(500).json({ message: 'Error fetching homepage data' });
  }
});

/* 📰 POSTS CRUD */
app.get('/api/posts', async (req, res) => {
  try {
    const snapshot = await db
      .collection('posts')
      .orderBy('createdAt', 'desc')
      .get();
    res
      .status(200)
      .json(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching posts' });
  }
});

app.get('/api/posts/:postId', async (req, res) => {
  try {
    const doc = await db.collection('posts').doc(req.params.postId).get();
    if (!doc.exists) return res.status(404).json({ message: 'Post not found' });
    res.status(200).json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching post' });
  }
});

app.post('/api/posts', protect, adminCheck, async (req, res) => {
  try {
    const newPost = {
      ...req.body,
      authorName: req.user.displayName || 'Admin',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    const docRef = await db.collection('posts').add(newPost);
    res.status(201).json({ id: docRef.id, ...newPost });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Error creating post' });
  }
});

app.put('/api/posts/:postId', protect, adminCheck, async (req, res) => {
  try {
    await db.collection('posts').doc(req.params.postId).update(req.body);
    res.status(200).json({ message: 'Post updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating post' });
  }
});

app.delete('/api/posts/:postId', protect, adminCheck, async (req, res) => {
  try {
    await db.collection('posts').doc(req.params.postId).delete();
    res.status(200).json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting post' });
  }
});

/* 💞 MATRIMONY ROUTES */

// ✅ Get all matrimony profiles
app.get('/api/matrimony/profiles', protect, async (req, res) => {
  try {
    const snapshot = await db.collection('matrimonyProfiles').get();
    const profiles = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.status(200).json(profiles);
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({ message: 'Error fetching profiles' });
  }
});

// ✅ Get single profile by ID
app.get('/api/matrimony/profiles/:id', protect, async (req, res) => {
  try {
    const docRef = db.collection('matrimonyProfiles').doc(req.params.id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    const profileData = { id: docSnap.id, ...docSnap.data() };
    res.status(200).json(profileData);
  } catch (error) {
    console.error('Error fetching single profile:', error);
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

// ✅ Create or Update Matrimony Profile
app.post('/api/matrimony/profile', protect, async (req, res) => {
  try {
    const profileData = {
      ...req.body,
      userId: req.user.uid,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    await db
      .collection('matrimonyProfiles')
      .doc(req.user.uid)
      .set(profileData, { merge: true });
    res.status(201).json({ message: 'Profile saved successfully' });
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ message: 'Error saving profile' });
  }
});
// ✅ Delete Matrimony Profile
app.delete('/api/matrimony/profile', protect, async (req, res) => {
  try {
    await db.collection('matrimonyProfiles').doc(req.user.uid).delete();
    res.status(200).json({ message: 'Profile deleted successfully' });
  } catch (error) {
    console.error('Error deleting profile:', error);
    res.status(500).json({ message: 'Error deleting profile' });
  }
});

/* 🖼️ IMAGE UPLOADS */

// ✅ Single image upload (for cover/profile images)
app.post('/api/upload', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image uploaded' });
  }
  const filePath = `/uploads/${req.file.filename}`;
  res.status(200).json({ filePath });
});

// ✅ Multiple image upload (for gallery/news)
app.post('/api/upload-multiple', protect, upload.array('images', 10), (req, res) => {
  if (req.files && req.files.length > 0) {
    const filePaths = req.files.map(file => `/uploads/${file.filename}`);
    res.status(200).json({ filePaths });
  } else {
    res.status(400).json({ message: 'Image files required' });
  }
});

// --- 5. START SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
