import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads folder exists and serve it statically
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// Serve APK file for download
app.get(['/download-apk', '/download/apk', '/api/download/apk', '/tvk_marappalam_mobile.apk'], (req, res) => {
  const localApk = path.join(__dirname, 'tvk_marappalam_mobile.apk');
  const uploadsApk = path.join(__dirname, 'uploads', 'tvk_marappalam_mobile.apk');
  const rootApk = path.join(__dirname, '..', 'tvk_marappalam_mobile.apk');
  
  const targetApk = [localApk, uploadsApk, rootApk].find(p => fs.existsSync(p));

  if (targetApk) {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="TVK_Marappalam_Mobile.apk"');
    return res.sendFile(targetApk);
  } else {
    return res.status(404).json({ error: 'APK file not found on server' });
  }
});

// Health check endpoint
app.get(['/', '/health'], (req, res) => {
  res.json({ status: 'ok', app: 'TVK Marappalam API', time: new Date().toISOString() });
});

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const mimeType = allowedTypes.test(file.mimetype);
    const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (mimeType && extName) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpg, jpeg, png, webp) are allowed!'));
  }
});

// Middleware for Admin Authentication
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }
  const token = authHeader.split(' ')[1];
  if (token === 'tvk-admin-session-token-2026') {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden: Invalid token' });
  }
};

// --- PUBLIC ROUTES ---

