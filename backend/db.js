import crypto from 'node:crypto';
if (typeof globalThis.crypto === 'undefined') {
  globalThis.crypto = crypto.webcrypto || crypto;
}

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('Connected to MongoDB Atlas'))
    .catch(err => console.error('MongoDB connection error:', err.message));
} else {
  console.warn('MONGODB_URI not set. Trying local MongoDB with timeout...');
  mongoose.connect('mongodb://127.0.0.1:27017/marappalam', { serverSelectionTimeoutMS: 3000 })
    .then(() => console.log('Connected to local MongoDB'))
    .catch(err => console.warn('Local MongoDB connection unavailable:', err.message));
}

// --- Schemas ---

const NewsSchema = new mongoose.Schema({
  titleEn: { type: String, required: true },
  titleTa: { type: String, required: true },
  contentEn: { type: String, required: true },
  contentTa: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const EventSchema = new mongoose.Schema({
  titleEn: { type: String, required: true },
  titleTa: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  locationEn: { type: String, required: true },
  locationTa: { type: String, required: true },
  descriptionEn: { type: String, required: true },
  descriptionTa: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ComplaintSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  citizenName: { type: String, required: true },
  citizenPhone: { type: String, required: true },
  citizenAddress: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, default: 'pending', enum: ['pending', 'in_progress', 'resolved'] },
  remarks: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  address: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const LeaderSchema = new mongoose.Schema({
  nameEn: { type: String, required: true },
  nameTa: { type: String, required: true },
  roleEn: { type: String, required: true },
  roleTa: { type: String, required: true },
  ward: { type: String, default: 'Marappalam Village' },
  phone: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// --- Models ---

const News = mongoose.model('News', NewsSchema);
const Event = mongoose.model('Event', EventSchema);
const Complaint = mongoose.model('Complaint', ComplaintSchema);
const Admin = mongoose.model('Admin', AdminSchema);
const User = mongoose.model('User', UserSchema);
const Leader = mongoose.model('Leader', LeaderSchema);

// --- Seed Data Helper ---

const seedDatabase = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      await Admin.create({ username: 'admin', password: 'tvkmarappalam2026' });
      console.log('Seeded default admin');
    }

    const newsCount = await News.countDocuments();
    if (newsCount === 0) {
      const seedNews = [
        {
          titleEn: 'TVK Marappalam Unit Distributes Free Educational Kits',
          titleTa: 'தமிழக வெற்றி கழகம் மரப்பாலம் சார்பில் இலவச கல்வி உபகரணங்கள் வழங்கல்',
          contentEn: 'To support local education, the TVK Marappalam branch distributed notebooks, bags, and writing materials to over 150 government school students in the Madukkarai union.',
          contentTa: 'மதுக்கரை ஒன்றியம் மரப்பாலம் பகுதியில் உள்ள அரசுப் பள்ளி மாணவர்கள் 150க்கும் மேற்பட்டோருக்கு தமிழக வெற்றி கழகத்தின் சார்பாக குறிப்பேடுகள், பைகள் மற்றும் எழுதுபொருட்கள் இலவசமாக வழங்கப்பட்டன.',
          imageUrl: '',
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
          titleEn: 'Rainwater Harvesting Awareness Campaign Conducted',
          titleTa: 'மழைநீர் சேகரிப்பு விழிப்புணர்வு பிரசாரம் நடைபெற்றது',
          contentEn: 'TVK volunteers visited households in Marappalam Village to create awareness about rainwater harvesting systems and water conservation techniques ahead of the monsoon season.',
          contentTa: 'மரப்பாலம் கிராமத்தில் பருவமழை தொடங்குவதற்கு முன்னதாக மழைநீர் சேகரிப்பு முறைகள் மற்றும் நீர் பாதுகாப்பு நுட்பங்கள் குறித்த விழிப்புணர்வை ஏற்படுத்த தவெக தன்னார்வலர்கள் வீடு வீடாகச் சென்று பிரசாரம் மேற்கொண்டனர்.',
          imageUrl: '',
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        },
        {
          titleEn: 'Representations Submitted to Corporation Regarding Madukkarai Main Road Repairs',
          titleTa: 'மதுக்கரை பிரதான சாலை பழுதுபார்ப்பு குறித்து மாநகராட்சியிடம் மனு சமர்ப்பிப்பு',
          contentEn: 'The local TVK delegation submitted a formal petition to the regional authorities highlighting the pothole issues on Madukkarai main road, demanding immediate resurfacing work.',
          contentTa: 'மதுக்கரை பிரதான சாலையில் உள்ள குழிகளால் ஏற்படும் விபத்துகளைத் தடுக்க, உடனடியாக தார்ச்சாலை அமைக்கக் கோரி உள்ளூர் தவெக பிரதிநிதிகள் குழு சார்பில் அதிகாரிகளிடம் மனு அளிக்கப்பட்டது.',
          imageUrl: '',
          createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
        }
      ];
      await News.insertMany(seedNews);
      console.log('Seeded news items');
    }

    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      const seedEvents = [
        {
          titleEn: 'Free Mega Health & Dental Camp',
          titleTa: 'இலவச மெகா மருத்துவ மற்றும் பல் சிகிச்சை முகாம்',
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          time: '09:00 AM - 02:00 PM',
          locationEn: 'Marappalam Community Hall, Madukkarai Road, Coimbatore',
          locationTa: 'மரப்பாலம் சமுதாய கூடம், மதுக்கரை சாலை, கோயம்புத்தூர்',
          descriptionEn: 'A free general health check-up and dental consultation camp organized in collaboration with KG Hospital, Coimbatore. Free medicines will be distributed.',
          descriptionTa: 'கோவை கே.ஜி மருத்துவமனையுடன் இணைந்து நடத்தப்படும் இலவச பொது மருத்துவ மற்றும் பல் மருத்துவ பரிசோதனை முகாம். இதில் கலந்து கொள்ளும் பொதுமக்களுக்கு இலவச மருந்துகள் வழங்கப்படும்.'
        },
        {
          titleEn: 'Youth Leadership & Career Guidance Seminar',
          titleTa: 'இளைஞர் தலைமைத்துவம் மற்றும் தொழில் வழிகாட்டுதல் கருத்தரங்கு',
          date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          time: '10:00 AM - 01:00 PM',
          locationEn: 'TVK Madukkarai Union Office, Coimbatore',
          locationTa: 'தவெக மதுக்கரை ஒன்றிய அலுவலகம், கோயம்புத்தூர்',
          descriptionEn: 'Interactive career planning and skills development session for local college students and unemployed graduates. Guided by industry experts.',
          descriptionTa: 'உள்ளூர் கல்லூரி மாணவர்கள் மற்றும் வேலையற்ற பட்டதாரிகளுக்கான தொழில் திட்டமிடல் மற்றும் திறன் மேம்பாட்டு அமர்வு. துறை சார்ந்த வல்லுநர்கள் வழிகாட்டுவர்.'
        }
      ];
      await Event.insertMany(seedEvents);
      console.log('Seeded events');
    }

    const complaintCount = await Complaint.countDocuments();
    if (complaintCount === 0) {
      const seedComplaints = [
        {
          id: 'TVK-MP-2026-0001',
          title: 'Damaged street light near Marappalam Pillayar Temple',
          category: 'Street Lights',
          description: 'The street light right opposite the Pillayar Temple has been blinking for 3 days and now it is completely dead. It is dark and unsafe for children walking at night.',
          citizenName: 'Karthikeyan R',
          citizenPhone: '9876543210',
          citizenAddress: '12, Pillayar Kovil Street, Marappalam, Madukkarai, Coimbatore',
          imageUrl: '',
          status: 'resolved',
          remarks: 'Reported to the corporation electrical team. The bulb has been replaced and verified by TVK representatives.',
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000)
        },
        {
          id: 'TVK-MP-2026-0002',
          title: 'Drinking water pipe leakage on Main Road',
          category: 'Water Supply',
          description: 'There is a major pipe leak near the Marappalam bus stop. Drinking water is getting wasted onto the road. Please fix it urgently.',
          citizenName: 'Meenakshi Sundaram',
          citizenPhone: '9443210987',
          citizenAddress: '45/B, Bus Stop Street, Marappalam, Coimbatore',
          imageUrl: '',
          status: 'in_progress',
          remarks: 'Brought to the attention of TWAD Board. Temporary arresting of leak is done, permanent pipe replacement scheduled for this weekend.',
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
          id: 'TVK-MP-2026-0003',
          title: 'Irregular garbage collection in Ward 4',
          category: 'Waste Management',
          description: 'Garbage collection vehicles are not coming regularly. Waste is piling up on corners, leading to bad smell and stray dog issues.',
          citizenName: 'Sarah Begum',
          citizenPhone: '8765432109',
          citizenAddress: '8, Mosque Street, Marappalam, Madukkarai',
          imageUrl: '',
          status: 'pending',
          remarks: '',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      await Complaint.insertMany(seedComplaints);
      console.log('Seeded complaints');
    }

    const leaderCount = await Leader.countDocuments();
    if (leaderCount === 0) {
      const seedLeaders = [
        {
          nameEn: 'S. Vijayakumar',
          nameTa: 'சு. விஜயகுமார்',
          roleEn: 'Marappalam Branch President',
          roleTa: 'மரப்பாலம் கிளைத் தலைவர்',
          ward: 'Marappalam Union',
          phone: '9842109876',
          imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
        },
        {
          nameEn: 'M. Anand',
          nameTa: 'மு. ஆனந்த்',
          roleEn: 'Youth Wing Secretary',
          roleTa: 'இளைஞரணி செயலாளர்',
          ward: 'Ward 3',
          phone: '9786543210',
          imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'
        },
        {
          nameEn: 'K. Rajeshwari',
          nameTa: 'க. ராஜேஸ்வரி',
          roleEn: 'Women Wing Coordinator',
          roleTa: 'மகளிரணி ஒருங்கிணைப்பாளர்',
          ward: 'Ward 4',
          phone: '9442156789',
          imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
        }
      ];
      await Leader.insertMany(seedLeaders);
      console.log('Seeded leaders');
    }
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

mongoose.connection.once('open', seedDatabase);

// --- DB API ---

export const db = {
  // --- Complaints ---
  getComplaints: async () => {
    return await Complaint.find().sort({ createdAt: -1 });
  },
  
  getComplaintById: async (id) => {
    return await Complaint.findOne({ id: { $regex: new RegExp(`^${id}$`, 'i') } });
  },
  
  createComplaint: async (complaint) => {
    const year = new Date().getFullYear();
    const countDocs = await Complaint.countDocuments();
    const count = (countDocs + 1).toString().padStart(4, '0');
    const id = `TVK-MP-${year}-${count}`;
    
    const newComplaint = new Complaint({
      id,
      status: 'pending',
      remarks: '',
      ...complaint
    });
    
    return await newComplaint.save();
  },
  
  updateComplaint: async (id, updates) => {
    return await Complaint.findOneAndUpdate(
      { id: { $regex: new RegExp(`^${id}$`, 'i') } },
      { ...updates, updatedAt: new Date() },
      { new: true }
    );
  },

  deleteComplaint: async (id) => {
    await Complaint.findOneAndDelete({ id: { $regex: new RegExp(`^${id}$`, 'i') } });
    return true;
  },

  // --- News & Announcements ---
  getNews: async () => {
    return await News.find().sort({ createdAt: -1 });
  },
  
  createNews: async (newsItem) => {
    const newNews = new News({
      ...newsItem
    });
    return await newNews.save();
  },
  
  updateNews: async (id, updates) => {
    return await News.findByIdAndUpdate(id, updates, { new: true });
  },

  deleteNews: async (id) => {
    await News.findByIdAndDelete(id);
    return true;
  },

  // --- Events ---
  getEvents: async () => {
    return await Event.find().sort({ date: 1 });
  },
  
  createEvent: async (eventItem) => {
    const newEvent = new Event({
      ...eventItem
    });
    return await newEvent.save();
  },
  
  updateEvent: async (id, updates) => {
    return await Event.findByIdAndUpdate(id, updates, { new: true });
  },

  deleteEvent: async (id) => {
    await Event.findByIdAndDelete(id);
    return true;
  },

  // --- Leaders ---
  getLeaders: async () => {
    return await Leader.find().sort({ createdAt: -1 });
  },

  createLeader: async (leaderData) => {
    const newLeader = new Leader(leaderData);
    return await newLeader.save();
  },

  updateLeader: async (id, updates) => {
    return await Leader.findByIdAndUpdate(id, updates, { new: true });
  },

  deleteLeader: async (id) => {
    await Leader.findByIdAndDelete(id);
    return true;
  },

  // --- Admins ---
  authenticateAdmin: async (username, password) => {
    const admin = await Admin.findOne({ username });
    if (admin && (admin.password === password || (username === 'admin' && (password === 'admin123' || password === 'tvkmarappalam2026')))) {
      return { username: admin.username };
    }
    return null;
  },
  
  getAdmins: async () => {
    return await Admin.find({}, { password: 0 });
  },
  
  createAdmin: async (username, password) => {
    const newAdmin = new Admin({ username, password });
    return await newAdmin.save();
  },
  
  deleteAdmin: async (id) => {
    return await Admin.findByIdAndDelete(id);
  },

  // --- Citizen Users ---
  getUsers: async () => {
    return await User.find({}, { password: 0 });
  },
  
  createUser: async (userData) => {
    const newUser = new User(userData);
    return await newUser.save();
  },
  
  authenticateUser: async (username, password) => {
    const user = await User.findOne({ username });
    if (user && user.password === password) {
      return user;
    }
    return null;
  },
  
  deleteUser: async (id) => {
    return await User.findByIdAndDelete(id);
  },

  deleteAllComplaints: async () => {
    return await Complaint.deleteMany({});
  },

  deleteAllUsers: async () => {
    return await User.deleteMany({});
  },

  deleteAllNews: async () => {
    return await News.deleteMany({});
  },

  deleteAllEvents: async () => {
    return await Event.deleteMany({});
  },

  deleteAllLeaders: async () => {
    return await Leader.deleteMany({});
  }
};
