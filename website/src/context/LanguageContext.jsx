import React, { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // Nav & Header
    brandName: 'TVK Marappalam',
    brandFullName: 'Thamilaga Vetri Kazhagam',
    brandSub: 'Marappalam Village, Madukkarai, Coimbatore',
    navHome: 'Home',
    navFileComplaint: 'File Grievance',
    navTrackStatus: 'Track Grievance',
    navNews: 'News',
    navEvents: 'Events',
    navAdmin: 'Admin Portal',
    navDownloadApp: 'Download App',
    
    // Hero Banner
    heroTitle: 'Stronger Voice, Better Marappalam',
    heroSubtitle: 'TVK Citizen Grievance & Village Community Portal',
    heroDesc: 'Submit your local issues directly to TVK Marappalam village representatives. We act as a bridge between you and local authorities to address grievances swiftly.',
    heroFileBtn: 'File a New Grievance',
    heroTrackBtn: 'Track Existing Grievance',
    
    // Stats Section
    statComplaintsFiled: 'Complaints Escalated',
    statComplaintsResolved: 'Issues Resolved',
    statActiveVolunteers: 'Active Volunteers',
    statVillagesServed: 'Wards Covered',

    // Complaint Form
    formTitle: 'Submit Local Grievance',
    formDesc: 'Please fill in the details of the issue you are facing. Your details will be kept confidential while we escalate this to the administration.',
    labelName: 'Your Full Name (பெயர்)',
    labelPhone: 'Phone Number (கைபேசி எண்)',
    labelAddress: 'Residential Address in Marappalam (முகவரி)',
    labelCategory: 'Grievance Category (பிரச்சனை வகை)',
    labelTitle: 'Grievance Title (தலைப்பு)',
    labelDesc: 'Detailed Description of the Issue (விளக்கம்)',
    labelImage: 'Upload Reference Photo (optional) (புகைப்படம்)',
    selectCategory: 'Select a Category',
    catWater: 'Water Supply & Leakage',
    catStreetLight: 'Street Light Faults',
    catRoad: 'Road Damage & Drainage Blocks',
    catWaste: 'Garbage & Waste Disposal',
    catElectricity: 'Electricity Issues',
    catOther: 'Other Local Grievances',
    placeholderName: 'e.g. R. Karthikeyan',
    placeholderPhone: '10-digit mobile number',
    placeholderAddress: 'Door No, Street Name, Marappalam',
    placeholderTitle: 'Brief title of the issue',
    placeholderDesc: 'Please write when the issue started, specific location details, and how it affects residents.',
    btnSubmit: 'Submit Grievance to TVK',
    submitting: 'Registering in Database...',
    successTitle: 'Grievance Registered Successfully!',
    successDesc: 'Your complaint has been logged. Please write down or copy your Complaint ID for future tracking:',
    successNote: 'Our TVK representatives will inspect the site and escalate the issue to the Madukkarai municipal authorities.',
    btnFileAnother: 'File Another Complaint',

    // Track Status
    trackTitle: 'Track Grievance Status',
    trackDesc: 'Enter the unique Complaint ID (e.g., TVK-MP-2026-0001) provided to you when filing your grievance.',
    placeholderTrack: 'Enter Complaint ID (e.g., TVK-MP-2026-0001)',
    btnSearch: 'Search Status',
    searching: 'Searching database...',
    errNotFound: 'No complaint found with this ID. Please double check and try again.',
    statusLabel: 'Current Status',
    statusPending: 'Pending TVK Review',
    statusProgress: 'Escalated & In Progress',
    statusResolved: 'Resolved',
    detailsTitle: 'Grievance Details',
    detailsID: 'Complaint ID',
    detailsFiledOn: 'Date Filed',
    detailsCategory: 'Category',
    detailsDesc: 'Description',
    detailsRemarks: 'Official Action / TVK Remarks',
    detailsNoRemarks: 'Our team is reviewing the issue and preparing to contact the authorities.',

    // News Section
    newsTitle: 'Local News & Announcements',
    newsSubtitle: 'Stay updated with TVK social activities and official updates in Madukkarai Union.',
    noNews: 'No updates available at the moment.',
    postedOn: 'Posted on',

    // Events Section
    eventsTitle: 'Upcoming Community Events',
    eventsSubtitle: 'Join us in our welfare camps, meetings, and community service drives in Marappalam.',
    noEvents: 'No upcoming events scheduled right now.',
    eventDate: 'Date',
    eventTime: 'Time',
    eventLocation: 'Venue',

    // Footer
    footerDesc: 'Thamilaga Vetri Kazhagam (TVK) - Marappalam Village Unit. Committed to public service, transparency, and progress in Madukkarai Union, Coimbatore.',
    footerQuickLinks: 'Quick Links',
    footerContact: 'Contact Local Representative',
    repName: 'K. Vignesh (TVK Marappalam Coordinator)',
    repPhone: 'Phone: +91 98940 12345',
    repEmail: 'Email: marappalam@tvk.org.in',
    footerRights: '© 2026 Thamilaga Vetri Kazhagam - Marappalam Unit. Crafted for local welfare.',

    // Admin Portal
    adminTitle: 'TVK Officer Login',
    adminRegisterTitle: 'TVK Officer Registration',
    adminSubtitle: 'Access restricted to authorized TVK Marappalam administrators.',
    adminRegisterSubtitle: 'Create an authorized TVK Marappalam administrator account.',
    labelUser: 'Username',
    labelPass: 'Password',
    placeholderUser: 'Enter admin username',
    placeholderPass: 'Enter password',
    btnLogin: 'Access Dashboard',
    btnRegister: 'Register & Access Dashboard',
    loggingIn: 'Verifying credentials...',
    loggingRegister: 'Registering administrative user...',
    adminWelcome: 'Welcome, TVK Administrator',
    btnLogout: 'Sign Out',
    toggleLogin: 'Already have an account? Login',
    toggleRegister: "Don't have an account? Register",
    confirmPassLabel: 'Confirm Password',
    placeholderConfirmPass: 'Re-enter password',
    errPassMismatch: 'Passwords do not match.',
    adminDashboardTitle: 'Marappalam Grievance Management Dashboard',
    adminTotal: 'Total Requests',
    adminPending: 'Pending Review',
    adminProgress: 'In Progress',
    adminResolved: 'Resolved',
    tabComplaints: 'Complaints List',
    tabAddNews: 'Post News',
    tabAddEvent: 'Create Event',
    tabUsers: 'Profile Management',
    adminUsersTitle: 'Profile & Admin User Management',
    userFormTitle: 'Add New Admin Account',
    activeUsersTitle: 'Active Admin Accounts',
    btnCreateUser: 'Add Account',
    errDeleteSelf: 'You cannot delete the account you are currently logged in with.',
    confirmDeleteUser: 'Are you sure you want to delete this admin account?',
    tabCitizens: 'App Users',
    citizenListTitle: 'Registered Mobile Application Users (Citizens)',
    colCitizenName: 'Name',
    colCitizenPhone: 'Phone',
    colCitizenEmail: 'Email',
    colCitizenAddress: 'Address',
    colCitizenUsername: 'Username',
    confirmDeleteCitizen: 'Are you sure you want to delete this citizen account?',
    
    // Admin Actions
    adminUpdateStatus: 'Update Grievance Status',
    adminRemarksLabel: 'Official Action Taken / Remarks',
    adminPlaceholderRemarks: 'Enter actions taken, letters sent, or resolution details...',
    adminSaveBtn: 'Save Changes',
    adminSaving: 'Saving...',
    adminFilterAll: 'All Categories',
    adminFilterStatus: 'All Statuses',

    // News/Event Form
    newsFormTitle: 'Publish Local Announcement',
    eventFormTitle: 'Schedule New Community Event',
    fieldTitleEn: 'Title (English)',
    fieldTitleTa: 'Title (Tamil)',
    fieldContentEn: 'Content (English)',
    fieldContentTa: 'Content (Tamil)',
    fieldDate: 'Date',
    fieldTime: 'Time',
    fieldLocationEn: 'Venue (English)',
    fieldLocationTa: 'Venue (Tamil)',
    btnPublish: 'Publish Post',
    publishing: 'Publishing...',
    btnCreateEvent: 'Schedule Event',
    btnDelete: 'Delete',
    
    // Representative Profile
    navLeadership: 'Leadership',
    tabLeaders: 'Leadership Team',
    leaderFormTitle: 'Add Leader Profile',
    leaderListTitle: 'TVK Marappalam Office Bearers & Leaders',
    btnCreateLeader: 'Save Leader Profile',
    confirmDeleteLeader: 'Are you sure you want to delete this leader profile?',
    confirmDeleteComplaint: 'Are you sure you want to delete this grievance record?',
    confirmDeleteNews: 'Are you sure you want to delete this news announcement?',
    confirmDeleteEvent: 'Are you sure you want to delete this scheduled event?',
    repTitle: 'TVK Marappalam Leadership',
    repSubtitle: 'Dedicated to serving the citizens of Ward 3 and 4, Marappalam.'
  },
  ta: {
    // Nav & Header
    brandName: 'தவெக மரப்பாலம்',
    brandFullName: 'தமிழக வெற்றி கழகம்',
    brandSub: 'மரப்பாலம் கிராமம், மதுக்கரை, கோயம்புத்தூர்',
    navHome: 'முகப்பு',
    navFileComplaint: 'புகார் பதிவு',
    navTrackStatus: 'புகார் நிலை',
    navNews: 'செய்திகள்',
    navEvents: 'நிகழ்வுகள்',
    navAdmin: 'நிர்வாகப் பிரிவு',
    navDownloadApp: 'செயலியைப் பதிவிறக்கு',
    
    // Hero Banner
    heroTitle: 'உயர்ந்த குரல், சிறந்த மரப்பாலம்',
    heroSubtitle: 'தவெக பொதுமக்கள் புகார் & கிராம சமூக இணையதளம்',
    heroDesc: 'உங்கள் பகுதி பொதுப் பிரச்சனைகளை நேரடியாக தவெக மரப்பாலம் கிராம பிரதிநிதிகளிடம் சமர்ப்பியுங்கள். உங்களுக்கும் உள்ளூர் அதிகாரிகளுக்கும் பாலமாக இருந்து குறைகளை விரைவாக களைய பாடுபடுவோம்.',
    heroFileBtn: 'புதிய புகார் பதிவு செய்',
    heroTrackBtn: 'புகாரின் நிலையை தேடு',
    
    // Stats Section
    statComplaintsFiled: 'மனுக்கள் சமர்ப்பிக்கப்பட்டவை',
    statComplaintsResolved: 'தீர்வு காணப்பட்டவை',
    statActiveVolunteers: 'தன்னார்வலர்கள்',
    statVillagesServed: 'வார்டுகள்',

    // Complaint Form
    formTitle: 'உள்ளூர் குறைகள் சமர்ப்பிப்பு',
    formDesc: 'நீங்கள் எதிர்கொள்ளும் பிரச்சனையின் விவரங்களை கீழே பூர்த்தி செய்யவும். உங்களைப் பற்றிய விவரங்கள் ரகசியமாக வைக்கப்பட்டு, உரிய அதிகாரிகளிடம் கொண்டு செல்லப்படும்.',
    labelName: 'உங்கள் முழு பெயர்',
    labelPhone: 'கைபேசி எண்',
    labelAddress: 'மரப்பாலத்தின் குடியிருப்பு முகவரி',
    labelCategory: 'பிரச்சனை வகை',
    labelTitle: 'பிரச்சனையின் தலைப்பு',
    labelDesc: 'பிரச்சனையின் விரிவான விளக்கம்',
    labelImage: 'பிரச்சனை தொடர்பான புகைப்படம் (தேவையெனில்)',
    selectCategory: 'வகை தேர்ந்தெடுக்கவும்',
    catWater: 'குடிநீர் விநியோகம் & கசிவு',
    catStreetLight: 'தெருவிளக்கு பழுதுகள்',
    catRoad: 'சாலை பழுது & சாக்கடை அடைப்பு',
    catWaste: 'குப்பை & கழிவு மேலாண்மை',
    catElectricity: 'மின்சார பிரச்சனைகள்',
    catOther: 'இதர உள்ளூர் பிரச்சனைகள்',
    placeholderName: 'உதாரணம்: ஆர். கார்த்திகேயன்',
    placeholderPhone: '10-இலக்க கைபேசி எண்',
    placeholderAddress: 'கதவு எண், தெரு பெயர், மரப்பாலம்',
    placeholderTitle: 'பிரச்சனையின் சுருக்கமான தலைப்பு',
    placeholderDesc: 'பிரச்சனை எப்போது தொடங்கியது, எந்த குறிப்பிட்ட இடத்தில் உள்ளது, இதனால் மக்களுக்கு ஏற்படும் சிரமங்களை விளக்கவும்.',
    btnSubmit: 'தவெக-விடம் புகாரை பதிவு செய்',
    submitting: 'தரவுத்தளத்தில் பதிவு செய்யப்படுகிறது...',
    successTitle: 'புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!',
    successDesc: 'உங்கள் புகார் பதிவு செய்யப்பட்டுள்ளது. எதிர்கால குறிப்புக்காக உங்கள் தனித்துவமான புகார் ஐடியை (ID) குறித்துக் கொள்ளவும்:',
    successNote: 'எங்கள் தவெக பிரதிநிதிகள் நேரில் ஆய்வு செய்து, மதுக்கரை நகராட்சி அதிகாரிகளின் கவனத்திற்கு இப்பிரச்சனையை கொண்டு செல்வார்கள்.',
    btnFileAnother: 'மற்றொரு புகாரை பதிவு செய்',

    // Track Status
    trackTitle: 'புகார் நிலையை அறிய',
    trackDesc: 'புகார் பதிவு செய்தபோது உங்களுக்கு வழங்கப்பட்ட தனித்துவமான புகார் ஐடியை (ID) உள்ளிடவும் (எ.கா. TVK-MP-2026-0001).',
    placeholderTrack: 'புகார் ஐடியை உள்ளிடவும் (எ.கா: TVK-MP-2026-0001)',
    btnSearch: 'நிலையை தேடு',
    searching: 'தேடப்படுகிறது...',
    errNotFound: 'இந்த ஐடியில் எந்த புகாரும் கண்டறியப்படவில்லை. தயவுசெய்து மீண்டும் சரிபார்த்து முயற்சிக்கவும்.',
    statusLabel: 'தற்போதைய நிலை',
    statusPending: 'தவெக பரிசீலனையில் உள்ளது',
    statusProgress: 'அதிகாரிகளுக்கு கொண்டு செல்லப்பட்டு, செயல்பாட்டில் உள்ளது',
    statusResolved: 'தீர்வு காணப்பட்டது',
    detailsTitle: 'புகாரின் விவரங்கள்',
    detailsID: 'புகார் ஐடி',
    detailsFiledOn: 'பதிவு செய்யப்பட்ட தேதி',
    detailsCategory: 'வகை',
    detailsDesc: 'விளக்கம்',
    detailsRemarks: 'அதிகாரப்பூர்வ நடவடிக்கை / தவெக கருத்து',
    detailsNoRemarks: 'எங்கள் குழு இப்பிரச்சனையை ஆய்வு செய்து, அதிகாரிகளை தொடர்பு கொள்ள தயாராகி வருகிறது.',

    // News Section
    newsTitle: 'உள்ளூர் செய்திகள் & அறிவிப்புகள்',
    newsSubtitle: 'மதுக்கரை ஒன்றிய தவெக-வின் சமூக நலப்பணிகள் மற்றும் அதிகாரப்பூர்வ அறிவிப்புகளை உடனுக்குடன் தெரிந்து கொள்ளுங்கள்.',
    noNews: 'தற்போது செய்திகள் எதுவும் இல்லை.',
    postedOn: 'பதிவிட்ட நாள்',

    // Events Section
    eventsTitle: 'வரவிருக்கும் சமூக நல நிகழ்வுகள்',
    eventsSubtitle: 'மரப்பாலத்தில் நடைபெற உள்ள இலவச மருத்துவ முகாம்கள், கூட்டங்கள் மற்றும் பொதுப்பணிகளில் கலந்துகொள்ளுங்கள்.',
    noEvents: 'தற்போது நிகழ்வுகள் எதுவும் திட்டமிடப்படவில்லை.',
    eventDate: 'தேதி',
    eventTime: 'நேரம்',
    eventLocation: 'இடம்',

    // Footer
    footerDesc: 'தமிழக வெற்றி கழகம் (தவெக) - மரப்பாலம் கிளை. கோவை மதுக்கரை ஒன்றியத்தில் மக்கள் சேவை, வெளிப்படைத்தன்மை மற்றும் முன்னேற்றத்திற்காக பாடுபடுகிறது.',
    footerQuickLinks: 'விரைவு இணைப்புகள்',
    footerContact: 'உள்ளூர் பிரதிநிதி தொடர்பு',
    repName: 'கே. விக்னேஷ் (தவெக மரப்பாலம் ஒருங்கிணைப்பாளர்)',
    repPhone: 'கைபேசி: +91 98940 12345',
    repEmail: 'மின்னஞ்சல்: marappalam@tvk.org.in',
    footerRights: '© 2026 தமிழக வெற்றி கழகம் - மரப்பாலம் கிளை. மக்கள் நலனுக்காக உருவாக்கப்பட்டது.',

    // Admin Portal
    adminTitle: 'தவெக நிர்வாகிகள் உள்நுழைவு',
    adminRegisterTitle: 'தவெக நிர்வாகிகள் பதிவு',
    adminSubtitle: 'அனுமதிக்கப்பட்ட தவெக மரப்பாலம் நிர்வாகிகளுக்கு மட்டுமே இந்த அணுகல்.',
    adminRegisterSubtitle: 'புதிய தவெக மரப்பாலம் நிர்வாகக் கணக்கை உருவாக்கவும்.',
    labelUser: 'பயனர் பெயர்',
    labelPass: 'கடவுச்சொல்',
    placeholderUser: 'நிர்வாகி பயனர் பெயரை உள்ளிடவும்',
    placeholderPass: 'கடவுச்சொல்லை உள்ளிடவும்',
    btnLogin: 'நிர்வாக பலகையை அணுகு',
    btnRegister: 'பதிவுசெய்து நிர்வாக பலகையை அணுகு',
    loggingIn: 'விவரங்கள் சரிபார்க்கப்படுகின்றன...',
    loggingRegister: 'நிர்வாகப் பயனர் பதிவு செய்யப்படுகிறது...',
    adminWelcome: 'வரவேற்கிறோம், தவெக நிர்வாகி',
    btnLogout: 'வெளியேறு',
    toggleLogin: 'ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்',
    toggleRegister: 'கணக்கு இல்லையா? பதிவு செய்யவும்',
    confirmPassLabel: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    placeholderConfirmPass: 'கடவுச்சொல்லை மீண்டும் உள்ளிடவும்',
    errPassMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    adminDashboardTitle: 'மரப்பாலம் குறைகள் மேலாண்மை கட்டுப்பாட்டு பலகை',
    adminTotal: 'மொத்த புகார்கள்',
    adminPending: 'பரிசீலனையில்',
    adminProgress: 'செயல்பாட்டில்',
    adminResolved: 'தீர்க்கப்பட்டவை',
    tabComplaints: 'புகார்களின் பட்டியல்',
    tabAddNews: 'செய்தி வெளியிட',
    tabAddEvent: 'நிகழ்வு உருவாக்க',
    tabUsers: 'சுயவிவர மேலாண்மை',
    adminUsersTitle: 'சுயவிவரம் & நிர்வாகப் பயனர் மேலாண்மை',
    userFormTitle: 'புதிய நிர்வாகக் கணக்கைச் சேர்',
    activeUsersTitle: 'செயலில் உள்ள நிர்வாகக் கணக்குகள்',
    btnCreateUser: 'நிர்வாகியைச் சேர்',
    errDeleteSelf: 'நீங்கள் தற்போது உள்நுழைந்திருக்கும் கணக்கை நீக்க முடியாது.',
    confirmDeleteUser: 'இந்த நிர்வாகக் கணக்கை நீக்க விரும்புகிறீர்களா?',
    tabCitizens: 'செயலி பயனர்கள்',
    citizenListTitle: 'பதிவு செய்யப்பட்ட மொபைல் செயலி பயனர்கள் (குடிமக்கள்)',
    colCitizenName: 'பெயர்',
    colCitizenPhone: 'கைபேசி',
    colCitizenEmail: 'மின்னஞ்சல்',
    colCitizenAddress: 'முகவரி',
    colCitizenUsername: 'பயனர் பெயர்',
    confirmDeleteCitizen: 'இந்த குடிமகன் கணக்கை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    
    // Admin Actions
    adminUpdateStatus: 'புகாரின் நிலையை மாற்று',
    adminRemarksLabel: 'மேற்கொள்ளப்பட்ட நடவடிக்கை / கருத்துகள்',
    adminPlaceholderRemarks: 'அதிகாரிகளுக்கு அனுப்பப்பட்ட கடிதங்கள், எடுக்கப்பட்ட நடவடிக்கைகள் அல்லது தீர்வு விவரங்களை உள்ளிடவும்...',
    adminSaveBtn: 'மாற்றங்களை சேமி',
    adminSaving: 'சேமிக்கப்படுகிறது...',
    adminFilterAll: 'அனைத்து பிரிவுகளும்',
    adminFilterStatus: 'அனைத்து நிலைகளும்',

    // News/Event Form
    newsFormTitle: 'உள்ளூர் அறிவிப்பை வெளியிடு',
    eventFormTitle: 'புதிய சமூக நிகழ்வை உருவாக்கு',
    fieldTitleEn: 'தலைப்பு (ஆங்கிலத்தில்)',
    fieldTitleTa: 'தலைப்பு (தமிழில்)',
    fieldContentEn: 'உள்ளடக்கம் (ஆங்கிலத்தில்)',
    fieldContentTa: 'உள்ளடக்கம் (தமிழில்)',
    fieldDate: 'தேதி',
    fieldTime: 'நேரம்',
    fieldLocationEn: 'இடம் (ஆங்கிலத்தில்)',
    fieldLocationTa: 'இடம் (தமிழில்)',
    btnPublish: 'அறிவிப்பை வெளியிடு',
    publishing: 'வெளியிடப்படுகிறது...',
    btnCreateEvent: 'நிகழ்வை திட்டமிடு',
    btnDelete: 'நீக்கு',
    
    // Representative Profile
    navLeadership: 'நிர்வாகிகள்',
    tabLeaders: 'நிர்வாகிகள் அணி',
    leaderFormTitle: 'நிர்வாகி சுயவிவரம் சேர்',
    leaderListTitle: 'தவெக மரப்பாலம் பொறுப்பாளர்கள் மற்றும் நிர்வாகிகள்',
    btnCreateLeader: 'நிர்வாகி சுயவிவரத்தை சேமி',
    confirmDeleteLeader: 'இந்த நிர்வாகி சுயவிவரத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    confirmDeleteComplaint: 'இந்த புகார் பதிவை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    confirmDeleteNews: 'இந்த செய்தி அறிவிப்பை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    confirmDeleteEvent: 'இந்த நிகழ்வை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    repTitle: 'தவெக மரப்பாலம் தலைமைத்துவம்',
    repSubtitle: 'மரப்பாலம் வார்டு 3 மற்றும் 4 மக்களின் சேவையில் அர்ப்பணிப்புடன்.'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('ta'); // Default to Tamil for local authenticity!

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'ta' : 'en'));
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
