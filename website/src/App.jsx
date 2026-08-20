import React, { useState, useEffect } from 'react';
import { useLanguage } from './context/LanguageContext';
import { api, BACKEND_URL } from './api';
import {
  Vote,
  Megaphone,
  Calendar,
  MapPin,
  Clock,
  User,
  Users,
  Phone,
  ShieldAlert,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  LogOut,
  Plus,
  Trash2,
  Lock,
  Menu,
  X,
  ChevronRight,
  Edit3,
  Image as ImageIcon
} from 'lucide-react';
import './App.css';

function App() {
  const { language, toggleLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Lists & States
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingLeaders, setLoadingLeaders] = useState(false);

  // Complaint Filing Form States
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    citizenName: '',
    citizenPhone: '',
    citizenAddress: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdComplaintId, setCreatedComplaintId] = useState('');

  // Complaint Tracking States
  const [trackId, setTrackId] = useState('');
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState('');

  // Admin States
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminAuthMode, setAdminAuthMode] = useState('login'); // 'login' or 'register'
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(!!localStorage.getItem('tvk_admin_token'));
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('tvk_admin_user') || '');
  
  const [adminComplaints, setAdminComplaints] = useState([]);
  const [adminStats, setAdminStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [adminTab, setAdminTab] = useState('complaints');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminUsers, setAdminUsers] = useState([]);
  const [newAdminUser, setNewAdminUser] = useState({ username: '', password: '' });
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [citizenUsers, setCitizenUsers] = useState([]);
  const [citizenUsersLoading, setCitizenUsersLoading] = useState(false);
  
  // Admin Editing Modal
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateRemarks, setUpdateRemarks] = useState('');
  const [updatingLoading, setUpdatingLoading] = useState(false);

  // Admin Create News/Event/Leader form states
  const [newNews, setNewNews] = useState({ titleEn: '', titleTa: '', contentEn: '', contentTa: '' });
  const [newEvent, setNewEvent] = useState({
    titleEn: '', titleTa: '', date: '', time: '',
    locationEn: '', locationTa: '', descriptionEn: '', descriptionTa: ''
  });
  const [newLeader, setNewLeader] = useState({
    nameEn: '', nameTa: '', roleEn: '', roleTa: '', ward: 'Marappalam Village', phone: '', imageUrl: ''
  });
  const [adminActionLoading, setAdminActionLoading] = useState(false);

  // Filter States for Admin complaints
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Fetch News and Events on mount
  useEffect(() => {
    fetchPublicData();
  }, []);

  const fetchPublicData = async () => {
    setLoadingNews(true);
    setLoadingEvents(true);
    setLoadingLeaders(true);
    try {
      const newsData = await api.getNews();
      setNews(newsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNews(false);
    }

    try {
      const eventsData = await api.getEvents();
      setEvents(eventsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEvents(false);
    }

    try {
      const leadersData = await api.getLeaders();
      setLeaders(leadersData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLeaders(false);
    }
  };

  // Fetch Admin Data
  useEffect(() => {
    if (isAdminLoggedIn && activeTab === 'admin') {
      fetchAdminData();
    }
  }, [isAdminLoggedIn, activeTab]);

  const fetchAdminUsers = async () => {
    setAdminUsersLoading(true);
    try {
      const usersData = await api.adminGetUsers();
      setAdminUsers(usersData);
    } catch (err) {
      console.error('Failed to fetch admin users:', err);
    } finally {
      setAdminUsersLoading(false);
    }
  };

  const fetchCitizenUsers = async () => {
    setCitizenUsersLoading(true);
    try {
      const usersData = await api.adminGetCitizens();
      setCitizenUsers(usersData);
    } catch (err) {
      console.error('Failed to fetch citizen users:', err);
    } finally {
      setCitizenUsersLoading(false);
    }
  };

  const handleDeleteCitizenUser = async (id) => {
    if (!window.confirm(t('confirmDeleteCitizen'))) return;
    try {
      await api.adminDeleteCitizen(id);
      alert('Citizen user account deleted successfully!');
      fetchCitizenUsers();
    } catch (err) {
      alert('Failed to delete citizen user: ' + err.message);
    }
  };

  const fetchAdminData = async () => {
    setAdminLoading(true);
    try {
      const complaintsData = await api.adminGetComplaints();
      setAdminComplaints(complaintsData);
      
      const statsData = await api.adminGetStats();
      setAdminStats(statsData);
      
      await fetchAdminUsers();
      await fetchCitizenUsers();
    } catch (err) {
      console.error(err);
      if (err.message.includes('Unauthorized')) {
        handleAdminLogout();
      }
    } finally {
      setAdminLoading(false);
    }
  };

  // Handle Form Change
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Image Upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Submit Complaint
  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setSubmitError('');
    
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      if (imageFile) {
        data.append('image', imageFile);
      }

      const response = await api.fileComplaint(data);
      setCreatedComplaintId(response.complaint.id);
      setSubmitSuccess(true);
      
      // Reset Form
      setFormData({
        title: '',
        description: '',
        category: '',
        citizenName: '',
        citizenPhone: '',
        citizenAddress: ''
      });
      setImageFile(null);
      setImagePreview('');
      
      // Refresh news/events in background
      fetchPublicData();
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Track Complaint
  const handleTrackComplaint = async (e) => {
    e.preventDefault();
    if (!trackId.trim()) return;
    setTrackingLoading(true);
    setTrackingError('');
    setTrackedComplaint(null);

    try {
      const data = await api.getComplaintStatus(trackId.trim());
      setTrackedComplaint(data);
    } catch (err) {
      setTrackingError(err.message || 'Complaint not found.');
    } finally {
      setTrackingLoading(false);
    }
  };

  // Admin Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminLoginLoading(true);
    setAdminLoginError('');

    try {
      const response = await api.adminLogin(adminUsername, adminPassword);
      setIsAdminLoggedIn(true);
      setCurrentUser(response.user.username);
      localStorage.setItem('tvk_admin_user', response.user.username);
      setAdminUsername('');
      setAdminPassword('');
    } catch (err) {
      setAdminLoginError(err.message || 'Invalid Credentials');
    } finally {
      setAdminLoginLoading(false);
    }
  };

  // Admin Register
  const handleAdminRegister = async (e) => {
    e.preventDefault();
    if (adminPassword !== adminConfirmPassword) {
      setAdminLoginError(t('errPassMismatch'));
      return;
    }
    setAdminLoginLoading(true);
    setAdminLoginError('');

    try {
      const response = await api.adminRegister(adminUsername, adminPassword);
      setIsAdminLoggedIn(true);
      setCurrentUser(response.user.username);
      localStorage.setItem('tvk_admin_user', response.user.username);
      setAdminUsername('');
      setAdminPassword('');
      setAdminConfirmPassword('');
    } catch (err) {
      setAdminLoginError(err.message || 'Registration failed');
    } finally {
      setAdminLoginLoading(false);
    }
  };

  // Admin Logout
  const handleAdminLogout = () => {
    localStorage.removeItem('tvk_admin_token');
    localStorage.removeItem('tvk_admin_user');
    setIsAdminLoggedIn(false);
    setCurrentUser('');
    setAdminComplaints([]);
    setTrackedComplaint(null);
  };

  // Open Update Modal
  const openEditModal = (complaint) => {
    setEditingComplaint(complaint);
    setUpdateStatus(complaint.status);
    setUpdateRemarks(complaint.remarks || '');
  };

  // Close Update Modal
  const closeEditModal = () => {
    setEditingComplaint(null);
    setUpdateStatus('');
    setUpdateRemarks('');
  };

  // Admin Update Complaint
  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    setUpdatingLoading(true);
    try {
      await api.adminUpdateComplaint(editingComplaint.id, updateStatus, updateRemarks);
      closeEditModal();
      fetchAdminData(); // Refresh table
    } catch (err) {
      alert('Failed to update complaint: ' + err.message);
    } finally {
      setUpdatingLoading(false);
    }
  };

  // Admin Delete Complaint
  const handleDeleteComplaint = async (id) => {
    if (!window.confirm(t('confirmDeleteComplaint'))) return;
    try {
      await api.adminDeleteComplaint(id);
      alert('Complaint deleted successfully!');
      fetchAdminData();
    } catch (err) {
      alert('Failed to delete complaint: ' + err.message);
    }
  };

  // Admin Delete News
  const handleDeleteNews = async (id) => {
    if (!window.confirm(t('confirmDeleteNews'))) return;
    try {
      await api.adminDeleteNews(id);
      fetchPublicData();
    } catch (err) {
      alert('Failed to delete news: ' + err.message);
    }
  };

  // Admin Delete Event
  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.adminDeleteEvent(id);
      fetchPublicData();
    } catch (err) {
      alert('Failed to delete event: ' + err.message);
    }
  };

  // Admin Create News
  const handleCreateNews = async (e) => {
    e.preventDefault();
    setAdminActionLoading(true);
    try {
      await api.adminCreateNews(newNews);
      setNewNews({ titleEn: '', titleTa: '', contentEn: '', contentTa: '' });
      alert('News published successfully!');
      fetchPublicData();
    } catch (err) {
      alert('Failed to create news: ' + err.message);
    } finally {
      setAdminActionLoading(false);
    }
  };

  // Admin Create Event
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setAdminActionLoading(true);
    try {
      await api.adminCreateEvent(newEvent);
      setNewEvent({
        titleEn: '', titleTa: '', date: '', time: '',
        locationEn: '', locationTa: '', descriptionEn: '', descriptionTa: ''
      });
      alert('Event scheduled successfully!');
      fetchPublicData();
    } catch (err) {
      alert('Failed to schedule event: ' + err.message);
    } finally {
      setAdminActionLoading(false);
    }
  };

  // Admin Create Leader Profile
  const handleCreateLeader = async (e) => {
    e.preventDefault();
    setAdminActionLoading(true);
    try {
      await api.adminCreateLeader(newLeader);
      setNewLeader({ nameEn: '', nameTa: '', roleEn: '', roleTa: '', ward: 'Marappalam Village', phone: '', imageUrl: '' });
      alert('Leader profile created successfully!');
      fetchPublicData();
    } catch (err) {
      alert('Failed to create leader profile: ' + err.message);
    } finally {
      setAdminActionLoading(false);
    }
  };

  // Admin Delete Leader Profile
  const handleDeleteLeader = async (id) => {
    if (!window.confirm(t('confirmDeleteLeader'))) return;
    try {
      await api.adminDeleteLeader(id);
      fetchPublicData();
    } catch (err) {
      alert('Failed to delete leader profile: ' + err.message);
    }
  };

  // Admin Create User
  const handleCreateAdminUser = async (e) => {
    e.preventDefault();
    if (!newAdminUser.username.trim() || !newAdminUser.password.trim()) {
      alert('Username and password are required.');
      return;
    }
    setAdminActionLoading(true);
    try {
      await api.adminCreateUser(newAdminUser);
      alert('Admin user created successfully!');
      setNewAdminUser({ username: '', password: '' });
      fetchAdminUsers();
    } catch (err) {
      alert('Failed to create admin user: ' + err.message);
    } finally {
      setAdminActionLoading(false);
    }
  };

  // Admin Delete User
  const handleDeleteAdminUser = async (user) => {
    if (user.username === currentUser) {
      alert(t('errDeleteSelf'));
      return;
    }
    if (!window.confirm(t('confirmDeleteUser'))) return;
    try {
      await api.adminDeleteUser(user._id);
      alert('Admin user deleted successfully!');
      fetchAdminUsers();
    } catch (err) {
      alert('Failed to delete admin user: ' + err.message);
    }
  };

  // Filter complaints
  const filteredComplaints = adminComplaints.filter(c => {
    const categoryMatch = !filterCategory || c.category === filterCategory;
    const statusMatch = !filterStatus || c.status === filterStatus;
    return categoryMatch && statusMatch;
  });

  return (
    <div className="App">
      {/* Header / Navbar */}
      <header className="header">
        <div className="container header-container">
          <div className="logo-section" onClick={() => setActiveTab('home')} style={{ cursor: 'pointer' }}>
            <div className="logo-icon">TVK</div>
            <div className="logo-text">
              <h1>{t('brandName')}</h1>
              <p>{t('brandSub')}</p>
            </div>
          </div>

          <nav className="nav-links">
            <button className={`nav-link ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>{t('navHome')}</button>
            <button className={`nav-link ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => setActiveTab('complaints')}>{t('navFileComplaint')}</button>
            <button className={`nav-link ${activeTab === 'track' ? 'active' : ''}`} onClick={() => setActiveTab('track')}>{t('navTrackStatus')}</button>
            <button className={`nav-link ${activeTab === 'news' ? 'active' : ''}`} onClick={() => setActiveTab('news')}>{t('navNews')}</button>
            <button className={`nav-link ${activeTab === 'events' ? 'active' : ''}`} onClick={() => setActiveTab('events')}>{t('navEvents')}</button>
            <button className={`nav-link ${activeTab === 'leadership' ? 'active' : ''}`} onClick={() => setActiveTab('leadership')}>{t('navLeadership')}</button>
            <a href={`${BACKEND_URL}/download/apk`} download="TVK_Marappalam_Mobile.apk" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
              <Phone size={14} /> {t('navDownloadApp')}
            </a>
            
            <button className="lang-toggle" onClick={toggleLanguage}>
              {language === 'en' ? 'தமிழ்' : 'English'}
            </button>
            
            {!isAdminLoggedIn ? (
              <button className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }} onClick={() => setActiveTab('admin')}>
                <Lock size={14} /> {t('navAdmin')}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }} onClick={() => setActiveTab('admin')}>
                  Dashboard
                </button>
                <button className="btn btn-outline" style={{ padding: '8px', borderRadius: '50%' }} onClick={handleAdminLogout} title="Logout">
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Icon */}
          <div style={{ display: 'none' }} className="mobile-menu-trigger">
            <button className="btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main>
        {activeTab === 'home' && (
          <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="hero">
              <div className="container hero-content">
                <div className="hero-badge">
                  <Vote size={14} /> Thamilaga Vetri Kazhagam • Marappalam
                </div>
                <h2>{t('heroTitle')}</h2>
                <p className="hero-description">{t('heroDesc')}</p>
                <div className="hero-actions">
                  <button className="btn btn-primary" onClick={() => setActiveTab('complaints')}>
                    <Plus size={18} /> {t('heroFileBtn')}
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveTab('track')}>
                    <Search size={18} /> {t('heroTrackBtn')}
                  </button>
                  <a href={`${BACKEND_URL}/download/apk`} download="TVK_Marappalam_Mobile.apk" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--color-primary)' }}>
                    <Phone size={18} /> {t('navDownloadApp')}
                  </a>
                </div>
              </div>
            </section>

            {/* Stats section */}
            <section className="container">
              <div className="stats-grid">
                <div className="card stat-card">
                  <div className="stat-number">45+</div>
                  <div className="stat-label">{t('statComplaintsFiled')}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-number">38</div>
                  <div className="stat-label">{t('statComplaintsResolved')}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-number">25+</div>
                  <div className="stat-label">{t('statActiveVolunteers')}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-number">04</div>
                  <div className="stat-label">{t('statVillagesServed')}</div>
                </div>
              </div>
            </section>

            {/* TVK Local leadership profiles */}
            <section className="section section-alt">
              <div className="container">
                <h3 className="section-title">{t('repTitle')}</h3>
                <p className="section-subtitle">{t('repSubtitle')}</p>
                
                <div className="rep-grid">
                  <div className="card rep-card">
                    <div className="rep-avatar">
                      <User size={48} />
                    </div>
                    <h4 className="rep-name">K. Vignesh</h4>
                    <p className="rep-role">{t('brandName')} Coordinator</p>
                    <div className="rep-contact">
                      <span><Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> +91 98940 12345</span>
                      <span>vignesh@tvkmarappalam.org</span>
                    </div>
                  </div>

                  <div className="card rep-card">
                    <div className="rep-avatar">
                      <User size={48} />
                    </div>
                    <h4 className="rep-name">S. Rajesh</h4>
                    <p className="rep-role">Youth Wing Joint Secretary</p>
                    <div className="rep-contact">
                      <span><Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> +91 97890 54321</span>
                      <span>rajesh@tvkmarappalam.org</span>
                    </div>
                  </div>

                  <div className="card rep-card">
                    <div className="rep-avatar">
                      <User size={48} />
                    </div>
                    <h4 className="rep-name">M. Selvi</h4>
                    <p className="rep-role">Women's Wing Representative</p>
                    <div className="rep-contact">
                      <span><Phone size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> +91 94450 98765</span>
                      <span>selvi@tvkmarappalam.org</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* News and announcements teaser */}
            <section className="section">
              <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                  <div>
                    <h3 className="section-title" style={{ textAlign: 'left', margin: 0 }}>{t('newsTitle')}</h3>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '8px' }}>{t('newsSubtitle')}</p>
                  </div>
                  <button className="btn btn-outline" onClick={() => setActiveTab('news')}>
                    View All <ChevronRight size={16} />
                  </button>
                </div>

                {loadingNews ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                    <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
                  </div>
                ) : news.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>{t('noNews')}</p>
                ) : (
                  <div className="news-grid">
                    {news.slice(0, 3).map((item) => (
                      <div className="card news-card" key={item.id}>
                        <div className="news-meta">
                          <Megaphone size={14} style={{ color: 'var(--color-secondary)' }} />
                          <span>{t('postedOn')}: {new Date(item.createdAt).toLocaleDateString(language === 'en' ? 'en-US' : 'ta-IN')}</span>
                        </div>
                        <h3>{language === 'en' ? item.titleEn : item.titleTa}</h3>
                        <p className="news-content">{language === 'en' ? item.contentEn : item.contentTa}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Events teaser */}
            <section className="section section-alt">
              <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                  <div>
                    <h3 className="section-title" style={{ textAlign: 'left', margin: 0 }}>{t('eventsTitle')}</h3>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '8px' }}>{t('eventsSubtitle')}</p>
                  </div>
                  <button className="btn btn-outline" onClick={() => setActiveTab('events')}>
                    View All <ChevronRight size={16} />
                  </button>
                </div>

                {loadingEvents ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                    <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
                  </div>
                ) : events.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>{t('noEvents')}</p>
                ) : (
                  <div className="events-grid">
                    {events.slice(0, 2).map((item) => (
                      <div className="card event-card" key={item.id}>
                        <div className="event-date-badge">
                          <Calendar size={14} />
                          <span>{new Date(item.date).toLocaleDateString(language === 'en' ? 'en-US' : 'ta-IN')}</span>
                        </div>
                        <h3 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>{language === 'en' ? item.titleEn : item.titleTa}</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', flexGrow: 1 }}>
                          {language === 'en' ? item.descriptionEn : item.descriptionTa}
                        </p>
                        <div className="event-details">
                          <div className="event-detail-item">
                            <Clock size={14} style={{ color: 'var(--color-secondary)' }} />
                            <span>{item.time}</span>
                          </div>
                          <div className="event-detail-item">
                            <MapPin size={14} style={{ color: 'var(--color-secondary)' }} />
                            <span>{language === 'en' ? item.locationEn : item.locationTa}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* File Complaint Form Tab */}
        {activeTab === 'complaints' && (
          <div className="container animate-fade-in" style={{ padding: '60px 24px', maxWidth: '700px' }}>
            <h2 className="section-title">{t('formTitle')}</h2>
            <p className="section-subtitle">{t('formDesc')}</p>

            {submitSuccess ? (
              <div className="card success-panel">
                <div className="success-icon">
                  <CheckCircle2 size={36} />
                </div>
                <h3 style={{ fontSize: '1.6rem', marginBottom: '12px', color: 'var(--color-success)' }}>
                  {t('successTitle')}
                </h3>
                <p style={{ color: 'var(--color-text-muted)' }}>{t('successDesc')}</p>
                <div className="id-badge">{createdComplaintId}</div>
                <p style={{ color: 'var(--color-text-dim)', fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto 24px auto' }}>
                  {t('successNote')}
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button className="btn btn-primary" onClick={() => setSubmitSuccess(false)}>
                    {t('btnFileAnother')}
                  </button>
                  <button className="btn btn-outline" onClick={() => { setActiveTab('track'); setTrackId(createdComplaintId); }}>
                    Track Status
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="card">
                {submitError && (
                  <div style={{ display: 'flex', gap: '10px', backgroundColor: 'rgba(231, 76, 60, 0.1)', border: '1px solid rgba(231, 76, 60, 0.3)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '24px', color: 'hsl(0, 80%, 65%)', fontSize: '0.9rem', alignItems: 'center' }}>
                    <AlertCircle size={20} />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="citizenName">{t('labelName')} *</label>
                  <input
                    type="text"
                    id="citizenName"
                    name="citizenName"
                    required
                    className="form-control"
                    placeholder={t('placeholderName')}
                    value={formData.citizenName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="citizenPhone">{t('labelPhone')} *</label>
                  <input
                    type="tel"
                    pattern="[0-9]{10}"
                    id="citizenPhone"
                    name="citizenPhone"
                    required
                    className="form-control"
                    placeholder={t('placeholderPhone')}
                    value={formData.citizenPhone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="citizenAddress">{t('labelAddress')} *</label>
                  <textarea
                    id="citizenAddress"
                    name="citizenAddress"
                    required
                    className="form-control"
                    placeholder={t('placeholderAddress')}
                    value={formData.citizenAddress}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">{t('labelCategory')} *</label>
                  <select
                    id="category"
                    name="category"
                    required
                    className="form-control"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="">-- {t('selectCategory')} --</option>
                    <option value="Water Supply">{t('catWater')}</option>
                    <option value="Street Lights">{t('catStreetLight')}</option>
                    <option value="Road/Drainage">{t('catRoad')}</option>
                    <option value="Waste Management">{t('catWaste')}</option>
                    <option value="Electricity">{t('catElectricity')}</option>
                    <option value="Other">{t('catOther')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="title">{t('labelTitle')} *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    required
                    className="form-control"
                    placeholder={t('placeholderTitle')}
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">{t('labelDesc')} *</label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    className="form-control"
                    placeholder={t('placeholderDesc')}
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>{t('labelImage')}</label>
                  <div className="file-upload-wrapper">
                    <label className="file-upload-box">
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleImageChange}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <ImageIcon size={32} style={{ color: 'var(--color-text-dim)' }} />
                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Click to browse picture file</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>Max size 5MB (JPG, PNG, WEBP)</span>
                      </div>
                    </label>
                    {imagePreview && (
                      <div style={{ marginTop: '10px', position: 'relative', display: 'inline-block' }}>
                        <img src={imagePreview} alt="Preview" className="file-upload-preview" />
                        <button
                          type="button"
                          className="btn"
                          style={{ position: 'absolute', top: '15px', left: '170px', padding: '6px', background: 'rgba(231, 76, 60, 0.9)', color: 'white', borderRadius: '50%' }}
                          onClick={() => { setImageFile(null); setImagePreview(''); }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <button type="submit" disabled={submitLoading} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                  {submitLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> {t('submitting')}
                    </>
                  ) : (
                    t('btnSubmit')
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Track Complaint Status Tab */}
        {activeTab === 'track' && (
          <div className="container animate-fade-in" style={{ padding: '60px 24px', maxWidth: '750px' }}>
            <h2 className="section-title">{t('trackTitle')}</h2>
            <p className="section-subtitle">{t('trackDesc')}</p>

            <form onSubmit={handleTrackComplaint} className="card" style={{ marginBottom: '30px' }}>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flexGrow: 1, minWidth: '260px' }}>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder={t('placeholderTrack')}
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                  />
                </div>
                <button type="submit" disabled={trackingLoading} className="btn btn-primary" style={{ minWidth: '150px' }}>
                  {trackingLoading ? <Loader2 size={18} className="animate-spin" /> : t('btnSearch')}
                </button>
              </div>
            </form>

            {trackingError && (
              <div className="card" style={{ borderLeft: '4px solid hsl(0, 80%, 55%)', display: 'flex', gap: '14px', alignItems: 'center' }}>
                <ShieldAlert size={32} style={{ color: 'hsl(0, 80%, 55%)', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px' }}>Query Failed</h4>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{t('errNotFound')}</p>
                </div>
              </div>
            )}

            {trackedComplaint && (
              <div className="card animate-fade-in" style={{ borderLeft: `4px solid ${trackedComplaint.status === 'resolved' ? 'var(--color-success)' : trackedComplaint.status === 'in_progress' ? 'var(--color-warning)' : 'var(--color-pending)'}` }}>
                {/* Stepper Status */}
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '24px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
                  {t('detailsTitle')}
                </h4>

                <div className="stepper">
                  <div className={`stepper-step ${trackedComplaint.status === 'pending' || trackedComplaint.status === 'in_progress' || trackedComplaint.status === 'resolved' ? 'completed' : ''}`}>
                    <div className="step-icon">1</div>
                    <div className="step-label">Submitted</div>
                  </div>
                  <div className={`stepper-step ${trackedComplaint.status === 'in_progress' || trackedComplaint.status === 'resolved' ? 'completed' : trackedComplaint.status === 'pending' ? 'active' : ''}`}>
                    <div className="step-icon">2</div>
                    <div className="step-label">Under Review</div>
                  </div>
                  <div className={`stepper-step ${trackedComplaint.status === 'resolved' ? 'completed' : trackedComplaint.status === 'in_progress' ? 'active' : ''}`}>
                    <div className="step-icon">3</div>
                    <div className="step-label">In Progress</div>
                  </div>
                  <div className={`stepper-step ${trackedComplaint.status === 'resolved' ? 'completed' : ''}`}>
                    <div className="step-icon">4</div>
                    <div className="step-label">Resolved</div>
                  </div>
                </div>

                {/* Complaint Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', fontSize: '0.95rem', marginTop: '30px' }}>
                  <div>
                    <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('detailsID')}</span>
                    <strong style={{ fontSize: '1.1rem', color: 'var(--color-secondary)' }}>{trackedComplaint.id}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('detailsCategory')}</span>
                    <strong>{trackedComplaint.category}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('statusLabel')}</span>
                    <span className={`badge badge-${trackedComplaint.status === 'resolved' ? 'resolved' : trackedComplaint.status === 'in_progress' ? 'progress' : 'pending'}`} style={{ marginTop: '4px' }}>
                      {trackedComplaint.status === 'resolved' ? t('statusResolved') : trackedComplaint.status === 'in_progress' ? t('statusProgress') : t('statusPending')}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('detailsFiledOn')}</span>
                    <span>{new Date(trackedComplaint.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div style={{ marginTop: '24px', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
                  <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('labelTitle')}</span>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', marginTop: '4px', marginBottom: '12px' }}>{trackedComplaint.title}</p>

                  <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600 }}>{t('detailsDesc')}</span>
                  <p style={{ color: 'var(--color-text-muted)', marginTop: '4px', whiteSpace: 'pre-line' }}>{trackedComplaint.description}</p>
                </div>

                {trackedComplaint.imageUrl && (
                  <div style={{ marginTop: '20px' }}>
                    <span style={{ color: 'var(--color-text-dim)', display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600, marginBottom: '6px' }}>Uploaded Photo</span>
                    <a href={`${BACKEND_URL}${trackedComplaint.imageUrl}`} target="_blank" rel="noreferrer">
                      <img src={`${BACKEND_URL}${trackedComplaint.imageUrl}`} alt="Grievance reference" className="complaint-detail-img" />
                    </a>
                  </div>
                )}

                {/* Remarks Section */}
                <div style={{ marginTop: '24px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--color-border)', padding: '20px', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ color: 'var(--color-secondary-light)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700, marginBottom: '8px' }}>
                    <FileText size={16} /> {t('detailsRemarks')}
                  </span>
                  <p style={{ color: 'var(--color-text-main)', fontStyle: trackedComplaint.remarks ? 'normal' : 'italic', fontSize: '0.95rem' }}>
                    {trackedComplaint.remarks ? trackedComplaint.remarks : t('detailsNoRemarks')}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <div className="container animate-fade-in" style={{ padding: '60px 24px' }}>
            <h2 className="section-title">{t('newsTitle')}</h2>
            <p className="section-subtitle">{t('newsSubtitle')}</p>

            {loadingNews ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
                <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
              </div>
            ) : news.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>{t('noNews')}</p>
            ) : (
              <div className="news-grid">
                {news.map((item) => (
                  <div className="card news-card" key={item.id}>
                    <div className="news-meta">
                      <Megaphone size={14} style={{ color: 'var(--color-secondary)' }} />
                      <span>{t('postedOn')}: {new Date(item.createdAt).toLocaleDateString(language === 'en' ? 'en-US' : 'ta-IN')}</span>
                    </div>
                    <h3>{language === 'en' ? item.titleEn : item.titleTa}</h3>
                    <p className="news-content" style={{ whiteSpace: 'pre-line' }}>{language === 'en' ? item.contentEn : item.contentTa}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="container animate-fade-in" style={{ padding: '60px 24px' }}>
            <h2 className="section-title">{t('eventsTitle')}</h2>
            <p className="section-subtitle">{t('eventsSubtitle')}</p>

            {loadingEvents ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
                <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
              </div>
            ) : events.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>{t('noEvents')}</p>
            ) : (
              <div className="events-grid">
                {events.map((item) => (
                  <div className="card event-card" key={item.id}>
                    <div className="event-date-badge">
                      <Calendar size={14} />
                      <span>{new Date(item.date).toLocaleDateString(language === 'en' ? 'en-US' : 'ta-IN')}</span>
                    </div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>{language === 'en' ? item.titleEn : item.titleTa}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', flexGrow: 1, whiteSpace: 'pre-line' }}>
                      {language === 'en' ? item.descriptionEn : item.descriptionTa}
                    </p>
                    <div className="event-details">
                      <div className="event-detail-item">
                        <Clock size={14} style={{ color: 'var(--color-secondary)' }} />
                        <span>{item.time}</span>
                      </div>
                      <div className="event-detail-item">
                        <MapPin size={14} style={{ color: 'var(--color-secondary)' }} />
                        <span>{language === 'en' ? item.locationEn : item.locationTa}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Leadership Tab */}
        {activeTab === 'leadership' && (
          <div className="container animate-fade-in" style={{ padding: '60px 24px' }}>
            <h2 className="section-title">{t('repTitle')}</h2>
            <p className="section-subtitle">{t('repSubtitle')}</p>

            {loadingLeaders ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
                <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
              </div>
            ) : leaders.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-dim)' }}>No leadership profiles registered yet.</p>
            ) : (
              <div className="news-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                {leaders.map((leader) => (
                  <div className="card news-card" key={leader._id || leader.nameEn} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '30px 20px', borderRadius: '16px', background: 'var(--color-surface)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', marginBottom: '16px', border: '3px solid var(--color-secondary)' }}>
                      <img
                        src={leader.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'}
                        alt={leader.nameEn}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px', color: 'var(--color-text)' }}>
                      {language === 'en' ? leader.nameEn : leader.nameTa}
                    </h3>
                    <span className="badge badge-progress" style={{ marginBottom: '12px', fontSize: '0.82rem', padding: '4px 12px' }}>
                      {language === 'en' ? leader.roleEn : leader.roleTa}
                    </span>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
                      <MapPin size={14} style={{ display: 'inline', marginRight: '4px', color: 'var(--color-secondary)' }} />
                      {leader.ward}
                    </p>
                    {leader.phone && (
                      <a href={`tel:${leader.phone}`} className="btn btn-outline" style={{ width: '100%', marginTop: 'auto', fontSize: '0.88rem', padding: '8px 12px', borderRadius: '8px' }}>
                        <Phone size={14} /> {leader.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Admin Portal Tab */}
        {activeTab === 'admin' && (
          <div className="container animate-fade-in">
            {!isAdminLoggedIn ? (
              <div style={{ padding: '80px 24px', maxWidth: '450px', margin: '0 auto' }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                    <div style={{ width: '48px', height: '48px', background: 'rgba(255, 204, 0, 0.1)', color: 'var(--color-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                      <Lock size={20} />
                    </div>
                  </div>
                  <h2 style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px' }}>
                    {adminAuthMode === 'login' ? t('adminTitle') : t('adminRegisterTitle')}
                  </h2>
                  <p style={{ textAlign: 'center', color: 'var(--color-text-dim)', fontSize: '0.85rem', marginBottom: '24px' }}>
                    {adminAuthMode === 'login' ? t('adminSubtitle') : t('adminRegisterSubtitle')}
                  </p>

                  <form onSubmit={adminAuthMode === 'login' ? handleAdminLogin : handleAdminRegister}>
                    {adminLoginError && (
                      <div style={{ display: 'flex', gap: '10px', backgroundColor: 'rgba(231, 76, 60, 0.1)', border: '1px solid rgba(231, 76, 60, 0.3)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', color: 'hsl(0, 80%, 65%)', fontSize: '0.85rem', alignItems: 'center' }}>
                        <AlertCircle size={16} />
                        <span>{adminLoginError}</span>
                      </div>
                    )}

                    <div className="form-group">
                      <label htmlFor="username">{t('labelUser')}</label>
                      <input
                        type="text"
                        id="username"
                        required
                        className="form-control"
                        placeholder={t('placeholderUser')}
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: adminAuthMode === 'login' ? '28px' : '16px' }}>
                      <label htmlFor="password">{t('labelPass')}</label>
                      <input
                        type="password"
                        id="password"
                        required
                        className="form-control"
                        placeholder={t('placeholderPass')}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                      />
                    </div>

                    {adminAuthMode === 'register' && (
                      <div className="form-group" style={{ marginBottom: '28px' }}>
                        <label htmlFor="confirmPassword">{t('confirmPassLabel')}</label>
                        <input
                          type="password"
                          id="confirmPassword"
                          required
                          className="form-control"
                          placeholder={t('placeholderConfirmPass')}
                          value={adminConfirmPassword}
                          onChange={(e) => setAdminConfirmPassword(e.target.value)}
                        />
                      </div>
                    )}

                    <button type="submit" disabled={adminLoginLoading} className="btn btn-primary" style={{ width: '100%', marginBottom: '16px' }}>
                      {adminLoginLoading ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        adminAuthMode === 'login' ? t('btnLogin') : t('btnRegister')
                      )}
                    </button>

                    <div style={{ textAlign: 'center', fontSize: '0.85rem' }}>
                      <button
                        type="button"
                        className="btn-link"
                        style={{ background: 'none', border: 'none', color: 'var(--color-secondary)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                        onClick={() => {
                          setAdminAuthMode(adminAuthMode === 'login' ? 'register' : 'login');
                          setAdminLoginError('');
                          setAdminUsername('');
                          setAdminPassword('');
                          setAdminConfirmPassword('');
                        }}
                      >
                        {adminAuthMode === 'login' ? t('toggleRegister') : t('toggleLogin')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              // Secure Dashboard Layout
              <div className="admin-layout">
                {/* Sidebar Navigation */}
                <aside className="admin-sidebar">
                  <div style={{ padding: '0 10px 20px 10px', borderBottom: '1px solid var(--color-border)', marginBottom: '16px' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>Session Active</p>
                    <h4 style={{ fontSize: '1rem', color: 'var(--color-secondary)' }}>{t('adminWelcome')}</h4>
                  </div>
                  <button className={`admin-tab-btn ${adminTab === 'complaints' ? 'active' : ''}`} onClick={() => setAdminTab('complaints')}>
                    <FileText size={18} /> {t('tabComplaints')}
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'news' ? 'active' : ''}`} onClick={() => setAdminTab('news')}>
                    <Megaphone size={18} /> {t('tabAddNews')}
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'events' ? 'active' : ''}`} onClick={() => setAdminTab('events')}>
                    <Calendar size={18} /> {t('tabAddEvent')}
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'leaders' ? 'active' : ''}`} onClick={() => setAdminTab('leaders')}>
                    <User size={18} /> {t('tabLeaders')}
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'users' ? 'active' : ''}`} onClick={() => setAdminTab('users')}>
                    <User size={18} /> {t('tabUsers')}
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'citizens' ? 'active' : ''}`} onClick={() => setAdminTab('citizens')}>
                    <Users size={18} /> {t('tabCitizens')}
                  </button>
                  <button className="admin-tab-btn" onClick={handleAdminLogout} style={{ color: 'hsl(0, 80%, 65%)', marginTop: 'auto' }}>
                    <LogOut size={18} /> {t('btnLogout')}
                  </button>
                </aside>

                {/* Dashboard Main Workspace */}
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px' }}>{t('adminDashboardTitle')}</h2>
                  <p style={{ color: 'var(--color-text-muted)', marginBottom: '30px', fontSize: '0.95rem' }}>
                    Monitor, track and update citizen complaints in Ward 3 and 4 of Marappalam Village.
                  </p>

                  {/* Summary Stats Boxes */}
                  <div className="admin-stats-summary">
                    <div className="admin-stat-box total">
                      <div className="admin-stat-num">{adminStats.total}</div>
                      <div className="stat-label" style={{ fontSize: '0.75rem' }}>{t('adminTotal')}</div>
                    </div>
                    <div className="admin-stat-box pending">
                      <div className="admin-stat-num">{adminStats.pending}</div>
                      <div className="stat-label" style={{ fontSize: '0.75rem' }}>{t('adminPending')}</div>
                    </div>
                    <div className="admin-stat-box progress">
                      <div className="admin-stat-num">{adminStats.inProgress}</div>
                      <div className="stat-label" style={{ fontSize: '0.75rem' }}>{t('adminProgress')}</div>
                    </div>
                    <div className="admin-stat-box resolved">
                      <div className="admin-stat-num">{adminStats.resolved}</div>
                      <div className="stat-label" style={{ fontSize: '0.75rem' }}>{t('adminResolved')}</div>
                    </div>
                  </div>

                  {/* TAB 1: Complaints List Management */}
                  {adminTab === 'complaints' && (
                    <div className="animate-fade-in">
                      {/* Filter Bar */}
                      <div className="admin-filters">
                        <select
                          className="admin-filter-select"
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                        >
                          <option value="">{t('adminFilterAll')}</option>
                          <option value="Water Supply">{t('catWater')}</option>
                          <option value="Street Lights">{t('catStreetLight')}</option>
                          <option value="Road/Drainage">{t('catRoad')}</option>
                          <option value="Waste Management">{t('catWaste')}</option>
                          <option value="Electricity">{t('catElectricity')}</option>
                          <option value="Other">{t('catOther')}</option>
                        </select>

                        <select
                          className="admin-filter-select"
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                        >
                          <option value="">{t('adminFilterStatus')}</option>
                          <option value="pending">{t('statusPending')}</option>
                          <option value="in_progress">{t('statusProgress')}</option>
                          <option value="resolved">{t('statusResolved')}</option>
                        </select>
                      </div>

                      {adminLoading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
                          <Loader2 size={36} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
                        </div>
                      ) : filteredComplaints.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'var(--color-text-dim)', padding: '40px' }}>No complaints match your filters.</p>
                      ) : (
                        <div className="table-responsive">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>ID</th>
                                <th>Citizen</th>
                                <th>Category</th>
                                <th>Title</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredComplaints.map((item) => (
                                <tr key={item.id}>
                                  <td style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{item.id}</td>
                                  <td>
                                    <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{item.citizenName}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{item.citizenPhone}</div>
                                  </td>
                                  <td>{item.category}</td>
                                  <td>
                                    <div style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.title}>
                                      {item.title}
                                    </div>
                                  </td>
                                  <td>
                                    <span className={`badge badge-${item.status === 'resolved' ? 'resolved' : item.status === 'in_progress' ? 'progress' : 'pending'}`}>
                                      {item.status === 'resolved' ? 'Resolved' : item.status === 'in_progress' ? 'In Progress' : 'Pending'}
                                    </span>
                                  </td>
                                  <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                                  <td>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <button className="action-btn" onClick={() => openEditModal(item)} title="Edit Status & Remarks">
                                        <Edit3 size={18} />
                                      </button>
                                      <button className="action-btn" onClick={() => handleDeleteComplaint(item.id)} title="Delete Complaint" style={{ color: 'hsl(0, 80%, 65%)' }}>
                                        <Trash2 size={18} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: News Management */}
                  {adminTab === 'news' && (
                    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                      {/* Left: Create Form */}
                      <form onSubmit={handleCreateNews} className="card" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('newsFormTitle')}</h3>
                        
                        <div className="form-group">
                          <label>{t('fieldTitleEn')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newNews.titleEn}
                            onChange={(e) => setNewNews({ ...newNews, titleEn: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('fieldTitleTa')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newNews.titleTa}
                            onChange={(e) => setNewNews({ ...newNews, titleTa: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('fieldContentEn')} *</label>
                          <textarea
                            required
                            className="form-control"
                            value={newNews.contentEn}
                            onChange={(e) => setNewNews({ ...newNews, contentEn: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('fieldContentTa')} *</label>
                          <textarea
                            required
                            className="form-control"
                            value={newNews.contentTa}
                            onChange={(e) => setNewNews({ ...newNews, contentTa: e.target.value })}
                          />
                        </div>

                        <button type="submit" disabled={adminActionLoading} className="btn btn-primary" style={{ width: '100%' }}>
                          {adminActionLoading ? <Loader2 size={18} className="animate-spin" /> : t('btnPublish')}
                        </button>
                      </form>

                      {/* Right: Existing News List */}
                      <div className="card">
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>Active Announcements</h3>
                        <div className="admin-items-list">
                          {news.length === 0 ? (
                            <p style={{ color: 'var(--color-text-dim)' }}>No news published yet.</p>
                          ) : (
                            news.map((item) => (
                              <div className="admin-item-row" key={item.id}>
                                <div className="admin-item-info">
                                  <h4>{item.titleEn}</h4>
                                  <p>{new Date(item.createdAt).toLocaleDateString()}</p>
                                </div>
                                <button className="btn" style={{ padding: '6px', color: 'hsl(0, 80%, 65%)' }} onClick={() => handleDeleteNews(item.id)} title="Delete Announcement">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: Event Management */}
                  {adminTab === 'events' && (
                    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                      {/* Left: Create Form */}
                      <form onSubmit={handleCreateEvent} className="card" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('eventFormTitle')}</h3>
                        
                        <div className="form-group">
                          <label>{t('fieldTitleEn')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newEvent.titleEn}
                            onChange={(e) => setNewEvent({ ...newEvent, titleEn: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('fieldTitleTa')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newEvent.titleTa}
                            onChange={(e) => setNewEvent({ ...newEvent, titleTa: e.target.value })}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group">
                            <label>{t('fieldDate')} *</label>
                            <input
                              type="date"
                              required
                              className="form-control"
                              value={newEvent.date}
                              onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                            />
                          </div>

                          <div className="form-group">
                            <label>{t('fieldTime')} *</label>
                            <input
                              type="text"
                              required
                              className="form-control"
                              placeholder="e.g. 10:00 AM"
                              value={newEvent.time}
                              onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label>{t('fieldLocationEn')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newEvent.locationEn}
                            onChange={(e) => setNewEvent({ ...newEvent, locationEn: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('fieldLocationTa')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={newEvent.locationTa}
                            onChange={(e) => setNewEvent({ ...newEvent, locationTa: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>Description (English) *</label>
                          <textarea
                            required
                            className="form-control"
                            value={newEvent.descriptionEn}
                            onChange={(e) => setNewEvent({ ...newEvent, descriptionEn: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>Description (Tamil) *</label>
                          <textarea
                            required
                            className="form-control"
                            value={newEvent.descriptionTa}
                            onChange={(e) => setNewEvent({ ...newEvent, descriptionTa: e.target.value })}
                          />
                        </div>

                        <button type="submit" disabled={adminActionLoading} className="btn btn-primary" style={{ width: '100%' }}>
                          {adminActionLoading ? <Loader2 size={18} className="animate-spin" /> : t('btnCreateEvent')}
                        </button>
                      </form>

                      {/* Right: Existing Events List */}
                      <div className="card">
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>Active Scheduled Events</h3>
                        <div className="admin-items-list">
                          {events.length === 0 ? (
                            <p style={{ color: 'var(--color-text-dim)' }}>No events scheduled yet.</p>
                          ) : (
                            events.map((item) => (
                              <div className="admin-item-row" key={item.id}>
                                <div className="admin-item-info">
                                  <h4>{item.titleEn}</h4>
                                  <p>{new Date(item.date).toLocaleDateString()} at {item.time}</p>
                                </div>
                                <button className="btn" style={{ padding: '6px', color: 'hsl(0, 80%, 65%)' }} onClick={() => handleDeleteEvent(item.id)} title="Delete Event">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3b: Leadership Management */}
                  {adminTab === 'leaders' && (
                    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                      {/* Left: Create Leader Form */}
                      <form onSubmit={handleCreateLeader} className="card" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('leaderFormTitle')}</h3>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group">
                            <label>Name (English) *</label>
                            <input
                              type="text"
                              required
                              className="form-control"
                              placeholder="e.g. S. Vijayakumar"
                              value={newLeader.nameEn}
                              onChange={(e) => setNewLeader({ ...newLeader, nameEn: e.target.value })}
                            />
                          </div>

                          <div className="form-group">
                            <label>Name (Tamil) *</label>
                            <input
                              type="text"
                              required
                              className="form-control"
                              placeholder="e.g. சு. விஜயகுமார்"
                              value={newLeader.nameTa}
                              onChange={(e) => setNewLeader({ ...newLeader, nameTa: e.target.value })}
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group">
                            <label>Designation/Role (English) *</label>
                            <input
                              type="text"
                              required
                              className="form-control"
                              placeholder="e.g. Branch President"
                              value={newLeader.roleEn}
                              onChange={(e) => setNewLeader({ ...newLeader, roleEn: e.target.value })}
                            />
                          </div>

                          <div className="form-group">
                            <label>Designation/Role (Tamil) *</label>
                            <input
                              type="text"
                              required
                              className="form-control"
                              placeholder="e.g. கிளைத் தலைவர்"
                              value={newLeader.roleTa}
                              onChange={(e) => setNewLeader({ ...newLeader, roleTa: e.target.value })}
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div className="form-group">
                            <label>Ward / Division</label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="e.g. Ward 3, Marappalam"
                              value={newLeader.ward}
                              onChange={(e) => setNewLeader({ ...newLeader, ward: e.target.value })}
                            />
                          </div>

                          <div className="form-group">
                            <label>Phone Number</label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="e.g. 9842109876"
                              value={newLeader.phone}
                              onChange={(e) => setNewLeader({ ...newLeader, phone: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label>Profile Image URL (Optional)</label>
                          <input
                            type="url"
                            className="form-control"
                            placeholder="https://images.unsplash.com/..."
                            value={newLeader.imageUrl}
                            onChange={(e) => setNewLeader({ ...newLeader, imageUrl: e.target.value })}
                          />
                        </div>

                        <button type="submit" disabled={adminActionLoading} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                          {adminActionLoading ? <Loader2 size={18} className="animate-spin" /> : t('btnCreateLeader')}
                        </button>
                      </form>

                      {/* Right: Active Leaders List */}
                      <div className="card">
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>Active Leaders & Office Bearers</h3>
                        <div className="admin-items-list">
                          {leaders.length === 0 ? (
                            <p style={{ color: 'var(--color-text-dim)' }}>No leadership profiles registered yet.</p>
                          ) : (
                            leaders.map((item) => (
                              <div className="admin-item-row" key={item._id || item.nameEn} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
                                <div className="admin-item-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <img
                                    src={item.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'}
                                    alt={item.nameEn}
                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                  />
                                  <div>
                                    <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--color-text-main)' }}>
                                      {item.nameEn} ({item.nameTa})
                                    </h4>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-secondary)' }}>
                                      {item.roleEn} • {item.ward}
                                    </p>
                                  </div>
                                </div>
                                <button className="btn" style={{ padding: '6px', color: 'hsl(0, 80%, 65%)' }} onClick={() => handleDeleteLeader(item._id)} title="Delete Leader Profile">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Profile/User Management */}
                  {adminTab === 'users' && (
                    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                      {/* Left: Create User Form */}
                      <form onSubmit={handleCreateAdminUser} className="card" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('userFormTitle')}</h3>
                        
                        <div className="form-group">
                          <label>{t('labelUser')} *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            placeholder={t('placeholderUser')}
                            value={newAdminUser.username}
                            onChange={(e) => setNewAdminUser({ ...newAdminUser, username: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label>{t('labelPass')} *</label>
                          <input
                            type="password"
                            required
                            className="form-control"
                            placeholder={t('placeholderPass')}
                            value={newAdminUser.password}
                            onChange={(e) => setNewAdminUser({ ...newAdminUser, password: e.target.value })}
                          />
                        </div>

                        <button type="submit" disabled={adminActionLoading} className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                          {adminActionLoading ? <Loader2 size={18} className="animate-spin" /> : t('btnCreateUser')}
                        </button>
                      </form>

                      {/* Right: Existing Users List with Delete Option */}
                      <div className="card">
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('activeUsersTitle')}</h3>
                        {adminUsersLoading ? (
                          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                            <Loader2 size={24} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
                          </div>
                        ) : (
                          <div className="admin-items-list">
                            {adminUsers.length === 0 ? (
                              <p style={{ color: 'var(--color-text-dim)' }}>No administrative users found.</p>
                            ) : (
                              adminUsers.map((user) => (
                                <div className="admin-item-row" key={user._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
                                  <div className="admin-item-info" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      <User size={16} style={{ color: 'var(--color-secondary)' }} />
                                    </div>
                                    <div>
                                      <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--color-text-main)' }}>
                                        {user.username} {user.username === currentUser && <span style={{ fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255, 204, 0, 0.1)', color: 'var(--color-secondary)', marginLeft: '6px' }}>(You)</span>}
                                      </h4>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className="btn"
                                    style={{ padding: '6px', color: user.username === currentUser ? 'var(--color-text-dim)' : 'hsl(0, 80%, 65%)', cursor: user.username === currentUser ? 'not-allowed' : 'pointer' }}
                                    onClick={() => handleDeleteAdminUser(user)}
                                    disabled={user.username === currentUser}
                                    title={user.username === currentUser ? "You cannot delete yourself" : "Delete User"}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Registered Citizens Management */}
                  {adminTab === 'citizens' && (
                    <div className="animate-fade-in card">
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px' }}>{t('citizenListTitle')}</h3>
                      {citizenUsersLoading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--color-secondary)' }} />
                        </div>
                      ) : (
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                            <thead>
                              <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-secondary)' }}>
                                <th style={{ padding: '12px' }}>{t('colCitizenName')}</th>
                                <th style={{ padding: '12px' }}>{t('colCitizenUsername')}</th>
                                <th style={{ padding: '12px' }}>{t('colCitizenPhone')}</th>
                                <th style={{ padding: '12px' }}>{t('colCitizenEmail')}</th>
                                <th style={{ padding: '12px' }}>{t('colCitizenAddress')}</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {citizenUsers.length === 0 ? (
                                <tr>
                                  <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-dim)' }}>
                                    No registered mobile application users found.
                                  </td>
                                </tr>
                              ) : (
                                citizenUsers.map((user) => (
                                  <tr key={user._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '12px', fontWeight: 600 }}>{user.name}</td>
                                    <td style={{ padding: '12px', color: 'var(--color-text-muted)' }}>{user.username}</td>
                                    <td style={{ padding: '12px' }}>{user.phone}</td>
                                    <td style={{ padding: '12px' }}>{user.email}</td>
                                    <td style={{ padding: '12px', fontSize: '0.9rem' }}>{user.address}</td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                      <button
                                        type="button"
                                        className="btn"
                                        style={{ padding: '6px', color: 'hsl(0, 80%, 65%)' }}
                                        onClick={() => handleDeleteCitizenUser(user._id)}
                                        title="Delete User"
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Admin Update Dialog / Modal */}
      {editingComplaint && (
        <div className="modal-overlay">
          <div className="card modal-content">
            <button className="modal-close" onClick={closeEditModal}><X size={20} /></button>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '16px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px', color: 'var(--color-secondary)' }}>
              {t('adminUpdateStatus')} ({editingComplaint.id})
            </h3>
            
            <div style={{ marginBottom: '20px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--color-border)', padding: '16px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Citizen Details</div>
              <div style={{ color: 'var(--color-text-main)', fontWeight: 700 }}>{editingComplaint.citizenName} ({editingComplaint.citizenPhone})</div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>{editingComplaint.citizenAddress}</div>
              
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', textTransform: 'uppercase', fontWeight: 600, marginTop: '12px' }}>Complaint Title</div>
              <div style={{ color: 'var(--color-text-main)', fontWeight: 600 }}>{editingComplaint.title}</div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '4px', whiteSpace: 'pre-line' }}>{editingComplaint.description}</div>
              
              {editingComplaint.imageUrl && (
                <div style={{ marginTop: '10px' }}>
                  <img src={`${BACKEND_URL}${editingComplaint.imageUrl}`} alt="Grievance Reference" style={{ maxWidth: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                </div>
              )}
            </div>

            <form onSubmit={handleUpdateComplaint}>
              <div className="form-group">
                <label>{t('statusLabel')} *</label>
                <select
                  required
                  className="form-control"
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                >
                  <option value="pending">Pending Review</option>
                  <option value="in_progress">Escalated & In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label>{t('adminRemarksLabel')}</label>
                <textarea
                  className="form-control"
                  placeholder={t('adminPlaceholderRemarks')}
                  value={updateRemarks}
                  onChange={(e) => setUpdateRemarks(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={closeEditModal}>Cancel</button>
                <button type="submit" disabled={updatingLoading} className="btn btn-primary">
                  {updatingLoading ? <Loader2 size={16} className="animate-spin" /> : t('adminSaveBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Section */}
      <footer className="footer">
        <div className="container footer-grid">
          <div className="footer-col">
            <h3 style={{ color: 'white' }}>{t('brandFullName')}</h3>
            <p style={{ marginTop: '16px', lineHeight: '1.7', fontSize: '0.9rem' }}>
              {t('footerDesc')}
            </p>
          </div>
          
          <div className="footer-col">
            <h3>{t('footerQuickLinks')}</h3>
            <ul className="footer-links" style={{ marginTop: '16px' }}>
              <li><a href="#home" onClick={(e) => { e.preventDefault(); setActiveTab('home'); }}>{t('navHome')}</a></li>
              <li><a href="#file" onClick={(e) => { e.preventDefault(); setActiveTab('complaints'); }}>{t('navFileComplaint')}</a></li>
              <li><a href="#track" onClick={(e) => { e.preventDefault(); setActiveTab('track'); }}>{t('navTrackStatus')}</a></li>
              <li><a href="#news" onClick={(e) => { e.preventDefault(); setActiveTab('news'); }}>{t('navNews')}</a></li>
              <li><a href="#events" onClick={(e) => { e.preventDefault(); setActiveTab('events'); }}>{t('navEvents')}</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t('footerContact')}</h3>
            <div className="footer-contact-info" style={{ marginTop: '16px' }}>
              <div className="footer-contact-item">
                <User size={16} style={{ color: 'var(--color-secondary)' }} />
                <span>{t('repName')}</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={16} style={{ color: 'var(--color-secondary)' }} />
                <span>{t('repPhone')}</span>
              </div>
              <div className="footer-contact-item">
                <Megaphone size={16} style={{ color: 'var(--color-secondary)' }} />
                <span>{t('repEmail')}</span>
              </div>
              <div className="footer-contact-item">
                <MapPin size={16} style={{ color: 'var(--color-secondary)' }} />
                <span>Marappalam Junction, Madukkarai, CBE</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <p>{t('footerRights')}</p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: 'var(--color-text-dim)' }}>Madukkarai Union Ward 3 & 4</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
