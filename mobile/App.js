import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
  Animated,
  Platform,
  SafeAreaView,
  StatusBar,
  Dimensions,
  PermissionsAndroid,
  Linking
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { translations } from './translations';

const { width } = Dimensions.get('window');

// TVK Colors Design System
const COLORS = {
  bg: '#140509',         // Very dark maroon/black
  card: '#1e0c12',       // Dark maroon card background
  cardBorder: '#361520', // Card borders
  primary: '#ffd700',    // Yellow/Gold accent
  secondary: '#a31d36',  // Deep Maroon
  text: '#ffffff',       // Primary white text
  textSecondary: '#d1d5db', // Gray secondary text
  success: '#10b981',    // Green
  warning: '#f59e0b',    // Orange
  info: '#3b82f6',       // Blue
  inputBg: '#281018',    // Input fields background
  inputBorder: '#4a1d2d' // Input fields border
};

// Initial Seed Data (Offline Fallbacks)
const INITIAL_NEWS = [
  {
    id: 'news_1',
    titleEn: 'TVK Marappalam Unit Distributes Free Educational Kits',
    titleTa: 'தமிழக வெற்றி கழகம் மரப்பாலம் சார்பில் இலவச கல்வி உபகரணங்கள் வழங்கல்',
    contentEn: 'To support local education, the TVK Marappalam branch distributed notebooks, bags, and writing materials to over 150 government school students in the Madukkarai union.',
    contentTa: 'மதுக்கரை ஒன்றியம் மரப்பாலம் பகுதியில் உள்ள அரசுப் பள்ளி மாணவர்கள் 150க்கும் மேற்பட்டோருக்கு தமிழக வெற்றி கழகத்தின் சார்பாக குறிப்பேடுகள், பைகள் மற்றும் எழுதுபொருட்கள் இலவசமாக வழங்கப்பட்டன.',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'news_2',
    titleEn: 'Rainwater Harvesting Awareness Campaign Conducted',
    titleTa: 'மழைநீர் சேகரிப்பு விழிப்புணர்வு பிரசாரம் நடைபெற்றது',
    contentEn: 'TVK volunteers visited households in Marappalam Village to create awareness about rainwater harvesting systems and water conservation techniques ahead of the monsoon season.',
    contentTa: 'மரப்பாலம் கிராமத்தில் பருவமழை தொடங்குவதற்கு முன்னதாக மழைநீர் சேகரிப்பு முறைகள் மற்றும் நீர் பாதுகாப்பு நுட்பங்கள் குறித்த விழிப்புணர்வை ஏற்படுத்த தவெக தன்னார்வலர்கள் வீடு வீடாகச் சென்று பிரசாரம் மேற்கொண்டனர்.',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'news_3',
    titleEn: 'Representations Submitted for Madukkarai Main Road Repairs',
    titleTa: 'மதுக்கரை பிரதான சாலை பழுதுபார்ப்பு குறித்து தவெக மனு சமர்ப்பிப்பு',
    contentEn: 'The local TVK delegation submitted a formal petition to the regional authorities highlighting the pothole issues on Madukkarai main road, demanding immediate resurfacing work.',
    contentTa: 'மதுக்கரை பிரதான சாலையில் உள்ள குழிகளால் ஏற்படும் விபத்துகளைத் தடுக்க, தார்ச்சாலை அமைக்கக் கோரி உள்ளூர் தவெக பிரதிநிதிகள் குழு சார்பில் அதிகாரிகளிடம் மனு அளிக்கப்பட்டது.',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_EVENTS = [
  {
    id: 'event_1',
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
    id: 'event_2',
    titleEn: 'Youth Leadership & Career Guidance Seminar',
    titleTa: 'இளைஞர் தலைமைத்துவம் மற்றும் தொழில் வழிகாட்டுதல் கருத்தரங்கு',
    date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    time: '10:00 AM - 01:00 PM',
    locationEn: 'TVK Madukkarai Union Office, Coimbatore',
    locationTa: 'தவெக மதுக்கரை ஒன்றிய அலுவலகம், கோயம்புத்தூர்',
    descriptionEn: 'Interactive career planning and skills development session for local college students and unemployed graduates. Guided by industry experts.',
    descriptionTa: 'உள்ளூர் கல்லூரி மாணவர்கள் மற்றும் வேலைவாய்ப்பற்ற பட்டதாரிகளுக்கான தொழில் திட்டமிடல் மற்றும் திறன் மேம்பாட்டு அமர்வு. துறை சார்ந்த வல்லுநர்கள் வழிகாட்டுவர்.'
  }
];

const INITIAL_REPRESENTATIVES = [
  {
    id: 'rep_1',
    nameEn: 'S. Anbarasan',
    nameTa: 'எஸ். அன்பரசன்',
    roleEn: 'Marappalam Ward Representative',
    roleTa: 'மரப்பாலம் கிளைத் தலைவர்',
    phone: '9894454321',
    email: 'anbarasan.tvk@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
  },
  {
    id: 'rep_2',
    nameEn: 'M. Senthil Kumar',
    nameTa: 'மு. செந்தில்குமார்',
    roleEn: 'Madhukkarai Union Coordinator',
    roleTa: 'மதுக்கரை ஒன்றிய ஒருங்கிணைப்பாளர்',
    phone: '9443367890',
    email: 'senthil.tvk.cbe@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
  },
  {
    id: 'rep_3',
    nameEn: 'R. Velusamy',
    nameTa: 'இரா. வேலுசாமி',
    roleEn: 'Coimbatore District Deputy Secretary',
    roleTa: 'கோவை மாவட்ட துணைச் செயலாளர்',
    phone: '9842212345',
    email: 'velusamy.tvk.cbe@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
  }
];

const INITIAL_REGISTERED_CITIZENS = [
  {
    _id: 'cit_1',
    name: 'செல்வம் (K. Selvam)',
    phone: '9843210987',
    email: 'selvam.marappalam@gmail.com',
    address: 'மரப்பாலம், வார்டு 4, மதுக்கரை',
    username: 'selvam123'
  },
  {
    _id: 'cit_2',
    name: 'கவிதா (M. Kavitha)',
    phone: '9789012345',
    email: 'kavitha.cbe@gmail.com',
    address: 'பாரதி நகர், மரப்பாலம், மதுக்கரை',
    username: 'kavitha99'
  },
  {
    _id: 'cit_3',
    name: 'முருகன் (P. Murugan)',
    phone: '9442156789',
    email: 'murugan.tvk@gmail.com',
    address: 'மெயின் ரோடு, மரப்பாலம்',
    username: 'murugan_m'
  }
];

// Presets for Mock Photo Attachment
const MOCK_PHOTOS = [
  {
    id: 'leakage',
    nameEn: 'Water Pipe Leakage',
    nameTa: 'குடிநீர் குழாய் கசிவு',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400'
  },
  {
    id: 'streetlight',
    nameEn: 'Broken Street Light',
    nameTa: 'தெருவிளக்கு பழுது',
    url: 'https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?w=400'
  },
  {
    id: 'road',
    nameEn: 'Damaged Pothole Road',
    nameTa: 'பழுதடைந்த தார்ச்சாலை',
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=400'
  }
];

export default function App() {
  const [lang, setLang] = useState('ta'); // Default to Tamil
  const t = translations[lang];

  const [activeTab, setActiveTab] = useState('home');
  const [serverUrl, setServerUrl] = useState('https://automotive-subsidiaries-camera-typical.trycloudflare.com'); // Live HTTPS Cloudflare Tunnel
  const [serverConnected, setServerConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  // Core Datastores
  const [news, setNews] = useState(INITIAL_NEWS);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [complaints, setComplaints] = useState([]);

  // Form State
  const [category, setCategory] = useState('');
  const [citizenName, setCitizenName] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');
  const [citizenAddress, setCitizenAddress] = useState('');
  const [description, setDescription] = useState('');
  const [attachedPhoto, setAttachedPhoto] = useState(null);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Tracking State
  const [searchId, setSearchId] = useState('');
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [trackSearched, setTrackSearched] = useState(false);

  // Admin State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [adminComplaints, setAdminComplaints] = useState([]);
  const [adminStats, setAdminStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
  const [adminFilter, setAdminFilter] = useState('all');
  const [selectedAdminComplaint, setSelectedAdminComplaint] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateRemarks, setUpdateRemarks] = useState('');

  const [showAddNewsModal, setShowAddNewsModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showCitizensModal, setShowCitizensModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newsTitleEn, setNewsTitleEn] = useState('');
  const [newsTitleTa, setNewsTitleTa] = useState('');
  const [newsContentEn, setNewsContentEn] = useState('');
  const [newsContentTa, setNewsContentTa] = useState('');
  const [eventTitleEn, setEventTitleEn] = useState('');
  const [eventTitleTa, setEventTitleTa] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocationEn, setEventLocationEn] = useState('');
  const [eventLocationTa, setEventLocationTa] = useState('');
  const [registeredCitizens, setRegisteredCitizens] = useState(INITIAL_REGISTERED_CITIZENS);

  // New Citizen User Creation fields (Admin)
  const [newCitizenName, setNewCitizenName] = useState('');
  const [newCitizenPhone, setNewCitizenPhone] = useState('');
  const [newCitizenEmail, setNewCitizenEmail] = useState('');
  const [newCitizenAddress, setNewCitizenAddress] = useState('');
  const [newCitizenUsername, setNewCitizenUsername] = useState('');
  const [newCitizenPassword, setNewCitizenPassword] = useState('');

  // TVK Representatives Management State
  const [representatives, setRepresentatives] = useState(INITIAL_REPRESENTATIVES);
  const [showRepsModal, setShowRepsModal] = useState(false);
  const [showAddRepModal, setShowAddRepModal] = useState(false);
  const [repNameEn, setRepNameEn] = useState('');
  const [repNameTa, setRepNameTa] = useState('');
  const [repRoleEn, setRepRoleEn] = useState('');
  const [repRoleTa, setRepRoleTa] = useState('');
  const [repPhone, setRepPhone] = useState('');
  const [repEmail, setRepEmail] = useState('');

  // Fade-in animation for page transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Citizen Auth State
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [userToken, setUserToken] = useState('');
  const [userAuthMode, setUserAuthMode] = useState('login'); // 'login' or 'register'

  // Citizen Login/Register fields
  const [userUsername, setUserUsername] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userConfirmPassword, setUserConfirmPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [citizenInfo, setCitizenInfo] = useState(null);

  // Handle User Citizen Login (Strictly Online Database)
  const handleUserLogin = async () => {
    if (!userUsername.trim() || !userPassword.trim()) {
      Alert.alert(t.invalidFormTitle || 'Error', t.fillAllFields || 'Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${serverUrl}/api/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Reminder': 'true'
        },
        body: JSON.stringify({ username: userUsername.trim().toLowerCase(), password: userPassword.trim() })
      });
      const data = await response.json();
      if (response.ok) {
        setUserToken(data.token);
        setCitizenInfo(data.user);
        setIsUserLoggedIn(true);
        // Prepopulate complaint form fields
        setCitizenName(data.user.name || '');
        setCitizenPhone(data.user.phone || '');
        setCitizenAddress(data.user.address || '');
        Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', t.loginSuccess || 'Login successful!');
      } else {
        Alert.alert(t.invalidFormTitle || 'Error', data.error || 'Invalid username or password.');
      }
    } catch (err) {
      console.error("Online login error", err);
      Alert.alert(
        lang === 'ta' ? 'இணைய சேவை பிழை' : 'Network Error',
        lang === 'ta' ? 'ஆன்லைன் தரவுத்தளத்துடன் இணைக்க முடியவில்லை. இணைய இணைப்பை சரிபார்க்கவும்.' : 'Unable to connect to the online MongoDB database. Please check your internet connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle User Citizen Register (Strictly Online Database)
  const handleUserRegister = async () => {
    if (!userName.trim() || !userPhone.trim() || !userEmail.trim() || !userAddress.trim() || !userUsername.trim() || !userPassword.trim()) {
      Alert.alert(t.invalidFormTitle || 'Error', t.fillAllFields || 'Please fill in all fields.');
      return;
    }
    if (userPassword !== userConfirmPassword) {
      Alert.alert(t.invalidFormTitle || 'Error', lang === 'ta' ? 'கடவுச்சொற்கள் பொருந்தவில்லை.' : 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${serverUrl}/api/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Reminder': 'true'
        },
        body: JSON.stringify({
          name: userName.trim(),
          phone: userPhone.trim(),
          email: userEmail.trim(),
          address: userAddress.trim(),
          username: userUsername.trim().toLowerCase(),
          password: userPassword.trim()
        })
      });
      const data = await response.json();
      if (response.ok) {
        setUserToken(data.token);
        setCitizenInfo(data.user);
        setIsUserLoggedIn(true);
        // Prepopulate complaint form fields
        setCitizenName(data.user.name || '');
        setCitizenPhone(data.user.phone || '');
        setCitizenAddress(data.user.address || '');
        Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', t.regSuccess || 'Registration successful!');
      } else {
        Alert.alert(t.invalidFormTitle || 'Error', data.error || 'Registration failed.');
      }
    } catch (err) {
      console.error("Online registration error", err);
      Alert.alert(
        lang === 'ta' ? 'இணைய சேவை பிழை' : 'Network Error',
        lang === 'ta' ? 'ஆன்லைன் தரவுத்தளத்தில் பதிவு செய்ய முடியவில்லை. இணைய இணைப்பை சரிபார்க்கவும்.' : 'Unable to register in the online MongoDB database. Please check your internet connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Check connection to Express backend with multi-URL fallback
  const checkConnection = async (urlToTest) => {
    const candidateUrls = [
      urlToTest,
      'https://automobile-diploma-dodge-better.trycloudflare.com',
      'http://10.236.203.138:5000',
      'http://10.0.2.2:5000',
      'http://localhost:5000',
      'https://tvk-marappalam-api.onrender.com'
    ].filter(Boolean);

    for (const testUrl of candidateUrls) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${testUrl}/api/news`, {
          signal: controller.signal,
          headers: { 'Bypass-Tunnel-Reminder': 'true' }
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          setServerUrl(testUrl);
          setServerConnected(true);
          console.log(`Connected to TVK server at: ${testUrl}`);
          return true;
        }
      } catch (e) {
        // try next URL
      }
    }

    setServerConnected(false);
    console.log("TVK server unreachable, running in standalone/offline mode.");
    return false;
  };

  useEffect(() => {
    // Attempt connection on startup
    checkConnection(serverUrl);
  }, []);

  // Fetch online data if connected, otherwise load local
  const fetchData = async () => {
    if (!serverConnected) return;
    try {
      const resNews = await fetch(`${serverUrl}/api/news`, { headers: { 'Bypass-Tunnel-Reminder': 'true' } });
      if (resNews.ok) {
        const newsData = await resNews.json();
        setNews(newsData);
      }
      const resEvents = await fetch(`${serverUrl}/api/events`, { headers: { 'Bypass-Tunnel-Reminder': 'true' } });
      if (resEvents.ok) {
        const eventsData = await resEvents.json();
        setEvents(eventsData);
      }
    } catch (e) {
      console.log("Failed to fetch fresh data from server", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [serverConnected]);

  // Tab switching animation
  const switchTab = (tab) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true
    }).start(() => {
      setActiveTab(tab);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true
      }).start();
    });
  };

  // Request Camera Permission on Android
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: t.cameraPermissionError || 'Camera Permission',
            message: t.cameraPermissionMsg || 'App needs access to your camera to take photos.',
            buttonNeutral: lang === 'ta' ? 'பின்னர் கேட்கவும்' : 'Ask Me Later',
            buttonNegative: lang === 'ta' ? 'ரத்து' : 'Cancel',
            buttonPositive: lang === 'ta' ? 'சரி' : 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // Launch device camera to capture photo
  const handleTakePhoto = async () => {
    try {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        Alert.alert(t.cameraPermissionError || 'Permission Denied', t.cameraPermissionMsg || 'Camera permission required');
        return;
      }

      const options = {
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
        quality: 0.8,
      };

      launchCamera(options, (response) => {
        if (response.didCancel) {
          console.log('User cancelled camera picker');
        } else if (response.errorCode || response.errorMessage) {
          console.warn('Camera launch error:', response.errorCode, response.errorMessage);
          Alert.alert(
            lang === 'ta' ? 'கேமரா சேவை பிழை' : 'Camera Service Error',
            lang === 'ta'
              ? 'எமுலேட்டரில் கேமரா திறக்க முடியவில்லை. மாதிரி படத்தെയோ அல்லது கேலரியையோ தேர்ந்தெடுக்கவும்.'
              : 'Unable to open camera hardware on emulator/device. Please pick from Gallery or Preset Photos.',
            [
              { text: lang === 'ta' ? 'கேலரி' : 'Gallery', onPress: () => handleChooseGallery() },
              {
                text: lang === 'ta' ? 'மாதிரி படம்' : 'Preset Photo',
                onPress: () => {
                  setAttachedPhoto(MOCK_PHOTOS[0]);
                  setShowPhotoModal(false);
                }
              },
              { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' }
            ]
          );
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          setAttachedPhoto({
            id: 'camera_' + Date.now(),
            nameEn: asset.fileName || 'Camera Photo',
            nameTa: 'கேமரா புகைப்படம்',
            url: asset.uri,
            fileName: asset.fileName || 'photo.jpg',
            type: asset.type || 'image/jpeg'
          });
          setShowPhotoModal(false);
        }
      });
    } catch (err) {
      console.error('Camera exception:', err);
      Alert.alert(
        lang === 'ta' ? 'கேமரா பிழை' : 'Camera Error',
        lang === 'ta' ? 'மாதிரி புகைப்படத்தை தேர்ந்தெடுக்கவும்.' : 'Please choose a preset photo or upload from gallery.'
      );
    }
  };

  // Launch device photo library to choose photo
  const handleChooseGallery = () => {
    try {
      const options = {
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
        quality: 0.8,
      };

      launchImageLibrary(options, (response) => {
        if (response.didCancel) {
          console.log('User cancelled gallery picker');
        } else if (response.errorCode || response.errorMessage) {
          console.warn('Gallery launch error:', response.errorCode, response.errorMessage);
          Alert.alert(
            lang === 'ta' ? 'கேலரி பிழை' : 'Gallery Error',
            lang === 'ta' ? 'கேலரியை திறக்க முடியவில்லை.' : 'Unable to access photo gallery.'
          );
        } else if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          setAttachedPhoto({
            id: 'gallery_' + Date.now(),
            nameEn: asset.fileName || 'Gallery Photo',
            nameTa: 'கேலரி புகைப்படம்',
            url: asset.uri,
            fileName: asset.fileName || 'photo.jpg',
            type: asset.type || 'image/jpeg'
          });
          setShowPhotoModal(false);
        }
      });
    } catch (err) {
      console.error('Gallery exception:', err);
    }
  };

  // Submit Complaint (Strictly Online Database)
  const handleFileComplaint = async () => {
    if (!category || !citizenName || citizenPhone.length < 10 || !citizenAddress || !description) {
      Alert.alert(t.invalidFormTitle, t.invalidFormMsg);
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('title', `${category} grievance in Marappalam`);
      formData.append('citizenName', citizenName);
      formData.append('citizenPhone', citizenPhone);
      formData.append('citizenAddress', citizenAddress);
      formData.append('description', description);

      if (attachedPhoto) {
        if (attachedPhoto.url.startsWith('http')) {
          formData.append('imageUrl', attachedPhoto.url);
        } else {
          formData.append('image', {
            uri: attachedPhoto.url,
            name: `${attachedPhoto.id}.jpg`,
            type: 'image/jpeg'
          });
        }
      }

      const res = await fetch(`${serverUrl}/api/complaints`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          'Bypass-Tunnel-Reminder': 'true'
        }
      });

      if (res.ok) {
        const data = await res.json();
        const complaintId = data.complaint?.id || data.id || '';
        Alert.alert(
          t.successTitle,
          `${t.successMsg}\n\n${complaintId}`,
          [{
            text: t.okBtn, onPress: () => {
              setSearchId(complaintId);
              clearForm();
              switchTab('track');
              handleTrackComplaint(complaintId);
            }
          }]
        );
      } else {
        const errData = await res.json().catch(() => ({}));
        Alert.alert("Submission Error", errData.error || "Failed to submit grievance to online database.");
      }
    } catch (e) {
      console.error("Complaint submission error", e);
      Alert.alert(
        lang === 'ta' ? 'இணைய சேவை பிழை' : 'Network Error',
        lang === 'ta' ? 'ஆன்லைன் தரவுத்தளத்தில் புகாரை சேமிக்க முடியவில்லை. இணைய இணைப்பை சரிபார்க்கவும்.' : 'Unable to submit grievance to online MongoDB database. Please check internet connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setCategory('');
    setCitizenName('');
    setCitizenPhone('');
    setCitizenAddress('');
    setDescription('');
    setAttachedPhoto(null);
    setLoading(false);
  };

  // Track Complaint (Strictly Online Database)
  const handleTrackComplaint = async (forceId) => {
    const idToSearch = forceId || searchId;
    if (!idToSearch) {
      Alert.alert(t.invalidIdTitle, t.invalidIdMsg);
      return;
    }

    setLoading(true);
    setTrackSearched(true);

    try {
      const res = await fetch(`${serverUrl}/api/complaints/${idToSearch.trim().toUpperCase()}`, {
        headers: { 'Bypass-Tunnel-Reminder': 'true' }
      });
      if (res.ok) {
        const data = await res.json();
        setTrackedComplaint(data);
      } else {
        setTrackedComplaint(null);
        Alert.alert("Not Found", lang === 'ta' ? 'தரவுத்தளத்தில் புகார் காணப்படவில்லை.' : 'Grievance not found in online database.');
      }
    } catch (e) {
      console.error("Tracking error", e);
      setTrackedComplaint(null);
      Alert.alert(
        lang === 'ta' ? 'இணைய சேவை பிழை' : 'Network Error',
        lang === 'ta' ? 'ஆன்லைன் தரவுத்தளத்தை அணுக முடியவில்லை.' : 'Unable to query online MongoDB database. Please check internet connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Admin Actions
  const handleAdminLogin = async () => {
    if (!adminUsername || !adminPassword) {
      Alert.alert(t.invalidFormTitle, t.invalidFormMsg);
      return;
    }

    setLoading(true);

    if (serverConnected) {
      try {
        const res = await fetch(`${serverUrl}/api/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Bypass-Tunnel-Reminder': 'true' },
          body: JSON.stringify({ username: adminUsername, password: adminPassword })
        });
        if (res.ok) {
          const data = await res.json();
          setAdminToken(data.token);
          setIsAdminLoggedIn(true);
          fetchAdminDashboard(data.token);
        } else {
          Alert.alert("Login Failed", t.invalidLogin);
        }
      } catch (e) {
        // Fallback admin login
        fallbackAdminLogin();
      }
    } else {
      fallbackAdminLogin();
    }
    setLoading(false);
  };

  const fallbackAdminLogin = () => {
    if (adminUsername === 'admin' && (adminPassword === 'tvkmarappalam2026' || adminPassword === 'admin123')) {
      setIsAdminLoggedIn(true);
      setAdminToken('mock-session-token');
      // Load local complaints
      setAdminComplaints(complaints);
      updateLocalAdminStats(complaints);
    } else {
      Alert.alert("Login Failed", t.invalidLogin);
    }
  };

  const updateLocalAdminStats = (list) => {
    const total = list.length;
    const pending = list.filter(c => c.status === 'pending').length;
    const in_progress = list.filter(c => c.status === 'in_progress').length;
    const resolved = list.filter(c => c.status === 'resolved').length;
    setAdminStats({ total, pending, in_progress, resolved });
  };

  const fetchAdminDashboard = async (token) => {
    try {
      const resStats = await fetch(`${serverUrl}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Bypass-Tunnel-Reminder': 'true' }
      });
      if (resStats.ok) {
        const stats = await resStats.json();
        setAdminStats(stats);
      }

      const resComplaints = await fetch(`${serverUrl}/api/admin/complaints`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Bypass-Tunnel-Reminder': 'true' }
      });
      if (resComplaints.ok) {
        const list = await resComplaints.json();
        setAdminComplaints(list);
      }
    } catch (e) {
      console.log("Failed to load online admin dashboard", e);
    }
  };

  const handleUpdateComplaintStatus = async () => {
    if (!selectedAdminComplaint || !updateStatus) return;

    setLoading(true);

    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        const res = await fetch(`${serverUrl}/api/admin/complaints/${selectedAdminComplaint.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          },
          body: JSON.stringify({ status: updateStatus, remarks: updateRemarks })
        });

        if (res.ok) {
          const updated = await res.json();
          Alert.alert("Success", t.updateSuccess);
          // Refresh
          fetchAdminDashboard(adminToken);
          setSelectedAdminComplaint(null);
        } else {
          Alert.alert("Failed", "Could not save update on server.");
        }
      } catch (e) {
        console.log("Error updating on server, applying locally", e);
        applyLocalUpdate();
      }
    } else {
      applyLocalUpdate();
    }
    setLoading(false);
  };

  const applyLocalUpdate = () => {
    const updatedList = complaints.map(c => {
      if (c.id === selectedAdminComplaint.id) {
        return {
          ...c,
          status: updateStatus,
          remarks: updateRemarks,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    setComplaints(updatedList);
    setAdminComplaints(updatedList);
    updateLocalAdminStats(updatedList);
    Alert.alert("Success", `${t.updateSuccess} (Offline simulation)`);
    setSelectedAdminComplaint(null);
  };

  // Admin Action Controls: Add News Announcement
  const handlePublishNews = async () => {
    if (!newsTitleEn.trim() || !newsTitleTa.trim() || !newsContentEn.trim() || !newsContentTa.trim()) {
      Alert.alert(t.invalidFormTitle, t.fillAllFields);
      return;
    }
    setLoading(true);
    const newNewsItem = {
      id: 'news_' + Date.now(),
      titleEn: newsTitleEn.trim(),
      titleTa: newsTitleTa.trim(),
      contentEn: newsContentEn.trim(),
      contentTa: newsContentTa.trim(),
      date: new Date().toLocaleDateString(),
      imageUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=500'
    };

    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        await fetch(`${serverUrl}/api/admin/news`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          },
          body: JSON.stringify(newNewsItem)
        });
      } catch (e) {
        console.error("Publish news server error", e);
      }
    }

    setNews([newNewsItem, ...news]);
    setShowAddNewsModal(false);
    setNewsTitleEn('');
    setNewsTitleTa('');
    setNewsContentEn('');
    setNewsContentTa('');
    setLoading(false);
    Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', lang === 'ta' ? 'செய்தி வெளியிடப்பட்டது!' : 'News published successfully!');
  };

  // Admin Action Controls: Create Public Event
  const handleCreateEvent = async () => {
    if (!eventTitleEn.trim() || !eventTitleTa.trim() || !eventDate.trim() || !eventLocationEn.trim() || !eventLocationTa.trim()) {
      Alert.alert(t.invalidFormTitle, t.fillAllFields);
      return;
    }
    setLoading(true);
    const newEventItem = {
      id: 'evt_' + Date.now(),
      titleEn: eventTitleEn.trim(),
      titleTa: eventTitleTa.trim(),
      date: eventDate.trim(),
      time: '10:00 AM',
      locationEn: eventLocationEn.trim(),
      locationTa: eventLocationTa.trim(),
      descriptionEn: 'Community event organized by TVK Marappalam branch.',
      descriptionTa: 'தவெக மரப்பாலம் கிளை சார்பில் நடைபெறும் மக்கள் நல நிகழ்ச்சி.'
    };

    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        await fetch(`${serverUrl}/api/admin/events`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          },
          body: JSON.stringify(newEventItem)
        });
      } catch (e) {
        console.error("Create event server error", e);
      }
    }

    setEvents([newEventItem, ...events]);
    setShowAddEventModal(false);
    setEventTitleEn('');
    setEventTitleTa('');
    setEventDate('');
    setEventLocationEn('');
    setEventLocationTa('');
    setLoading(false);
    Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', lang === 'ta' ? 'நிகழ்ச்சி சேர்க்கப்பட்டது!' : 'Event scheduled successfully!');
  };

  // Admin Action Controls: Fetch Citizen Registry
  const handleFetchCitizens = async () => {
    setLoading(true);
    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        const res = await fetch(`${serverUrl}/api/admin/users/citizens`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          }
        });
        if (res.ok) {
          const list = await res.json();
          setRegisteredCitizens(list);
        }
      } catch (e) {
        console.error("Fetch citizens error", e);
      }
    }
    setLoading(false);
    setShowCitizensModal(true);
  };

  // Admin Action Controls: Delete Complaint
  const handleDeleteComplaint = async (complaintId) => {
    Alert.alert(
      lang === 'ta' ? 'நீக்க உறுதி செய்' : 'Confirm Delete',
      lang === 'ta' ? 'இந்த புகாரை நீக்க விரும்புகிறீர்களா?' : 'Are you sure you want to delete this grievance?',
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: lang === 'ta' ? 'நீக்கு' : 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token') {
              try {
                await fetch(`${serverUrl}/api/admin/complaints/${complaintId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete complaint server error", e);
              }
            }
            const updated = adminComplaints.filter(c => c.id !== complaintId);
            setAdminComplaints(updated);
            updateLocalAdminStats(updated);
            setSelectedAdminComplaint(null);
          }
        }
      ]
    );
  };

  // Admin Action Controls: Add Citizen User
  const handleAddCitizenUser = async () => {
    if (!newCitizenName || !newCitizenPhone || !newCitizenUsername || !newCitizenPassword) {
      Alert.alert(t.invalidIdTitle, t.fillAllFields);
      return;
    }
    setLoading(true);
    const newUser = {
      _id: 'user_' + Date.now(),
      name: newCitizenName,
      phone: newCitizenPhone,
      email: newCitizenEmail || 'citizen@tvk.org',
      address: newCitizenAddress || 'Marappalam, Ward 4',
      username: newCitizenUsername,
      password: newCitizenPassword
    };

    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        await fetch(`${serverUrl}/api/users/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Bypass-Tunnel-Reminder': 'true'
          },
          body: JSON.stringify({
            name: newCitizenName,
            phone: newCitizenPhone,
            email: newCitizenEmail || 'citizen@tvk.org',
            address: newCitizenAddress || 'Marappalam, Ward 4',
            username: newCitizenUsername,
            password: newCitizenPassword
          })
        });
      } catch (e) {
        console.error("Server register citizen error", e);
      }
    }
    setRegisteredCitizens(prev => [newUser, ...prev]);
    setLoading(false);
    setShowAddUserModal(false);
    setNewCitizenName('');
    setNewCitizenPhone('');
    setNewCitizenEmail('');
    setNewCitizenAddress('');
    setNewCitizenUsername('');
    setNewCitizenPassword('');
    Alert.alert(t.successTitle, t.userAddedSuccess);
  };

  // Admin Action Controls: Delete Citizen User
  const handleDeleteCitizenUser = async (userId) => {
    Alert.alert(
      t.deleteUserBtn,
      t.confirmDeleteUser,
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: t.deleteBtn,
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token') {
              try {
                await fetch(`${serverUrl}/api/admin/users/citizens/${userId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete citizen error", e);
              }
            }
            setRegisteredCitizens(prev => prev.filter(u => (u._id || u.id) !== userId));
            Alert.alert(t.successTitle, t.userDeletedSuccess);
          }
        }
      ]
    );
  };

  // Admin Action Controls: Delete News
  const handleDeleteNews = async (newsId) => {
    Alert.alert(
      t.deleteNewsBtn,
      lang === 'ta' ? 'இந்த செய்தியை நீக்க விரும்புகிறீர்களா?' : 'Are you sure you want to delete this news item?',
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: t.deleteBtn,
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token') {
              try {
                await fetch(`${serverUrl}/api/admin/news/${newsId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete news error", e);
              }
            }
            setNews(prev => prev.filter(n => (n.id || n._id) !== newsId));
            Alert.alert(t.successTitle, t.newsDeletedSuccess);
          }
        }
      ]
    );
  };

  // Admin Action Controls: Delete Event
  const handleDeleteEvent = async (eventId) => {
    Alert.alert(
      t.deleteEventBtn,
      lang === 'ta' ? 'இந்த நிகழ்ச்சியை நீக்க விரும்புகிறீர்களா?' : 'Are you sure you want to delete this event?',
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: t.deleteBtn,
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token') {
              try {
                await fetch(`${serverUrl}/api/admin/events/${eventId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete event error", e);
              }
            }
            setEvents(prev => prev.filter(ev => (ev.id || ev._id) !== eventId));
            Alert.alert(t.successTitle, t.eventDeletedSuccess);
          }
        }
      ]
    );
  };

  // Admin Action Controls: Delete All Complaints (Purge All)
  const handleDeleteAllComplaints = () => {
    Alert.alert(
      lang === 'ta' ? 'அனைத்து புகார்களையும் நீக்கு' : 'Delete All Complaints',
      lang === 'ta' ? 'நிர்வாக பேனலில் உள்ள அனைத்து புகார்களையும் நீக்க விரும்புகிறீர்களா? இந்த செயலை ரத்து செய்ய முடியாது.' : 'Are you sure you want to delete ALL complaints in the Admin panel? This action cannot be undone.',
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: lang === 'ta' ? 'அனைத்தையும் நீக்கு' : 'Delete All',
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token') {
              try {
                await fetch(`${serverUrl}/api/admin/complaints`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete all complaints error", e);
              }
            }
            setAdminComplaints([]);
            setComplaints([]);
            updateLocalAdminStats([]);
            setSelectedAdminComplaint(null);
            Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', lang === 'ta' ? 'அனைத்து புகார்களும வெற்றிகரமாக நீக்கப்பட்டன.' : 'All complaints deleted successfully.');
          }
        }
      ]
    );
  };

  // Admin Action Controls: Fetch & View TVK Representatives
  const handleFetchRepresentatives = async () => {
    setShowRepsModal(true);
    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        const res = await fetch(`${serverUrl}/api/admin/leaders`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setRepresentatives(data);
          }
        }
      } catch (e) {
        console.error("Fetch leaders error", e);
      }
    }
  };

  // Admin Action Controls: Delete TVK Representative
  const handleDeleteRepresentative = (repId) => {
    Alert.alert(
      lang === 'ta' ? 'நிர்வாகியை நீக்கு' : 'Delete Representative',
      lang === 'ta' ? 'இந்த தவெக நிர்வாகியை நீக்க விரும்புகிறீர்களா?' : 'Are you sure you want to delete this TVK Representative?',
      [
        { text: lang === 'ta' ? 'ரத்து' : 'Cancel', style: 'cancel' },
        {
          text: lang === 'ta' ? 'நீக்கு' : 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (serverConnected && adminToken !== 'mock-session-token' && repId && !repId.toString().startsWith('rep_')) {
              try {
                await fetch(`${serverUrl}/api/admin/leaders/${repId}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Bypass-Tunnel-Reminder': 'true'
                  }
                });
              } catch (e) {
                console.error("Delete leader error", e);
              }
            }
            setRepresentatives(prev => prev.filter(r => (r.id || r._id) !== repId));
            Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', lang === 'ta' ? 'தவெக நிர்வாகி நீக்கப்பட்டார்.' : 'TVK Representative deleted successfully.');
          }
        }
      ]
    );
  };

  // Admin Action Controls: Add TVK Representative
  const handleAddRepresentative = async () => {
    if (!repNameTa.trim() && !repNameEn.trim()) {
      Alert.alert(lang === 'ta' ? 'பிழை' : 'Error', lang === 'ta' ? 'நிர்வாகி பெயரை உள்ளிடவும்.' : 'Please enter representative name.');
      return;
    }
    if (!repRoleTa.trim() && !repRoleEn.trim()) {
      Alert.alert(lang === 'ta' ? 'பிழை' : 'Error', lang === 'ta' ? 'நிர்வாகி பொறுப்பை உள்ளிடவும்.' : 'Please enter representative role.');
      return;
    }

    setLoading(true);
    const newRepData = {
      nameTa: repNameTa.trim() || repNameEn.trim(),
      nameEn: repNameEn.trim() || repNameTa.trim(),
      roleTa: repRoleTa.trim() || repRoleEn.trim(),
      roleEn: repRoleEn.trim() || repRoleTa.trim(),
      phone: repPhone.trim() || '9876543210',
      email: repEmail.trim() || 'representative@tvk.org',
      ward: 'Marappalam Union',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    };

    if (serverConnected && adminToken !== 'mock-session-token') {
      try {
        const res = await fetch(`${serverUrl}/api/admin/leaders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`,
            'Bypass-Tunnel-Reminder': 'true'
          },
          body: JSON.stringify(newRepData)
        });
        if (res.ok) {
          const created = await res.json();
          setRepresentatives(prev => [created, ...prev]);
        } else {
          setRepresentatives(prev => [{ ...newRepData, id: 'rep_' + Date.now() }, ...prev]);
        }
      } catch (e) {
        setRepresentatives(prev => [{ ...newRepData, id: 'rep_' + Date.now() }, ...prev]);
      }
    } else {
      setRepresentatives(prev => [{ ...newRepData, id: 'rep_' + Date.now() }, ...prev]);
    }

    setRepNameTa('');
    setRepNameEn('');
    setRepRoleTa('');
    setRepRoleEn('');
    setRepPhone('');
    setRepEmail('');
    setShowAddRepModal(false);
    setLoading(false);
    Alert.alert(lang === 'ta' ? 'வெற்றி' : 'Success', lang === 'ta' ? 'புதிய தவெக நிர்வாகி வெற்றிகரமாக சேர்க்கப்பட்டார்.' : 'TVK Representative added successfully.');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return COLORS.warning;
      case 'in_progress': return COLORS.info;
      case 'resolved': return COLORS.success;
      default: return COLORS.textSecondary;
    }
  };

  const getCategoryTranslation = (cat) => {
    if (!cat) return '';
    let key = '';
    switch (cat) {
      case 'Water Supply': key = 'catWater'; break;
      case 'Electricity': key = 'catElectricity'; break;
      case 'Street Lights': key = 'catStreetlight'; break;
      case 'Roads & Drainage': key = 'catRoads'; break;
      case 'Garbage & Waste':
      case 'Garbage': key = 'catGarbage'; break;
      case 'General': key = 'catGeneral'; break;
      default:
        const match = Object.keys(translations.en).find(k => translations.en[k] === cat);
        if (match) key = match;
    }
    if (key && translations[lang][key]) {
      return translations[lang][key];
    }
    return cat;
  };

  const resolveImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${serverUrl}${url}`;
  };

  // UI Renders
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* 1. Header Navigation Bar */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <View style={styles.tvkFlagEmblem}>
            <View style={styles.flagYellow} />
            <View style={styles.flagRed} />
          </View>
          <View>
            <Text style={styles.appTitleText}>{t.appTitle}</Text>
            <View style={styles.locationIndicator}>
              <Ionicons name="location-sharp" size={10} color={COLORS.primary} />
              <Text style={styles.locationText}>{lang === 'ta' ? 'மதுக்கரை - மரப்பாலம்' : 'Madhukkarai - Marappalam'}</Text>
            </View>
          </View>
        </View>

        {/* Bilingual Selector & Connection Badge */}
        <View style={styles.headerRight}>
          <View style={[styles.connBadge, { backgroundColor: serverConnected ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)' }]}>
            <View style={[styles.connDot, { backgroundColor: serverConnected ? COLORS.success : COLORS.warning }]} />
            <Text style={[styles.connText, { color: serverConnected ? COLORS.success : COLORS.warning }]}>
              {serverConnected ? 'ONLINE' : 'OFFLINE'}
            </Text>
          </View>
          <TouchableOpacity style={styles.langBtn} onPress={() => setLang(lang === 'en' ? 'ta' : 'en')}>
            <Text style={styles.langBtnText}>{t.switchLanguage}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Connection Config Drawer (Small UI utility) */}
      <View style={styles.connectionDrawer}>
        <Ionicons name="settings-outline" size={12} color={COLORS.textSecondary} />
        <Text style={styles.drawerText}>{lang === 'ta' ? 'சேவையகம்:' : 'Server:'}</Text>
        <TextInput
          style={styles.drawerInput}
          value={serverUrl}
          onChangeText={(val) => {
            setServerUrl(val);
            checkConnection(val);
          }}
          placeholder="http://localhost:5000"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />
        <TouchableOpacity style={styles.refreshBtn} onPress={() => checkConnection(serverUrl)}>
          <Ionicons name="sync" size={11} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* 2. Main Content Space */}
      <Animated.View style={[styles.mainContent, { opacity: fadeAnim }]}>
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

          {/* CITIZEN GATEWAY CHECK */}
          {activeTab !== 'admin' && !isUserLoggedIn && !isAdminLoggedIn ? (
            <View style={styles.authContainer}>
              <View style={styles.authCard}>
                <Text style={styles.authTitle}>
                  {userAuthMode === 'login' ? t.userLoginTitle : t.userRegisterTitle}
                </Text>

                {userAuthMode === 'register' ? (
                  <>
                    <Text style={styles.inputLabel}>{t.nameLabel}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder={t.namePlaceholder}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      value={userName}
                      onChangeText={setUserName}
                    />

                    <Text style={styles.inputLabel}>{t.phoneLabel}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder={t.phonePlaceholder}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      keyboardType="phone-pad"
                      value={userPhone}
                      onChangeText={setUserPhone}
                    />

                    <Text style={styles.inputLabel}>{lang === 'ta' ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="E.g., citizen@tvk.org"
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      keyboardType="email-address"
                      value={userEmail}
                      onChangeText={setUserEmail}
                    />

                    <Text style={styles.inputLabel}>{t.addressLabel}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder={t.addressPlaceholder}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      value={userAddress}
                      onChangeText={setUserAddress}
                    />
                  </>
                ) : null}

                <Text style={styles.inputLabel}>{t.usernameLabel}</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="E.g., surya123"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  autoCapitalize="none"
                  value={userUsername}
                  onChangeText={setUserUsername}
                />

                <Text style={styles.inputLabel}>{t.passwordLabel}</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder={t.passwordLabel}
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  secureTextEntry
                  value={userPassword}
                  onChangeText={setUserPassword}
                />

                {userAuthMode === 'register' ? (
                  <>
                    <Text style={styles.inputLabel}>{lang === 'ta' ? 'கடவுச்சொல்லை உறுதிப்படுத்தவும்' : 'Confirm Password'}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder={lang === 'ta' ? 'கடவுச்சொல்லை மீண்டும் உள்ளிடவும்' : 'Re-enter password'}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      secureTextEntry
                      value={userConfirmPassword}
                      onChangeText={setUserConfirmPassword}
                    />
                  </>
                ) : null}

                <TouchableOpacity
                  style={[styles.submitButton, { marginTop: 15 }]}
                  onPress={userAuthMode === 'login' ? handleUserLogin : handleUserRegister}
                >
                  {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : <Text style={styles.submitButtonText}>{userAuthMode === 'login' ? t.btnUserLogin : t.btnUserRegister}</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.authToggleBtn}
                  onPress={() => {
                    setUserAuthMode(userAuthMode === 'login' ? 'register' : 'login');
                    setUserUsername('');
                    setUserPassword('');
                    setUserConfirmPassword('');
                  }}
                >
                  <Text style={styles.authToggleText}>
                    {userAuthMode === 'login' ? t.toggleUserRegister : t.toggleUserLogin}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.submitButton, { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.primary, marginTop: 10 }]}
                  onPress={() => {
                    setIsUserLoggedIn(true);
                    setCitizenName('Local Resident');
                    setCitizenPhone('9876543210');
                    setCitizenAddress('Marappalam Village');
                  }}
                >
                  <Text style={[styles.submitButtonText, { color: COLORS.primary }]}>
                    {lang === 'ta' ? 'ஆஃப்லைனில் தொடரவும் (உள்நுழைவை தவிர்க்க)' : 'Skip & Continue Offline'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              {/* TAB: HOME */}
              {activeTab === 'home' && (
                <View>
                  {/* Hero welcome board */}
                  <View style={styles.heroCard}>
                    <Image
                      source={{ uri: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600' }}
                      style={styles.heroImage}
                      opacity={0.15}
                    />
                    <View style={styles.heroOverlay}>
                      <Text style={styles.heroSubtitle}>{t.locationLabel}</Text>
                      <Text style={styles.heroTitle}>{t.welcomeMsg}</Text>
                      <View style={styles.divider} />
                      <Text style={styles.heroQuote}>
                        {lang === 'ta'
                          ? '"மக்களுக்காக மக்கள் பணி - தவெக பேரியக்கம்"'
                          : '"People\'s service for the people - TVK Movement"'}
                      </Text>
                    </View>
                  </View>

                  {/* Village stats counters */}
                  <Text style={styles.sectionHeader}>{t.statsTitle}</Text>
                  <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                      <Ionicons name="chatbubbles-outline" size={24} color={COLORS.primary} />
                      <Text style={styles.statNumber}>{serverConnected ? adminStats.total : complaints.length}</Text>
                      <Text style={styles.statLabel}>{t.statsComplaints}</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.success} />
                      <Text style={styles.statNumber}>
                        {serverConnected
                          ? adminStats.resolved
                          : complaints.filter(c => c.status === 'resolved').length + 1}
                      </Text>
                      <Text style={styles.statLabel}>{t.statsResolved}</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Ionicons name="calendar-outline" size={24} color={COLORS.info} />
                      <Text style={styles.statNumber}>{events.length}</Text>
                      <Text style={styles.statLabel}>{t.statsEvents}</Text>
                    </View>
                  </View>

                  {/* News horizontal scroll */}
                  <Text style={styles.sectionHeader}>{t.newsSection}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                    {news.map((item) => (
                      <View key={item.id || item._id} style={styles.newsCard}>
                        <View style={styles.cardHeaderStrip}>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="megaphone-sharp" size={16} color={COLORS.primary} />
                            <Text style={styles.dateText}>{new Date(item.createdAt || Date.now()).toLocaleDateString()}</Text>
                          </View>
                          {isAdminLoggedIn && (
                            <TouchableOpacity onPress={() => handleDeleteNews(item.id || item._id)} style={{ padding: 2 }}>
                              <Ionicons name="trash-outline" size={16} color="#ef4444" />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={styles.newsTitle}>{lang === 'ta' ? item.titleTa : item.titleEn}</Text>
                        <Text style={styles.newsContent} numberOfLines={3}>
                          {lang === 'ta' ? item.contentTa : item.contentEn}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>

                  {/* Events list */}
                  <Text style={styles.sectionHeader}>{t.eventsSection}</Text>
                  {events.map((event) => (
                    <View key={event.id || event._id} style={styles.eventCard}>
                      <View style={styles.eventDateBadge}>
                        <Text style={styles.eventDateDay}>{(event.date || '2026-10-25').split('-')[2] || '25'}</Text>
                        <Text style={styles.eventDateMonth}>
                          {new Date(event.date || '2026-10-25').toLocaleString('default', { month: 'short' })}
                        </Text>
                      </View>
                      <View style={styles.eventDetails}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Text style={[styles.eventTitle, { flex: 1 }]}>{lang === 'ta' ? event.titleTa : event.titleEn}</Text>
                          {isAdminLoggedIn && (
                            <TouchableOpacity onPress={() => handleDeleteEvent(event.id || event._id)} style={{ padding: 2, marginLeft: 6 }}>
                              <Ionicons name="trash-outline" size={16} color="#ef4444" />
                            </TouchableOpacity>
                          )}
                        </View>
                        <View style={styles.eventMetaRow}>
                          <Ionicons name="time-outline" size={12} color={COLORS.primary} />
                          <Text style={styles.eventMetaText}>{event.time}</Text>
                        </View>
                        <View style={styles.eventMetaRow}>
                          <Ionicons name="location-outline" size={12} color={COLORS.primary} />
                          <Text style={styles.eventMetaText} numberOfLines={1}>
                            {lang === 'ta' ? event.locationTa : event.locationEn}
                          </Text>
                        </View>
                        <Text style={styles.eventDesc} numberOfLines={2}>
                          {lang === 'ta' ? event.descriptionTa : event.descriptionEn}
                        </Text>
                      </View>
                    </View>
                  ))}

                  {/* Representatives directory */}
                  <Text style={styles.sectionHeader}>{t.representativesSection}</Text>
                  {representatives.map((rep, idx) => (
                    <View key={rep.id || rep._id || idx} style={styles.repCard}>
                      <Image source={{ uri: rep.avatar || rep.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }} style={styles.repAvatar} />
                      <View style={styles.repInfo}>
                        <Text style={styles.repName}>{lang === 'ta' ? rep.nameTa : rep.nameEn}</Text>
                        <Text style={styles.repRole}>{lang === 'ta' ? rep.roleTa : rep.roleEn}</Text>
                        <View style={styles.repActions}>
                          <TouchableOpacity style={styles.repBtn} onPress={() => Alert.alert("Call simulation", `Calling ${rep.nameEn} at ${rep.phone}`)}>
                            <Ionicons name="call" size={14} color={COLORS.primary} />
                            <Text style={styles.repBtnText}>{t.callBtn}</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={[styles.repBtn, { marginLeft: 10 }]} onPress={() => Alert.alert("Email simulation", `Opening email client for ${rep.email}`)}>
                            <Ionicons name="mail" size={14} color={COLORS.primary} />
                            <Text style={styles.repBtnText}>Email</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* TAB: FILE COMPLAINT */}
              {activeTab === 'file' && (
                <View style={styles.formContainer}>
                  <Text style={styles.pageTitle}>{t.formTitle}</Text>
                  <Text style={styles.pageSubtitle}>{t.formSub}</Text>

                  {/* Category selector */}
                  <Text style={styles.inputLabel}>{t.categoryLabel}</Text>
                  <TouchableOpacity style={styles.selectorBtn} onPress={() => setShowCatModal(true)}>
                    <Text style={[styles.selectorBtnText, category ? { color: COLORS.text } : { color: 'rgba(255,255,255,0.4)' }]}>
                      {category ? getCategoryTranslation(category) : t.categoryPlaceholder}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color={COLORS.primary} />
                  </TouchableOpacity>

                  {/* Name */}
                  <Text style={styles.inputLabel}>{t.nameLabel}</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder={t.namePlaceholder}
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={citizenName}
                    onChangeText={setCitizenName}
                  />

                  {/* Phone */}
                  <Text style={styles.inputLabel}>{t.phoneLabel}</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder={t.phonePlaceholder}
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={citizenPhone}
                    onChangeText={setCitizenPhone}
                  />

                  {/* Address */}
                  <Text style={styles.inputLabel}>{t.addressLabel}</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder={t.addressPlaceholder}
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={citizenAddress}
                    onChangeText={setCitizenAddress}
                  />

                  {/* Description */}
                  <Text style={styles.inputLabel}>{t.descLabel}</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    placeholder={t.descPlaceholder}
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    value={description}
                    onChangeText={setDescription}
                  />

                  {/* Photo Selector */}
                  <Text style={styles.inputLabel}>{t.photoLabel}</Text>
                  {attachedPhoto ? (
                    <View style={styles.attachedContainer}>
                      <Image source={{ uri: attachedPhoto.url }} style={styles.attachedThumbnail} />
                      <View style={styles.attachedDetails}>
                        <Text style={styles.attachedTitle}>{lang === 'ta' ? attachedPhoto.nameTa : attachedPhoto.nameEn}</Text>
                        <Text style={styles.attachedSubtitle}>{t.photoAttached}</Text>
                        <TouchableOpacity style={styles.clearPhotoBtn} onPress={() => setAttachedPhoto(null)}>
                          <Ionicons name="trash-outline" size={14} color="#ef4444" />
                          <Text style={styles.clearPhotoText}>{t.photoClear}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.photoActionsContainer}>
                      <View style={styles.photoActionsRow}>
                        <TouchableOpacity style={styles.photoActionBtn} onPress={handleChooseGallery}>
                          <Ionicons name="images" size={18} color={COLORS.bg} />
                          <Text style={styles.photoActionBtnText}>{t.chooseGallery}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.photoActionBtn, { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.cardBorder }]}
                          onPress={handleTakePhoto}
                        >
                          <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
                          <Text style={[styles.photoActionBtnText, { color: COLORS.primary }]}>{t.takePhoto}</Text>
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity style={styles.simulateBtn} onPress={() => setShowPhotoModal(true)}>
                        <Text style={styles.simulateBtnText}>
                          {lang === 'ta' ? '⚙️ டெவலப்பர்: மாதிரி படம் உருவகப்படுத்துக' : '⚙️ Developer: Simulate Preset Photo'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Submit button */}
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleFileComplaint}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color={COLORS.bg} />
                    ) : (
                      <Text style={styles.submitButtonText}>{t.submitBtn}</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* TAB: TRACK STATUS */}
              {activeTab === 'track' && (
                <View style={styles.formContainer}>
                  <Text style={styles.pageTitle}>{t.trackTitle}</Text>
                  <Text style={styles.pageSubtitle}>{t.trackSub}</Text>

                  <View style={styles.searchRow}>
                    <TextInput
                      style={[styles.textInput, { flex: 1, marginBottom: 0 }]}
                      placeholder={t.searchPlaceholder}
                      placeholderTextColor="rgba(255,255,255,0.4)"
                      value={searchId}
                      onChangeText={setSearchId}
                      autoCapitalize="characters"
                    />
                    <TouchableOpacity style={styles.searchBtn} onPress={() => handleTrackComplaint(searchId)}>
                      <Ionicons name="search" size={20} color={COLORS.bg} />
                    </TouchableOpacity>
                  </View>

                  {loading && (
                    <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
                  )}

                  {/* Track Search Results */}
                  {trackSearched && !loading && (
                    trackedComplaint ? (
                      <View style={styles.complaintDetailCard}>
                        <View style={styles.detailHeader}>
                          <View>
                            <Text style={styles.detailId}>{trackedComplaint.id}</Text>
                            <Text style={styles.detailCat}>{getCategoryTranslation(trackedComplaint.category)}</Text>
                          </View>
                          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(trackedComplaint.status) + '22', borderColor: getStatusColor(trackedComplaint.status) }]}>
                            <Text style={[styles.statusBadgeText, { color: getStatusColor(trackedComplaint.status) }]}>
                              {trackedComplaint.status === 'pending' && t.stepSubmitted}
                              {trackedComplaint.status === 'in_progress' && t.stepProgress}
                              {trackedComplaint.status === 'resolved' && t.stepResolved}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.detailSectionTitle}>{t.descLabel}</Text>
                        <Text style={styles.detailDesc}>{trackedComplaint.description}</Text>

                        {trackedComplaint.imageUrl ? (
                          <View style={styles.detailImageContainer}>
                            <Image source={{ uri: resolveImageUrl(trackedComplaint.imageUrl) }} style={styles.detailImage} />
                          </View>
                        ) : null}

                        {/* Stepper Status tracker */}
                        <Text style={styles.detailSectionTitle}>{t.statusLabel}</Text>
                        <View style={styles.stepperContainer}>
                          {[
                            { key: 'pending', label: t.stepSubmitted },
                            { key: 'in_progress', label: t.stepProgress },
                            { key: 'resolved', label: t.stepResolved }
                          ].map((step, idx, arr) => {
                            const isCompleted =
                              (trackedComplaint.status === 'pending' && idx === 0) ||
                              (trackedComplaint.status === 'in_progress' && idx <= 1) ||
                              (trackedComplaint.status === 'resolved');
                            const isCurrent =
                              (trackedComplaint.status === 'pending' && idx === 0) ||
                              (trackedComplaint.status === 'in_progress' && idx === 1) ||
                              (trackedComplaint.status === 'resolved' && idx === 2);

                            return (
                              <View key={step.key} style={styles.stepRow}>
                                <View style={styles.stepIndicatorCol}>
                                  <View style={[styles.stepDot, isCompleted ? { backgroundColor: COLORS.primary } : { backgroundColor: '#4d232e' }]}>
                                    {isCurrent && <View style={styles.stepDotPulse} />}
                                  </View>
                                  {idx < arr.length - 1 && (
                                    <View style={[styles.stepLine, isCompleted && trackedComplaint.status !== step.key ? { backgroundColor: COLORS.primary } : { backgroundColor: '#4d232e' }]} />
                                  )}
                                </View>
                                <View style={styles.stepTextCol}>
                                  <Text style={[styles.stepLabelText, isCompleted ? { color: COLORS.text } : { color: 'rgba(255,255,255,0.3)' }]}>
                                    {step.label}
                                  </Text>
                                  {isCurrent && (
                                    <Text style={styles.stepStatusSubText}>
                                      {step.key === 'pending' && (lang === 'ta' ? 'அதிகாரிகள் பார்வைக்காக காத்திருக்கிறது' : 'Awaiting review by coordinators')}
                                      {step.key === 'in_progress' && (lang === 'ta' ? 'உள்ளூர் துறைக்கு மனு அனுப்பப்பட்டுள்ளது' : 'Petition forwarded to local authorities')}
                                      {step.key === 'resolved' && (lang === 'ta' ? 'பணி நிறைவுற்றது. பிரதிநிதி சரிபார்த்தார்' : 'Issue verified & successfully resolved')}
                                    </Text>
                                  )}
                                </View>
                              </View>
                            );
                          })}
                        </View>

                        {/* Official Remarks */}
                        <Text style={styles.detailSectionTitle}>{t.remarksLabel}</Text>
                        <View style={styles.remarksBox}>
                          <Ionicons name="chatbubble-ellipses" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                          <Text style={styles.remarksText}>
                            {trackedComplaint.remarks || t.noRemarks}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.notFoundBox}>
                        <Ionicons name="warning-outline" size={48} color={COLORS.warning} />
                        <Text style={styles.notFoundTitle}>{t.notFoundTitle}</Text>
                        <Text style={styles.notFoundMsg}>{t.notFoundMsg}</Text>
                      </View>
                    )
                  )}
                </View>
              )}
            </>
          )}

          {/* TAB: ADMIN CONSOLE */}
          {activeTab === 'admin' && (
            <View style={styles.formContainer}>
              {!isAdminLoggedIn ? (
                // Admin Login Panel
                <View>
                  <Text style={styles.pageTitle}>{t.adminLoginTitle}</Text>
                  <Text style={styles.pageSubtitle}>TVK representative portal authorization check</Text>

                  <Text style={styles.inputLabel}>{t.usernameLabel}</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="E.g., admin"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={adminUsername}
                    onChangeText={setAdminUsername}
                    autoCapitalize="none"
                  />

                  <Text style={styles.inputLabel}>{t.passwordLabel}</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter password"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    secureTextEntry
                    value={adminPassword}
                    onChangeText={setAdminPassword}
                    autoCapitalize="none"
                  />

                  <TouchableOpacity style={styles.submitButton} onPress={handleAdminLogin}>
                    {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : <Text style={styles.submitButtonText}>{t.loginBtn}</Text>}
                  </TouchableOpacity>
                  <Text style={styles.adminTip}>Tip: Use default credentials (admin / tvkmarappalam2026)</Text>
                </View>
              ) : (
                // Logged-in admin dashboard
                <View>
                  <View style={styles.adminHeader}>
                    <View>
                      <Text style={styles.pageTitle}>{t.adminDashboardTitle}</Text>
                      <Text style={styles.pageSubtitle}>Madhukkarai Marappalam Village Control</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={() => { setIsAdminLoggedIn(false); setAdminToken(''); }}>
                      <Ionicons name="log-out" size={16} color={COLORS.primary} />
                      <Text style={styles.logoutBtnText}>{t.logoutBtn}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Stats Row */}
                  <View style={styles.adminStatsRow}>
                    <View style={styles.adminStatCard}>
                      <Text style={styles.adminStatNum}>{adminStats.total}</Text>
                      <Text style={styles.adminStatLbl}>{t.totalComplaints}</Text>
                    </View>
                    <View style={styles.adminStatCard}>
                      <Text style={[styles.adminStatNum, { color: COLORS.warning }]}>{adminStats.pending}</Text>
                      <Text style={styles.adminStatLbl}>{t.stepSubmitted}</Text>
                    </View>
                    <View style={styles.adminStatCard}>
                      <Text style={[styles.adminStatNum, { color: COLORS.info }]}>{adminStats.in_progress}</Text>
                      <Text style={styles.adminStatLbl}>{t.stepProgress}</Text>
                    </View>
                    <View style={styles.adminStatCard}>
                      <Text style={[styles.adminStatNum, { color: COLORS.success }]}>{adminStats.resolved}</Text>
                      <Text style={styles.adminStatLbl}>{t.stepResolved}</Text>
                    </View>
                  </View>

                  {/* Admin Control Actions Bar */}
                  <Text style={[styles.inputLabel, { marginTop: 14, marginBottom: 8 }]}>
                    {lang === 'ta' ? '👑 நிர்வாகி பிரத்தியேக கட்டுப்பாடுகள் (Admin Controls)' : '👑 Exclusive Admin Controls'}
                  </Text>
                  <View style={styles.adminActionGrid}>
                    <TouchableOpacity style={styles.adminActionTile} onPress={() => setShowAddNewsModal(true)}>
                      <Ionicons name="newspaper-outline" size={22} color={COLORS.primary} />
                      <Text style={styles.adminActionTileText}>{t.addNewsBtn}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.adminActionTile} onPress={() => setShowAddEventModal(true)}>
                      <Ionicons name="calendar-outline" size={22} color={COLORS.primary} />
                      <Text style={styles.adminActionTileText}>{t.addEventBtn}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.adminActionTile} onPress={handleFetchCitizens}>
                      <Ionicons name="people-outline" size={22} color={COLORS.primary} />
                      <Text style={styles.adminActionTileText}>{t.viewCitizensBtn}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.adminActionTile, { borderColor: COLORS.primary, borderWidth: 1 }]} onPress={handleFetchRepresentatives}>
                      <Ionicons name="shield-checkmark" size={22} color={COLORS.primary} />
                      <Text style={[styles.adminActionTileText, { color: COLORS.primary, fontWeight: '700' }]}>
                        {lang === 'ta' ? 'தவெக நிர்வாகிகள்' : 'TVK Representatives'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.adminActionTile, { borderColor: '#10b981', borderWidth: 1 }]} onPress={() => setShowAddRepModal(true)}>
                      <Ionicons name="person-add" size={22} color="#10b981" />
                      <Text style={[styles.adminActionTileText, { color: '#10b981', fontWeight: '700' }]}>
                        {lang === 'ta' ? 'நிர்வாகி சேர்க்க' : 'Add Rep'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.adminActionTile, { borderColor: '#ef4444', borderWidth: 1 }]} onPress={handleDeleteAllComplaints}>
                      <Ionicons name="trash-bin" size={22} color="#ef4444" />
                      <Text style={[styles.adminActionTileText, { color: '#ef4444', fontWeight: '700' }]}>
                        {lang === 'ta' ? 'புகார்கள் நீக்கு' : 'Delete All'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.adminActionTile} onPress={() => fetchAdminDashboard(adminToken)}>
                      <Ionicons name="refresh-outline" size={22} color={COLORS.primary} />
                      <Text style={styles.adminActionTileText}>{t.refreshBtn}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Filter tabs */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabsContainer}>
                    {['all', 'pending', 'in_progress', 'resolved'].map((filterType) => (
                      <TouchableOpacity
                        key={filterType}
                        style={[styles.filterTabBtn, adminFilter === filterType && styles.filterTabBtnActive]}
                        onPress={() => setAdminFilter(filterType)}
                      >
                        <Text style={[styles.filterTabBtnText, adminFilter === filterType && { color: COLORS.bg }]}>
                          {filterType === 'all' && t.filterAll}
                          {filterType === 'pending' && t.stepSubmitted}
                          {filterType === 'in_progress' && t.stepProgress}
                          {filterType === 'resolved' && t.stepResolved}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {/* Complaints Header with Delete All Option */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 8, paddingHorizontal: 4 }}>
                    <Text style={{ color: COLORS.text, fontWeight: '700', fontSize: 15 }}>
                      {lang === 'ta' ? 'புகார்கள் நிர்வாகம்' : 'Grievances Control'}
                    </Text>
                    {adminComplaints.length > 0 && (
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#ef4444' }}
                        onPress={handleDeleteAllComplaints}
                      >
                        <Ionicons name="trash-bin-outline" size={14} color="#ef4444" style={{ marginRight: 4 }} />
                        <Text style={{ color: '#ef4444', fontSize: 12, fontWeight: '700' }}>
                          {lang === 'ta' ? 'அனைத்து புகார்களையும் நீக்கு' : 'Delete All Complaints'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Complaints Console list */}
                  {adminComplaints
                    .filter(c => adminFilter === 'all' || c.status === adminFilter)
                    .map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.adminItemCard}
                        onPress={() => {
                          setSelectedAdminComplaint(item);
                          setUpdateStatus(item.status);
                          setUpdateRemarks(item.remarks || '');
                        }}
                      >
                        <View style={styles.adminItemHeader}>
                          <Text style={styles.adminItemId}>{item.id}</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <TouchableOpacity
                              style={{ marginRight: 10, padding: 4 }}
                              onPress={() => item.citizenPhone && Linking.openURL(`tel:${item.citizenPhone}`)}
                            >
                              <Ionicons name="call" size={18} color={COLORS.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={{ marginRight: 10, padding: 4 }}
                              onPress={() => handleDeleteComplaint(item.id)}
                            >
                              <Ionicons name="trash-outline" size={18} color="#ef4444" />
                            </TouchableOpacity>
                            <View style={[styles.statusMiniBadge, { backgroundColor: getStatusColor(item.status) }]} />
                          </View>
                        </View>
                        <View style={styles.adminItemContentRow}>
                          <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text style={styles.adminItemTitle}>{getCategoryTranslation(item.category)}</Text>
                            <Text style={styles.adminItemDesc} numberOfLines={2}>{item.description}</Text>
                          </View>
                          {item.imageUrl ? (
                            <Image
                              source={{ uri: resolveImageUrl(item.imageUrl) }}
                              style={styles.adminItemThumbnail}
                            />
                          ) : null}
                        </View>
                        <View style={styles.adminItemFooter}>
                          <Text style={styles.adminItemFooterText}>👤 {item.citizenName} ({item.citizenPhone})</Text>
                          <Text style={styles.adminItemFooterText}>📍 {item.citizenAddress}</Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                </View>
              )}
            </View>
          )}

        </ScrollView>
      </Animated.View>

      {/* 3. Bottom Tabs Menu */}
      <View style={styles.tabBar}>
        {[
          { key: 'home', icon: 'home-outline', iconActive: 'home', label: t.homeTab },
          { key: 'file', icon: 'add-circle-outline', iconActive: 'add-circle', label: t.fileTab },
          { key: 'track', icon: 'compass-outline', iconActive: 'compass', label: t.trackTab },
          { key: 'admin', icon: 'lock-closed-outline', iconActive: 'lock-closed', label: t.adminTab }
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity key={tab.key} style={styles.tabBtn} onPress={() => switchTab(tab.key)}>
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={22}
                color={isActive ? COLORS.primary : COLORS.textSecondary}
              />
              <Text style={[styles.tabText, isActive && { color: COLORS.primary }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* MODAL: CATEGORY PICKER */}
      <Modal visible={showCatModal} transparent animationType="slide" onRequestClose={() => setShowCatModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.categoryLabel}</Text>
              <TouchableOpacity onPress={() => setShowCatModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {[
                { val: 'Water Supply', label: t.catWater },
                { val: 'Electricity', label: t.catElectricity },
                { val: 'Street Lights', label: t.catStreetlight },
                { val: 'Roads & Drainage', label: t.catRoads },
                { val: 'Garbage & Waste', label: t.catGarbage },
                { val: 'General', label: t.catGeneral }
              ].map((item) => (
                <TouchableOpacity
                  key={item.val}
                  style={styles.modalItem}
                  onPress={() => {
                    setCategory(item.val);
                    setShowCatModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                  {category === item.val && <Ionicons name="checkmark" size={20} color={COLORS.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: PHOTO PICKER */}
      <Modal visible={showPhotoModal} transparent animationType="slide" onRequestClose={() => setShowPhotoModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.photoLabel}</Text>
              <TouchableOpacity onPress={() => setShowPhotoModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Real Actions Row */}
            <View style={styles.photoPickerRealRow}>
              <TouchableOpacity style={styles.photoPickerRealBtn} onPress={handleTakePhoto}>
                <View style={[styles.photoPickerIconCircle, { backgroundColor: COLORS.secondary + '15' }]}>
                  <Ionicons name="camera-outline" size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.photoPickerRealText}>{t.takePhoto}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.photoPickerRealBtn} onPress={handleChooseGallery}>
                <View style={[styles.photoPickerIconCircle, { backgroundColor: COLORS.secondary + '15' }]}>
                  <Ionicons name="images-outline" size={28} color={COLORS.primary} />
                </View>
                <Text style={styles.photoPickerRealText}>{t.chooseGallery}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalDivider} />

            <Text style={styles.modalInstruction}>
              {t.orSimulate}
            </Text>

            <ScrollView style={styles.mockListScroll} showsVerticalScrollIndicator={false}>
              {MOCK_PHOTOS.map((pic) => (
                <TouchableOpacity
                  key={pic.id}
                  style={styles.mockPhotoOption}
                  onPress={() => {
                    setAttachedPhoto(pic);
                    setShowPhotoModal(false);
                  }}
                >
                  <Image source={{ uri: pic.url }} style={styles.mockPhotoThumb} />
                  <Text style={styles.mockPhotoName}>{lang === 'ta' ? pic.nameTa : pic.nameEn}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: ADMIN DETAIL & STATUS MANAGER */}
      <Modal visible={!!selectedAdminComplaint} transparent animationType="slide" onRequestClose={() => setSelectedAdminComplaint(null)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.updateStatusTitle}</Text>
              <TouchableOpacity onPress={() => setSelectedAdminComplaint(null)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {selectedAdminComplaint && (
              <ScrollView>
                <View style={styles.adminModalDetails}>
                  <Text style={styles.adminModalId}>{selectedAdminComplaint.id}</Text>
                  <Text style={styles.adminModalInfoText}>👤 {selectedAdminComplaint.citizenName} ({selectedAdminComplaint.citizenPhone})</Text>
                  <Text style={styles.adminModalInfoText}>📍 {selectedAdminComplaint.citizenAddress}</Text>
                  <Text style={styles.adminModalInfoText}>📁 {getCategoryTranslation(selectedAdminComplaint.category)}</Text>
                  <View style={styles.divider} />
                  <Text style={styles.adminModalDescTitle}>{t.descLabel}</Text>
                  <Text style={styles.adminModalDescText}>{selectedAdminComplaint.description}</Text>
                  {selectedAdminComplaint.imageUrl ? (
                    <View style={styles.adminModalImageContainer}>
                      <Image
                        source={{ uri: resolveImageUrl(selectedAdminComplaint.imageUrl) }}
                        style={styles.adminModalImage}
                      />
                    </View>
                  ) : null}
                </View>

                {/* Status Dropdown Picker */}
                <Text style={styles.inputLabel}>{t.statusLabel}</Text>
                <View style={styles.statusRadioGroup}>
                  {[
                    { val: 'pending', label: t.stepSubmitted, color: COLORS.warning },
                    { val: 'in_progress', label: t.stepProgress, color: COLORS.info },
                    { val: 'resolved', label: t.stepResolved, color: COLORS.success }
                  ].map((s) => (
                    <TouchableOpacity
                      key={s.val}
                      style={[
                        styles.statusRadioBtn,
                        updateStatus === s.val && { borderColor: s.color, backgroundColor: s.color + '15' }
                      ]}
                      onPress={() => setUpdateStatus(s.val)}
                    >
                      <View style={[styles.statusRadioDot, updateStatus === s.val && { backgroundColor: s.color }]} />
                      <Text style={[styles.statusRadioLabel, updateStatus === s.val && { color: s.color }]}>{s.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Remarks TextArea */}
                <Text style={styles.inputLabel}>{t.remarksLabel}</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea, { marginBottom: 20 }]}
                  placeholder={t.remarksPlaceholder}
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={updateRemarks}
                  onChangeText={setUpdateRemarks}
                />

                <TouchableOpacity style={styles.submitButton} onPress={handleUpdateComplaintStatus}>
                  <Text style={styles.submitButtonText}>{t.saveUpdateBtn}</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* MODAL: PUBLISH NEWS */}
      <Modal visible={showAddNewsModal} transparent animationType="slide" onRequestClose={() => setShowAddNewsModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.addNewsBtn}</Text>
              <TouchableOpacity onPress={() => setShowAddNewsModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ paddingVertical: 10 }}>
              <Text style={styles.inputLabel}>{t.newsTitleTaLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., மரப்பாலம் வார்டு 4 குடிநீர் திட்டம் அனுமதி"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={newsTitleTa}
                onChangeText={setNewsTitleTa}
              />

              <Text style={styles.inputLabel}>{t.newsTitleEnLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., Drinking Water Scheme Approved in Ward 4"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={newsTitleEn}
                onChangeText={setNewsTitleEn}
              />

              <Text style={styles.inputLabel}>{t.newsContentTaLabel}</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="செய்தி விவரத்தை தமிழில் உள்ளிடவும்..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                multiline
                numberOfLines={3}
                value={newsContentTa}
                onChangeText={setNewsContentTa}
              />

              <Text style={styles.inputLabel}>{t.newsContentEnLabel}</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Enter news announcement in English..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                multiline
                numberOfLines={3}
                value={newsContentEn}
                onChangeText={setNewsContentEn}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handlePublishNews}>
                {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : <Text style={styles.submitButtonText}>{t.addNewsBtn}</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: CREATE EVENT */}
      <Modal visible={showAddEventModal} transparent animationType="slide" onRequestClose={() => setShowAddEventModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.addEventBtn}</Text>
              <TouchableOpacity onPress={() => setShowAddEventModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ paddingVertical: 10 }}>
              <Text style={styles.inputLabel}>{t.eventTitleTaLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., இலவச மருத்துவ முகாம் & நலத்திட்டங்கள்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={eventTitleTa}
                onChangeText={setEventTitleTa}
              />

              <Text style={styles.inputLabel}>{t.eventTitleEnLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., Free Medical Camp & Welfare Distribution"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={eventTitleEn}
                onChangeText={setEventTitleEn}
              />

              <Text style={styles.inputLabel}>{t.eventDateLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., Oct 25, 2026 - 10:00 AM"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={eventDate}
                onChangeText={setEventDate}
              />

              <Text style={styles.inputLabel}>{t.eventLocationTaLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., தவெக கிளை அலுவலகம், மரப்பாலம்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={eventLocationTa}
                onChangeText={setEventLocationTa}
              />

              <Text style={styles.inputLabel}>{t.eventLocationEnLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., TVK Party Office, Marappalam"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={eventLocationEn}
                onChangeText={setEventLocationEn}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleCreateEvent}>
                {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : <Text style={styles.submitButtonText}>{t.addEventBtn}</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: CITIZEN REGISTRY */}
      <Modal visible={showCitizensModal} transparent animationType="slide" onRequestClose={() => setShowCitizensModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.viewCitizensBtn}</Text>
              <TouchableOpacity onPress={() => setShowCitizensModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Quick Action: Add User Button */}
            <TouchableOpacity
              style={[styles.submitButton, { marginVertical: 8, flexDirection: 'row', justifyContent: 'center' }]}
              onPress={() => setShowAddUserModal(true)}
            >
              <Ionicons name="person-add" size={18} color={COLORS.bg} style={{ marginRight: 6 }} />
              <Text style={styles.submitButtonText}>{t.addUserBtn}</Text>
            </TouchableOpacity>

            <ScrollView style={{ paddingVertical: 5 }}>
              {registeredCitizens.length === 0 ? (
                <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginVertical: 20 }}>
                  {lang === 'ta' ? 'பதிவு செய்யப்பட்ட குடிமக்கள் தகவல்கள் எதுவும் இல்லை.' : 'No registered citizen users found.'}
                </Text>
              ) : (
                registeredCitizens.map((user, idx) => (
                  <View key={user._id || idx} style={styles.adminItemCard}>
                    <View style={styles.adminItemHeader}>
                      <Text style={styles.adminItemId}>👤 {user.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity style={{ marginRight: 12 }} onPress={() => user.phone && Linking.openURL(`tel:${user.phone}`)}>
                          <Ionicons name="call" size={18} color={COLORS.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDeleteCitizenUser(user._id || user.id || idx)}>
                          <Ionicons name="trash-outline" size={18} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={styles.adminItemFooterText}>📞 Phone: {user.phone}</Text>
                    <Text style={styles.adminItemFooterText}>✉️ Email: {user.email || 'N/A'}</Text>
                    <Text style={styles.adminItemFooterText}>📍 Address: {user.address}</Text>
                    <Text style={styles.adminItemFooterText}>👤 Username: {user.username || 'N/A'}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: ADD CITIZEN USER */}
      <Modal visible={showAddUserModal} transparent animationType="slide" onRequestClose={() => setShowAddUserModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.addUserBtn}</Text>
              <TouchableOpacity onPress={() => setShowAddUserModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ paddingVertical: 10 }}>
              <Text style={styles.inputLabel}>{t.nameLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., செல்வம்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={newCitizenName}
                onChangeText={setNewCitizenName}
              />

              <Text style={styles.inputLabel}>{t.phoneLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="10 இலக்க மொபைல் எண்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="phone-pad"
                value={newCitizenPhone}
                onChangeText={setNewCitizenPhone}
              />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., citizen@tvk.org"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="email-address"
                autoCapitalize="none"
                value={newCitizenEmail}
                onChangeText={setNewCitizenEmail}
              />

              <Text style={styles.inputLabel}>{t.addressLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="மரப்பாலம், வார்டு 4"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={newCitizenAddress}
                onChangeText={setNewCitizenAddress}
              />

              <Text style={styles.inputLabel}>{t.usernameLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., selvam123"
                placeholderTextColor="rgba(255,255,255,0.4)"
                autoCapitalize="none"
                value={newCitizenUsername}
                onChangeText={setNewCitizenUsername}
              />

              <Text style={styles.inputLabel}>{t.passwordLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter Password"
                placeholderTextColor="rgba(255,255,255,0.4)"
                secureTextEntry
                autoCapitalize="none"
                value={newCitizenPassword}
                onChangeText={setNewCitizenPassword}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleAddCitizenUser}>
                {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : <Text style={styles.submitButtonText}>{t.addUserBtn}</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: TVK REPRESENTATIVES MANAGEMENT */}
      <Modal visible={showRepsModal} transparent animationType="slide" onRequestClose={() => setShowRepsModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {lang === 'ta' ? 'தவெக நிர்வாகிகள் நிர்வாகம்' : 'TVK Representatives Control'}
              </Text>
              <TouchableOpacity onPress={() => setShowRepsModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            {/* Quick Action: Add TVK Representative Button */}
            <TouchableOpacity
              style={[styles.submitButton, { marginVertical: 8, flexDirection: 'row', justifyContent: 'center' }]}
              onPress={() => setShowAddRepModal(true)}
            >
              <Ionicons name="person-add" size={18} color={COLORS.bg} style={{ marginRight: 6 }} />
              <Text style={styles.submitButtonText}>
                {lang === 'ta' ? '➕ புதிய நிர்வாகி சேர்க்க' : '➕ Add TVK Representative'}
              </Text>
            </TouchableOpacity>

            <ScrollView style={{ paddingVertical: 5 }}>
              {representatives.length === 0 ? (
                <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginVertical: 20 }}>
                  {lang === 'ta' ? 'தவெக நிர்வாகிகள் விபரம் எதுவும் இல்லை.' : 'No TVK Representatives found.'}
                </Text>
              ) : (
                representatives.map((rep, idx) => (
                  <View key={rep.id || rep._id || idx} style={styles.adminItemCard}>
                    <View style={styles.adminItemHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                        <Image
                          source={{ uri: rep.avatar || rep.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }}
                          style={{ width: 36, height: 36, borderRadius: 18, marginRight: 10, borderWidth: 1, borderColor: COLORS.primary }}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.adminItemId}>{lang === 'ta' ? rep.nameTa : rep.nameEn}</Text>
                          <Text style={{ color: COLORS.primary, fontSize: 12, fontWeight: '600' }}>
                            {lang === 'ta' ? rep.roleTa : rep.roleEn}
                          </Text>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {rep.phone ? (
                          <TouchableOpacity style={{ marginRight: 12 }} onPress={() => Linking.openURL(`tel:${rep.phone}`)}>
                            <Ionicons name="call" size={18} color={COLORS.primary} />
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity onPress={() => handleDeleteRepresentative(rep.id || rep._id || idx)}>
                          <Ionicons name="trash-outline" size={18} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={styles.adminItemFooterText}>📞 Phone: {rep.phone || 'N/A'}</Text>
                    <Text style={styles.adminItemFooterText}>✉️ Email: {rep.email || 'N/A'}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL: ADD TVK REPRESENTATIVE */}
      <Modal visible={showAddRepModal} transparent animationType="slide" onRequestClose={() => setShowAddRepModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {lang === 'ta' ? 'புதிய தவெக நிர்வாகி சேர்க்க' : 'Add TVK Representative'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddRepModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ paddingVertical: 10 }}>
              <Text style={styles.inputLabel}>{lang === 'ta' ? 'பெயர் (தமிழ்)' : 'Name (Tamil)'}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., எஸ். அன்பரசன்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={repNameTa}
                onChangeText={setRepNameTa}
              />

              <Text style={styles.inputLabel}>{lang === 'ta' ? 'பெயர் (ஆங்கிலம்)' : 'Name (English)'}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., S. Anbarasan"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={repNameEn}
                onChangeText={setRepNameEn}
              />

              <Text style={styles.inputLabel}>{lang === 'ta' ? 'பொறுப்பு / பதவி (தமிழ்)' : 'Role / Designation (Tamil)'}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="எ.கா., மரப்பாலம் கிளைத் தலைவர்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={repRoleTa}
                onChangeText={setRepRoleTa}
              />

              <Text style={styles.inputLabel}>{lang === 'ta' ? 'பொறுப்பு / பதவி (ஆங்கிலம்)' : 'Role / Designation (English)'}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., Marappalam Ward Representative"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={repRoleEn}
                onChangeText={setRepRoleEn}
              />

              <Text style={styles.inputLabel}>{t.phoneLabel}</Text>
              <TextInput
                style={styles.textInput}
                placeholder="10 இலக்க மொபைல் எண்"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="phone-pad"
                value={repPhone}
                onChangeText={setRepPhone}
              />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.textInput}
                placeholder="E.g., representative@tvk.org"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="email-address"
                autoCapitalize="none"
                value={repEmail}
                onChangeText={setRepEmail}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleAddRepresentative}>
                {loading ? <ActivityIndicator size="small" color={COLORS.bg} /> : (
                  <Text style={styles.submitButtonText}>
                    {lang === 'ta' ? 'நிர்வாகி சேர்க்க' : 'Add Representative'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg
  },

  // Header
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bg
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  tvkFlagEmblem: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ffffff33'
  },
  flagYellow: {
    flex: 1,
    backgroundColor: COLORS.primary
  },
  flagRed: {
    flex: 1,
    backgroundColor: COLORS.secondary
  },
  appTitleText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Outfit' : 'normal'
  },
  locationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1
  },
  locationText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginLeft: 3,
    fontWeight: '500'
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  langBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
    borderWidth: 1,
    borderColor: COLORS.primary + '66'
  },
  langBtnText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold'
  },
  connBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 3,
    marginRight: 8
  },
  connDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4
  },
  connText: {
    fontSize: 8,
    fontWeight: '800'
  },

  // Connection Config Drawer
  connectionDrawer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder
  },
  drawerText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginLeft: 4,
    marginRight: 6
  },
  drawerInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 10,
    paddingVertical: 2,
    paddingHorizontal: 6,
    backgroundColor: COLORS.inputBg,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    height: 20
  },
  refreshBtn: {
    marginLeft: 6,
    padding: 3
  },

  // Core Scroll Content
  mainContent: {
    flex: 1
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 40
  },

  // Hero Card
  heroCard: {
    height: 140,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 20,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '33'
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000'
  },
  heroOverlay: {
    padding: 16
  },
  heroSubtitle: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 2
  },
  heroQuote: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 6
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: '40%',
    marginVertical: 6
  },

  // Section Header
  sectionHeader: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 8
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  statBox: {
    width: (width - 48) / 3,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  statNumber: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 6
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 2
  },

  // Announcements News
  horizontalScroll: {
    marginBottom: 20
  },
  newsCard: {
    width: 250,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 14,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  cardHeaderStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 9
  },
  newsTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
    lineHeight: 18
  },
  newsContent: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16
  },

  // Community Events
  eventCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  eventDateBadge: {
    width: 50,
    height: 55,
    backgroundColor: COLORS.secondary + '22',
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  eventDateDay: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: 'bold'
  },
  eventDateMonth: {
    color: COLORS.text,
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  eventDetails: {
    flex: 1
  },
  eventTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 4
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2
  },
  eventMetaText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginLeft: 4
  },
  eventDesc: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
    lineHeight: 15
  },

  // Representatives Directory
  repCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  repAvatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primary
  },
  repInfo: {
    flex: 1
  },
  repName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold'
  },
  repRole: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    marginBottom: 6
  },
  repActions: {
    flexDirection: 'row'
  },
  repBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary + '22',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: COLORS.primary + '44'
  },
  repBtnText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4
  },

  // Forms General
  formContainer: {
    flex: 1
  },
  pageTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4
  },
  pageSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 20,
    lineHeight: 16
  },
  inputLabel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 10
  },
  textInput: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 13,
    marginBottom: 12
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  selectorBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12
  },
  selectorBtnText: {
    fontSize: 13
  },

  // Photo uploading presets
  photoUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.inputBg,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    borderColor: COLORS.primary + '88',
    borderRadius: 8,
    paddingVertical: 16,
    marginBottom: 20
  },
  photoUploadBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8
  },
  photoActionsContainer: {
    marginBottom: 20
  },
  photoActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  photoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    flex: 0.48
  },
  photoActionBtnText: {
    color: COLORS.bg,
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 6
  },
  simulateBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    marginTop: 10
  },
  simulateBtnText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textDecorationLine: 'underline',
    opacity: 0.6
  },
  attachedContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 20,
    alignItems: 'center'
  },
  attachedThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 6,
    marginRight: 12
  },
  attachedDetails: {
    flex: 1
  },
  attachedTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: 'bold'
  },
  attachedSubtitle: {
    color: COLORS.success,
    fontSize: 10,
    marginVertical: 2
  },
  clearPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  clearPhotoText: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4
  },

  // Submit button
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  submitButtonText: {
    color: COLORS.bg,
    fontSize: 14,
    fontWeight: 'bold'
  },

  // Tracking Screen
  searchRow: {
    flexDirection: 'row',
    marginBottom: 20
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  complaintDetailCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  detailId: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: 'bold'
  },
  detailCat: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 0.5
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  detailSectionTitle: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 6
  },
  detailDesc: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 18
  },
  detailImageContainer: {
    marginTop: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  detailImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover'
  },
  stepperContainer: {
    marginTop: 8
  },
  stepRow: {
    flexDirection: 'row',
    height: 50
  },
  stepIndicatorCol: {
    alignItems: 'center',
    width: 20,
    marginRight: 10
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 2
  },
  stepDotPulse: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '33',
    zIndex: 1
  },
  stepLine: {
    width: 2,
    flex: 1,
    marginVertical: 2
  },
  stepTextCol: {
    flex: 1
  },
  stepLabelText: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  stepStatusSubText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 1
  },
  remarksBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 10,
    alignItems: 'flex-start'
  },
  remarksText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 16
  },
  notFoundBox: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginTop: 10
  },

  // Admin Screen
  adminTip: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic'
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.primary + '55',
    borderRadius: 4
  },
  logoutBtnText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4
  },
  adminStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  adminStatCard: {
    backgroundColor: COLORS.card,
    width: (width - 48) / 4,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  adminStatNum: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold'
  },
  adminStatLbl: {
    color: COLORS.textSecondary,
    fontSize: 8,
    marginTop: 2,
    textAlign: 'center'
  },
  adminActionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  adminActionTile: {
    backgroundColor: COLORS.card,
    width: (width - 44) / 2,
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 8
  },
  adminActionTileText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 8
  },
  filterTabsContainer: {
    marginBottom: 16,
    flexDirection: 'row'
  },
  filterTabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
    marginRight: 8
  },
  filterTabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary
  },
  filterTabBtnText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: 'bold'
  },
  adminItemCard: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10
  },
  adminItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  adminItemId: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold'
  },
  statusMiniBadge: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  adminItemContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4
  },
  adminItemThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  adminItemTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 4
  },
  adminItemDesc: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 8,
    lineHeight: 15
  },
  adminItemFooter: {
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 6
  },
  adminItemFooterText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    marginVertical: 1
  },

  // Modal styling general
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderBottomWidth: 0
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  modalTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold'
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  modalItemText: {
    color: COLORS.text,
    fontSize: 13
  },
  modalInstruction: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 12
  },
  photoPickerRealRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10
  },
  photoPickerRealBtn: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 10
  },
  photoPickerIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.primary + '33'
  },
  photoPickerRealText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center'
  },
  modalDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16
  },
  mockListScroll: {
    maxHeight: 180
  },
  mockPhotoOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: COLORS.inputBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    marginBottom: 10
  },
  mockPhotoThumb: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12
  },
  mockPhotoName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: 'bold'
  },

  // Admin Detail Update Modal styling
  adminModalDetails: {
    marginBottom: 14
  },
  adminModalId: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6
  },
  adminModalInfoText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginVertical: 1
  },
  adminModalDescTitle: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4
  },
  adminModalDescText: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8
  },
  adminModalImageContainer: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder
  },
  adminModalImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  statusRadioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  statusRadioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    width: (width - 64) / 3
  },
  statusRadioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff22',
    marginRight: 6
  },
  statusRadioLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.textSecondary
  },

  // Navigation tab bar
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  tabBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    marginTop: 4,
    fontWeight: '500'
  },

  // Citizen Authentication Gateway Styles
  authContainer: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%'
  },
  authCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary + '33',
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6
  },
  authTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  authToggleBtn: {
    marginTop: 15,
    paddingVertical: 10,
    alignItems: 'center'
  },
  authToggleText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline'
  }
});