// 1. Get News
app.get('/api/news', async (req, res) => {
  try {
    const news = await db.getNews();
    res.json(news);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// 2. Get Events
app.get('/api/events', async (req, res) => {
  try {
    const events = await db.getEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// 2b. Get Leadership
app.get('/api/leaders', async (req, res) => {
  try {
    const leaders = await db.getLeaders();
    res.json(leaders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leadership' });
  }
});

// 3. Track Complaint Status
app.get('/api/complaints/:id', async (req, res) => {
  try {
    const complaint = await db.getComplaintById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found. Please check the Complaint ID.' });
    }
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaint' });
  }
});

// 4. File a Complaint
app.post('/api/complaints', upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, citizenName, citizenPhone, citizenAddress } = req.body;
    
    if (!title || !description || !category || !citizenName || !citizenPhone || !citizenAddress) {
      return res.status(400).json({ error: 'All fields except image are required.' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (req.body.imageUrl || '');

    const newComplaint = await db.createComplaint({
      title,
      description,
      category,
      citizenName,
      citizenPhone,
      citizenAddress,
      imageUrl
    });

    res.status(201).json({
      message: 'Complaint registered successfully',
      complaint: newComplaint
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(500).json({ error: error.message || 'Failed to submit complaint' });
  }
});

// 5. Admin Login
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  const admin = await db.authenticateAdmin(username, password);
  if (admin) {
    // Generate a static mock token for dev convenience
    res.json({
      message: 'Login successful',
      token: 'tvk-admin-session-token-2026',
      user: admin
    });
  } else {
    res.status(401).json({ error: 'Invalid username or password' });
  }
});

// 5b. Admin Register
app.post('/api/admin/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    const existing = await db.getAdmins();
    if (existing.some(admin => admin.username === username)) {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    const newAdmin = await db.createAdmin(username, password);
    res.status(201).json({
      message: 'Registration successful',
      token: 'tvk-admin-session-token-2026',
      user: { username: newAdmin.username }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register admin' });
  }
});

// 5c. Citizen Register
app.post('/api/users/register', async (req, res) => {
  try {
    const { name, phone, email, address, username, password } = req.body;
    if (!name || !phone || !email || !address || !username || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const existingAdmins = await db.getAdmins();
    const existingUsers = await db.getUsers();
    if (existingAdmins.some(a => a.username === username) || existingUsers.some(u => u.username === username)) {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    const newUser = await db.createUser({ name, phone, email, address, username, password });
    res.status(201).json({
      message: 'Citizen registration successful',
      token: 'tvk-citizen-session-token-2026',
      user: {
        id: newUser._id,
        name: newUser.name,
        phone: newUser.phone,
        email: newUser.email,
        address: newUser.address,
        username: newUser.username
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register citizen user' });
  }
});

// 5d. Citizen Login
app.post('/api/users/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    const user = await db.authenticateUser(username, password);
    if (user) {
      res.json({
        message: 'Login successful',
        token: 'tvk-citizen-session-token-2026',
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          address: user.address,
          username: user.username
        }
      });
    } else {
      res.status(401).json({ error: 'Invalid username or password' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to login citizen' });
  }
});


// --- ADMIN SECURE ROUTES ---

// 6. Get All Complaints
app.get('/api/admin/complaints', authenticateAdmin, async (req, res) => {
  try {
    const complaints = await db.getComplaints();
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// 7. Update Complaint Status & Remarks
app.put('/api/admin/complaints/:id', authenticateAdmin, async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    const updated = await db.updateComplaint(req.params.id, { status, remarks });
    if (!updated) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json({
      message: 'Complaint updated successfully',
      complaint: updated
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update complaint' });
  }
});

// 7b. Delete Complaint
app.delete('/api/admin/complaints/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.deleteComplaint(req.params.id);
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete complaint' });
  }
});

// 7b. Delete All Complaints (Bulk Delete)
app.delete('/api/admin/complaints', authenticateAdmin, async (req, res) => {
  try {
    await db.deleteAllComplaints();
    res.json({ message: 'All complaints deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete all complaints' });
  }
});

// 8. Create News Item
app.post('/api/admin/news', authenticateAdmin, async (req, res) => {
  try {
    const { titleEn, titleTa, contentEn, contentTa, imageUrl } = req.body;
    if (!titleEn || !titleTa || !contentEn || !contentTa) {
      return res.status(400).json({ error: 'English and Tamil titles and contents are required.' });
    }
    const newNews = await db.createNews({ titleEn, titleTa, contentEn, contentTa, imageUrl: imageUrl || '' });
    res.status(201).json(newNews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create news' });
  }
});

// 8b. Update News Item
app.put('/api/admin/news/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await db.updateNews(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update news' });
  }
});

// 9. Delete News Item
app.delete('/api/admin/news/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.deleteNews(req.params.id);
    res.json({ message: 'News deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete news' });
  }
});

// 10. Create Event
app.post('/api/admin/events', authenticateAdmin, async (req, res) => {
  try {
    const { titleEn, titleTa, date, time, locationEn, locationTa, descriptionEn, descriptionTa } = req.body;
    if (!titleEn || !titleTa || !date || !time || !locationEn || !locationTa || !descriptionEn || !descriptionTa) {
      return res.status(400).json({ error: 'All event details are required.' });
    }
    const newEvent = await db.createEvent({
      titleEn,
      titleTa,
      date,
      time,
      locationEn,
      locationTa,
      descriptionEn,
      descriptionTa
    });
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// 10b. Update Event
app.put('/api/admin/events/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await db.updateEvent(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// 11. Delete Event
app.delete('/api/admin/events/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.deleteEvent(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// 11b. Leadership Management Routes
app.get('/api/admin/leaders', authenticateAdmin, async (req, res) => {
  try {
    const leaders = await db.getLeaders();
    res.json(leaders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaders' });
  }
});

app.post('/api/admin/leaders', authenticateAdmin, async (req, res) => {
  try {
    const { nameEn, nameTa, roleEn, roleTa, ward, phone, imageUrl } = req.body;
    if (!nameEn || !nameTa || !roleEn || !roleTa) {
      return res.status(400).json({ error: 'Leader name and role (English & Tamil) are required.' });
    }
    const newLeader = await db.createLeader({ nameEn, nameTa, roleEn, roleTa, ward, phone, imageUrl });
    res.status(201).json(newLeader);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create leader profile' });
  }
});

app.put('/api/admin/leaders/:id', authenticateAdmin, async (req, res) => {
  try {
    const updated = await db.updateLeader(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update leader profile' });
  }
});

app.delete('/api/admin/leaders/:id', authenticateAdmin, async (req, res) => {
  try {
    await db.deleteLeader(req.params.id);
    res.json({ message: 'Leader profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete leader profile' });
  }
});

// 12. Get Stats Dashboard
app.get('/api/admin/stats', authenticateAdmin, async (req, res) => {
  try {
    const complaints = await db.getComplaints();
    const stats = {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'pending').length,
      inProgress: complaints.filter(c => c.status === 'in_progress').length,
      resolved: complaints.filter(c => c.status === 'resolved').length,
      byCategory: complaints.reduce((acc, c) => {
        acc[c.category] = (acc[c.category] || 0) + 1;
        return acc;
      }, {})
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// 13. Get All Admin Users (Profile Management)
app.get('/api/admin/users', authenticateAdmin, async (req, res) => {
  try {
    const admins = await db.getAdmins();
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin users' });
  }
});

// 14. Create Admin User
app.post('/api/admin/users', authenticateAdmin, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }
    const existing = await db.getAdmins();
    if (existing.some(admin => admin.username === username)) {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    const newAdmin = await db.createAdmin(username, password);
    res.status(201).json({ message: 'Admin user created successfully', user: { id: newAdmin._id, username: newAdmin.username } });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// 15. Delete Admin User
app.delete('/api/admin/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const deleted = await db.deleteAdmin(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Admin user not found' });
    }
    res.json({ message: 'Admin user deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete admin user' });
  }
});

// 16. Get All Citizen Users
app.get('/api/admin/users/citizens', authenticateAdmin, async (req, res) => {
  try {
    const users = await db.getUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch citizen users' });
  }
});

// 17. Delete Citizen User
app.delete('/api/admin/users/citizens/:id', authenticateAdmin, async (req, res) => {
  try {
    const deleted = await db.deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Citizen user not found' });
    }
    res.json({ message: 'Citizen user deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete citizen user' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
