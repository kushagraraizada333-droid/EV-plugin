import type { Language } from '../types';

export const T = {
  brand: { en: 'EVPluginJaipur', hi: 'EVPluginJaipur' },

  // Minimal Login Screen
  login: {
    title: { en: 'Sign In', hi: 'साइन इन' },
    mobilePlaceholder: { en: '10-digit mobile number', hi: '10-अंकों का मोबाइल नंबर' },
    mobileInvalid: {
      en: 'Please enter a valid 10-digit Indian mobile number.',
      hi: 'कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।',
    },
    otpInvalid: {
      en: 'Please enter the 4-digit OTP code.',
      hi: 'कृपया 4 अंकों का OTP कोड दर्ज करें।',
    },
    continueBtn: { en: 'Continue →', hi: 'आगे बढ़ें →' },
    otpLabel: { en: 'OTP Code', hi: 'OTP कोड' },
    changePhone: { en: 'Edit number', hi: 'नंबर बदलें' },
    verifyEnter: { en: 'Verify & Enter', hi: 'सत्यापित करें और प्रवेश करें' },
    verifying: { en: 'Verifying...', hi: 'सत्यापन हो रहा है...' },
    carOwner: { en: 'Car Owner', hi: 'कार मालिक' },
    carOwnerSub: { en: 'Aarav • RJ-14 EV 4021', hi: 'आरव • RJ-14 EV 4021' },
    fleetDriver: { en: 'Fleet Driver', hi: 'फ़्लीट ड्राइवर' },
    fleetDriverSub: { en: 'Rajesh • Fleet #JP-402', hi: 'राजेश • फ़्लीट #JP-402' },
    quickDemoBtn: { en: 'Quick Demo Login →', hi: 'त्वरित डेमो लॉगिन →' },
  },

  // Startup Welcome Role Modal ("Who is charging today?")
  roleModal: {
    heading: { en: 'Who is charging today?', hi: 'आज कौन चार्ज कर रहा है?' },
    helper: {
      en: 'Pick one so we can set up the best view for you.',
      hi: 'अपना विकल्प चुनें ताकि हम आपके लिए सबसे सही व्यू सेट कर सकें।',
    },
    otpLink: {
      en: 'Or sign in with Mobile OTP →',
      hi: 'या मोबाइल OTP से साइन इन करें →',
    },
    backToRoles: {
      en: '← Back to quick options',
      hi: '← त्वरित विकल्पों पर वापस जाएं',
    },
    switchRoleAria: {
      en: 'Switch charging role',
      hi: 'चार्जिंग भूमिका बदलें',
    },
    cards: {
      personal: {
        title: { en: 'Personal Car Owner', hi: 'पर्सनल कार मालिक' },
        sub: {
          en: 'Daily Jaipur city drives • Direct UPI payment',
          hi: 'जयपुर शहर की रोज़ाना ड्राइव • सीधा UPI पेमेंट',
        },
        pill: { en: 'Car Owner', hi: 'कार मालिक' },
      },
      fleet: {
        title: { en: 'Cab / Fleet Driver', hi: 'कैब / फ़्लीट ड्राइवर' },
        sub: {
          en: 'Fast shift charging • Direct company billing (₹0 wallet)',
          hi: 'तेज़ शिफ्ट चार्जिंग • सीधा कंपनी बिलिंग (₹0 वॉलेट)',
        },
        pill: { en: 'Fleet Driver', hi: 'फ़्लीट ड्राइवर' },
      },
      highway: {
        title: { en: 'Highway / Family Trip', hi: 'हाईवे / फ़ैमिली ट्रिप' },
        sub: {
          en: 'Delhi–Jaipur NH-48 • Highlights shaded hubs & lounges',
          hi: 'दिल्ली–जयपुर NH-48 • शेड वाले हब व लाउंज हाइलाइट',
        },
        pill: { en: 'Highway Trip', hi: 'हाईवे ट्रिप' },
      },
      senior: {
        title: { en: 'First-Time / Senior EV Owner', hi: 'पहली बार / सीनियर EV मालिक' },
        sub: {
          en: 'Extra-large text & super simple step-by-step view',
          hi: 'बड़े अक्षर और बेहद आसान स्टेप-बाय-स्टेप व्यू',
        },
        pill: { en: 'Senior / Easy', hi: 'आसान / बड़ा व्यू' },
      },
    },
  },

  // Navbar Tabs & Controls
  tabs: {
    t1: { en: '1. Stations', hi: '1. स्टेशन' },
    t2: { en: '2. Details', hi: '2. विवरण' },
    t3: { en: '3. Pay & Start', hi: '3. भुगतान व शुरू' },
    t4: { en: '4. Live Status', hi: '4. लाइव स्थिति' },
  },
  nav: {
    customizeBtn: { en: 'Customize', hi: 'कस्टमाइज़' },
    demoBtn: { en: 'Demo', hi: 'डेमो' },
    logout: { en: 'Logout', hi: 'लॉगआउट' },
  },

  // Customize Drawer
  customize: {
    title: { en: 'Customize', hi: 'पसंद सेट करें' },
    carLabel: { en: 'Your EV', hi: 'आपकी इलेक्ट्रिक कार' },
    targetLabel: { en: 'Target Battery Slider', hi: 'बैटरी लक्ष्य' },
    textSizeLabel: { en: 'Text Size', hi: 'अक्षरों का आकार' },
    textSizes: {
      normal: { en: 'Normal', hi: 'सामान्य' },
      large: { en: 'Large', hi: 'बड़ा' },
      xlarge: { en: 'Extra Large', hi: 'बहुत बड़ा' },
    },
    shadeLabel: { en: 'Light Pink Shade', hi: 'हल्का गुलाबी रंग' },
    shades: {
      blossom: { en: 'Gulabi Blossom (#EC4899)', hi: 'गुलाबी ब्लॉसम (#EC4899)' },
      rose: { en: 'Soft Rose (#F43F5E)', hi: 'सॉफ्ट रोज़ (#F43F5E)' },
      lotus: { en: 'Pastel Lotus (#DB2777)', hi: 'पेस्टल लोटस (#DB2777)' },
    },
    done: { en: 'Done', hi: 'हो गया' },
  },

  // Demo Drawer
  demo: {
    title: { en: 'Demo Controls', hi: 'डेमो सेटिंग्स' },
    designViewLabel: { en: 'Design View', hi: 'डिज़ाइन मोड' },
    hifi: { en: 'Light Pink UI', hi: 'लाइट पिंक UI' },
    lofi: { en: 'Simple Wireframe (Lo-Fi)', hi: 'सादा वायरफ्रेम (Lo-Fi)' },
    weatherLabel: { en: 'Jaipur Weather', hi: 'जयपुर मौसम' },
    normal: { en: 'Normal (32°C)', hi: 'सामान्य (32°C)' },
    hot: { en: 'Hot Day (46°C)', hi: 'तेज़ गर्मी (46°C)' },
    switchLogin: { en: 'Switch to Login Page', hi: 'लॉगिन पेज पर जाएं' },
    reset: { en: 'Reset Demo', hi: 'डेमो रीसेट करें' },
  },

  // Screen 1: Home (NO café / washroom mentions!)
  s1: {
    heroTitle: { en: 'Fast EV Charging Across Jaipur.', hi: 'जयपुर भर में तेज़ EV चार्जिंग।' },
    heroSub: {
      en: 'Pick a station below to check live slots, book in seconds, and pay with UPI.',
      hi: 'नीचे स्टेशन चुनें, लाइव स्लॉट देखें, सेकंडों में बुक करें और UPI से भुगतान करें।',
    },
    heroLocationTag: { en: 'Hawa Mahal • Jaipur', hi: 'हवा महल • जयपुर' },
    heroWireframeLabel: {
      en: '[ IMAGE: HAWA MAHAL, JAIPUR ]',
      hi: '[ इमेज: हवा महल, जयपुर ]',
    },
    swapMediaTooltip: {
      en: 'Swap hero photo or .mp4 clip',
      hi: 'हीरो फोटो या .mp4 क्लिप बदलें',
    },
    searchPlaceholder: {
      en: 'Search Malviya Nagar, C-Scheme, Vaishali Nagar, NH-48...',
      hi: 'मालवीय नगर, सी-स्कीम, वैशाली नगर, NH-48 खोजें...',
    },
    clearSearch: { en: 'Clear search', hi: 'खोज साफ़ करें' },
    filters: {
      all: { en: 'All Stations', hi: 'सभी स्टेशन' },
      freeNow: { en: 'Free Now', hi: 'अभी खाली' },
      highway: { en: 'Highway Stops', hi: 'हाईवे स्टॉप' },
    },
    play: { en: 'Play', hi: 'चलाएं' },
    pause: { en: 'Pause', hi: 'रोकें' },
    uploadVideo: { en: 'Upload Video (.mp4)', hi: 'वीडियो अपलोड करें (.mp4)' },
    mapTitle: { en: 'Jaipur Station Map', hi: 'जयपुर स्टेशन मैप' },
    hubsCount: { en: 'Hubs', hi: 'हब' },
    liveGrid32: { en: 'Jaipur Live Grid • 32°C', hi: 'जयपुर लाइव नेटवर्क • 32°C' },
    summerMode46: { en: 'Hot Day 46°C • Jaipur', hi: 'तेज़ गर्मी 46°C • जयपुर' },
    legendFree: { en: 'Verified Free', hi: 'सत्यापित खाली' },
    legendCheck: { en: 'Check First', hi: 'पहले जांचें' },
    freeText: { en: 'Free', hi: 'खाली' },
    slotsFreeText: { en: 'Slots Free', hi: 'स्लॉट खाली' },
    unitText: { en: 'unit', hi: 'यूनिट' },
    minsText: { en: 'mins', hi: 'मिनट' },
    minsShort: { en: 'min', hi: 'मिनट' },
    selectBtn: { en: 'Select →', hi: 'चुनें →' },
    noMatches: { en: 'No stations match', hi: 'कोई मेल खाता स्टेशन नहीं मिला' },
    showAllBtn: { en: 'Show All', hi: 'सभी दिखाएं' },
  },

  // No Shed / Open-Air Heat Warning (for hasShed: false stations)
  noShed: {
    pill: { en: '⚠️ No Shed', hi: '⚠️ शेड नहीं है' },
    statement: {
      en: 'No shed here — direct heat may lower charging efficiency and take longer than usual.',
      hi: 'यहाँ शेड नहीं है — सीधी गर्मी से चार्जिंग की स्पीड कम हो सकती है और ज़्यादा समय लग सकता है।',
    },
    lofiLabel: { en: '[ ! ] No Shed Warning', hi: '[ ! ] शेड नहीं चेतावनी' },
  },

  // Live Location & Nearest Station Map Highlights
  map: {
    youAreHere: { en: 'You are here', hi: 'आप यहाँ हैं' },
    myLocation: { en: 'My Location', hi: 'मेरा स्थान' },
    changeLocation: { en: 'Change My Location', hi: 'मेरा स्थान बदलें' },
    changeCurrentLocation: { en: 'Change Current Location', hi: 'वर्तमान स्थान बदलें' },
    changeLocationShort: { en: 'Change Location', hi: 'स्थान बदलें' },
    currentLocation: { en: 'Current Location', hi: 'वर्तमान स्थान' },
    currentShort: { en: 'Current', hi: 'स्थान' },
    fullScreenMap: { en: 'Full Screen Map', hi: 'फ़ुल स्क्रीन मैप' },
    exitFullScreen: { en: 'Exit Full Screen', hi: 'फ़ुल स्क्रीन बंद करें' },
    nearest: { en: 'Nearest', hi: 'सबसे पास' },
    nearestUpper: { en: 'NEAREST', hi: 'सबसे पास' },
    nearestStationUpper: { en: 'NEAREST STATION', hi: 'सबसे पास स्टेशन' },
    nearestToYou: { en: 'Nearest to You', hi: 'आपके सबसे पास' },
    slotsAvailable: { en: 'slots available', hi: 'स्लॉट खाली' },
    slotsWord: { en: 'slots', hi: 'स्लॉट' },
    minsToReach: { en: 'mins to reach', hi: 'मिनट में पहुँचें' },
    minsAway: { en: 'mins away', hi: 'मिनट दूर' },
    busyLabel: { en: 'Busy', hi: 'व्यस्त' },
    minsChar: { en: 'm', hi: 'मि' },
    nearestFreeCharger: { en: 'Nearest Free Charger:', hi: 'सबसे पास खाली चार्जर:' },
    bookNearest: { en: 'Book Nearest →', hi: 'सबसे पास बुक करें →' },
    noFreeHub: { en: 'All filtered hubs currently busy', hi: 'सभी चुने हुए हब अभी व्यस्त हैं' },
    locations: {
      wtpLabel: { en: 'WTP', hi: 'WTP' },
      wtpFull: { en: 'WTP (World Trade Park)', hi: 'WTP (वर्ल्ड ट्रेड पार्क)' },
      jlnMargLabel: { en: 'JLN Marg', hi: 'जेएलएन मार्ग' },
      jlnMargSub: { en: 'JLN Marg, Jaipur', hi: 'जेएलएन मार्ग, जयपुर' },
      cSchemeLabel: { en: 'C-Scheme', hi: 'सी-स्कीम' },
      cSchemeSub: { en: 'C-Scheme, Jaipur', hi: 'सी-स्कीम, जयपुर' },
      vaishaliLabel: { en: 'Vaishali Nagar', hi: 'वैशाली नगर' },
      vaishaliSub: { en: 'Vaishali Nagar, Jaipur', hi: 'वैशाली नगर, जयपुर' },
    },
  },

  // Screen 2: Selected Station Details
  s2: {
    backAll: { en: 'Back to All Stations', hi: 'सभी स्टेशनों पर वापस' },
    galleryHeading: { en: 'Station Photos', hi: 'स्टेशन की फोटो' },
    clickZoom: { en: 'Click any photo to zoom', hi: 'बड़ा देखने के लिए क्लिक करें' },
    uploadPhoto: { en: 'Upload Photo', hi: 'फोटो अपलोड करें' },
    close: { en: 'Close', hi: 'बंद करें' },
    slotPickerTitle: { en: 'Pick Your Slot', hi: 'अपना स्लॉट चुनें' },
    freeBaysSub: { en: 'free bays ready', hi: 'खाली स्लॉट तैयार' },
    slotWord: { en: 'Slot', hi: 'स्लॉट' },
    freeClick: { en: 'Free — Click to Pick', hi: 'खाली — चुनने के लिए क्लिक करें' },
    inUse: { en: 'In Use', hi: 'चार्जिंग में' },
    leftText: { en: 'left', hi: 'बाकी' },
    blockedCar: { en: 'Blocked by Petrol Car', hi: 'पेट्रोल कार खड़ी है' },
    broken: { en: 'Not Working', hi: 'काम नहीं कर रहा' },
    blockedHelpBtn: { en: 'Reached here & slot is blocked?', hi: 'यहाँ पहुँच गए और स्लॉट घिरा है?' },
    reportTitle: { en: 'Report blocked slot', hi: 'स्लॉट की समस्या बताएं' },
    petrolParked: { en: 'Petrol Car Parked', hi: 'पेट्रोल कार खड़ी है' },
    chargerBroken: { en: 'Charger Broken', hi: 'चार्जर खराब है' },
    skipWaitPrefix: { en: 'Skip the wait!', hi: 'इंतज़ार न करें!' },
    isAwaySuffix: { en: 'away with', hi: 'दूर है जहाँ' },
    freeSlotsWord: { en: 'Free Slots.', hi: 'स्लॉट खाली हैं।' },
    switchToPrefix: { en: 'Switch to', hi: 'जाएं:' },
    reviewsTitle: { en: 'Verified Jaipur Driver Reviews', hi: 'सत्यापित जयपुर ड्राइवर समीक्षाएं' },
    writeReview: { en: 'Write a Review', hi: 'समीक्षा लिखें' },
    reviewPlaceholder: {
      en: 'Share your charging experience at this hub...',
      hi: 'इस स्टेशन पर अपना अनुभव साझा करें...',
    },
    cancel: { en: 'Cancel', hi: 'रद्द करें' },
    submitReviewBtn: { en: 'Submit Review', hi: 'समीक्षा सेव करें' },
    verifiedFree: { en: 'Verified Free', hi: 'सत्यापित खाली' },
    onlyFreeCheck: { en: 'Only 1 Free • Check on arrival', hi: 'केवल 1 खाली • पहुँचने पर जांचें' },
    noFreeSlotsCheck: { en: 'No Free Slots • Switch Hub', hi: 'कोई स्लॉट खाली नहीं • अन्य हब चुनें' },
    sureWord: { en: 'Sure', hi: 'भरोसेमंद' },
    howWeKnow: { en: 'How do we know?', hi: 'हमें कैसे पता?' },
    amenitiesTitle: { en: 'Station Amenities', hi: 'स्टेशन सुविधाएं' },
    amenityShade: { en: 'Shade / Basement', hi: 'छाया / बेसमेंट' },
    amenityRoof: { en: 'Shade / Roof', hi: 'छाया / छत' },
    amenityOpen: { en: 'Open Bay', hi: 'खुला स्लॉट' },
    amenityCafe: { en: 'Jaipur Café', hi: 'जयपुर कैफ़े' },
    amenityWashroom: { en: 'Clean Washrooms', hi: 'साफ़ वॉशरूम' },
    amenityAc: { en: 'AC Lounge', hi: 'एसी लाउंज' },
    selectedSlotLabel: { en: 'Selected Slot', hi: 'चुना गया स्लॉट' },
    targetBatteryLabel: { en: 'Target Battery', hi: 'बैटरी लक्ष्य' },
    hotWarningPrefix: { en: 'Hot Day (46°C): Takes ~', hi: 'तेज़ गर्मी (46°C): ~' },
    hotWarningMid: { en: 'mins (instead of', hi: 'मिनट लगेंगे (सामान्य' },
    hotWarningSuffix: { en: 'mins) to keep your battery safe.', hi: 'मिनट के बजाय) बैटरी सुरक्षा के लिए।' },
    cta: { en: 'Hold Slot & Go to Pay →', hi: 'स्लॉट रोकें और भुगतान पर जाएं →' },
    noSlotsHoldNudge: {
      en: 'All slots busy here right now — please switch to the suggested hub on the left.',
      hi: 'यहाँ सभी स्लॉट व्यस्त हैं — कृपया बाईं ओर सुझाया गया हब चुनें।',
    },
  },

  // Screen 3: Pay & Start (Scan & Pay via UPI QR — Zero Manual Code Typing)
  s3: {
    backDetails: { en: 'Back to Station Details', hi: 'स्टेशन विवरण पर वापस' },
    readyTitle: { en: 'Fast Charger Ready', hi: 'फास्ट चार्जर तैयार है' },
    fitsYour: { en: 'Fits your', hi: 'आपकी कार के लिए सही:' },
    noWallet: { en: '₹0 Wallet Needed', hi: '₹0 वॉलेट झंझट' },
    toTarget: { en: 'to', hi: 'लक्ष्य' },
    upiHelp: {
      en: 'Pay only for the exact power you use.',
      hi: 'जितनी बिजली इस्तेमाल करें, सिर्फ उतने का भुगतान करें।',
    },
    qrHeading: { en: 'Scan & Pay via UPI', hi: 'UPI से स्कैन करके पेमेंट करें' },
    upiIdLabel: { en: 'UPI ID', hi: 'UPI आईडी' },
    copyUpiBtn: { en: 'Copy UPI ID', hi: 'UPI आईडी कॉपी करें' },
    copiedLabel: { en: 'Copied!', hi: 'कॉपी हो गया!' },
    qrReassurance: {
      en: 'Scan with any UPI app or tap Start Charging below — you only pay for the exact units charged.',
      hi: 'किसी भी UPI ऐप से स्कैन करें या नीचे चार्जिंग शुरू करें पर टैप करें — आप केवल चार्ज हुई सटीक यूनिट्स का ही भुगतान करेंगे।',
    },
    estPrefix: { en: 'Est.', hi: 'अनुमानित' },
    qrLofiLabel: { en: '[ UPI QR CODE ]', hi: '[ UPI QR कोड ]' },
    qrLofiSub: { en: 'Scan & Pay Wireframe', hi: 'स्कैन व भुगतान वायरफ्रेम' },
    fleetBox: {
      en: 'Company Fleet Account #JP-402 — ₹0 from your pocket',
      hi: 'कंपनी फ़्लीट खाता #JP-402 — आपकी जेब से ₹0',
    },
    monthlyPass: {
      en: 'Add Monthly Pass (₹499/mo) — Useful only if you charge 4+ times a month.',
      hi: 'मासिक पास जोड़ें (₹499/माह) — केवल तब उपयोगी जब आप महीने में 4+ बार चार्ज करें।',
    },
    monthlyPassNote: {
      en: 'Applies 15% energy discount honestly to your bill.',
      hi: 'आपके बिजली बिल पर 15% सीधी छूट लागू होती है।',
    },
    cta: { en: 'Start Charging Now', hi: 'अभी चार्जिंग शुरू करें' },
    starting: { en: 'Starting Charger...', hi: 'चार्जर शुरू हो रहा है...' },
  },

  // Screen 4: Live Status -> Tax Invoice
  s4: {
    emptyTitle: { en: 'No Active Charge', hi: 'कोई चार्जिंग चालू नहीं है' },
    emptyDesc: {
      en: 'Choose any Jaipur station to start charging and view your live battery progress.',
      hi: 'लाइव चार्जिंग देखने के लिए कोई भी जयपुर स्टेशन चुनें।',
    },
    goStations: { en: '1. Stations →', hi: '1. स्टेशन →' },
    chargingLive: { en: 'Charging Live', hi: 'लाइव चार्जिंग' },
    targetWord: { en: 'Target', hi: 'लक्ष्य' },
    completedWord: { en: 'Target Reached!', hi: 'लक्ष्य पूरा!' },
    fastForward: { en: '+20% Fast Forward', hi: '+20% तेज़ आगे बढ़ाएं' },
    costSoFar: { en: 'Cost So Far (₹)', hi: 'अब तक का बिल (₹)' },
    timeLeft: { en: 'Time Left (mins)', hi: 'बचा समय (मिनट)' },
    powerAdded: { en: 'Power Added (units)', hi: 'मिली बिजली (यूनिट)' },
    hotCalmNote: {
      en: 'Hot Day Mode (46°C): Steady battery-safe cooling speed active.',
      hi: 'तेज़ गर्मी मोड (46°C): बैटरी सुरक्षा के लिए नियंत्रित गति चालू है।',
    },
    stopPayBtn: { en: 'Stop & Pay', hi: 'रोकें व भुगतान करें' },
    confirmTitlePrefix: { en: 'Stop at', hi: 'क्या' },
    confirmTitleMid: { en: '& pay', hi: '% पर रोककर' },
    confirmTitleSuffix: { en: '?', hi: 'का भुगतान करें?' },
    confirmYes: { en: 'Yes, Stop & Pay', hi: 'हाँ, रोकें व बिल भरें' },
    confirmNo: { en: 'Keep Charging', hi: 'चार्जिंग जारी रखें' },

    // State B: Detailed Tax Invoice
    paidHeadline: { en: 'Payment Successful • Ready to Drive!', hi: 'भुगतान सफल • ड्राइव के लिए तैयार!' },
    paidSubUpi: {
      en: '₹0 Held in Wallet • Exact Amount Settled via',
      hi: '₹0 वॉलेट लॉक-इन • सही राशि का सीधा भुगतान:',
    },
    paidSubFleet: {
      en: 'Billed Directly to Fleet #JP-402',
      hi: 'सीधे फ़्लीट #JP-402 को बिल किया गया',
    },
    receiptNo: { en: 'Receipt No', hi: 'रसीद संख्या' },
    upiRef: { en: 'UPI Ref ID', hi: 'UPI रेफ़रेंस ID' },
    paymentMode: { en: 'Payment Mode', hi: 'भुगतान माध्यम' },
    dateTime: { en: 'Date & Time', hi: 'तारीख और समय' },
    stationSlot: { en: 'Station & Slot', hi: 'स्टेशन और स्लॉट' },
    vehicle: { en: 'Vehicle', hi: 'वाहन' },
    batteryCharged: { en: 'Battery Charged', hi: 'बैटरी चार्ज' },
    energyDelivered: { en: 'Energy Delivered', hi: 'दी गई बिजली' },
    passDiscountRow: { en: 'Optional Pass Discount (15%)', hi: 'वैकल्पिक पास छूट (15%)' },
    platformFee: { en: 'Slot Hold & Platform Fee', hi: 'स्लॉट व प्लेटफ़ॉर्म शुल्क' },
    freeZero: { en: '₹0.00 (Free)', hi: '₹0.00 (मुफ्त)' },
    gstRow: { en: 'GST (5%)', hi: 'GST (5%)' },
    totalPaid: { en: 'Total Paid', hi: 'कुल भुगतान' },
    printBtn: { en: 'Download / Print Invoice', hi: 'इनवॉइस प्रिंट / डाउनलोड करें' },
    whatsappBtn: { en: 'Share on WhatsApp', hi: 'WhatsApp पर भेजें' },

    savingsTitle: { en: 'Jaipur Trip Savings', hi: 'जयपुर यात्रा की बचत' },
    rangeAdded: { en: 'Range Added', hi: 'मिली रेंज' },
    petrolSaved: { en: 'Saved vs. Petrol', hi: 'पेट्रोल से बचत' },
    co2Saved: { en: 'CO₂ Saved', hi: 'CO₂ बचत' },
    rewards: { en: 'Pink City Rewards', hi: 'पिंक सिटी रिवॉर्ड' },

    ratingTitle: { en: 'Quick Station Rating', hi: 'स्टेशन रेटिंग दें' },
    qSlot: { en: 'Slot free & working?', hi: 'स्लॉट खाली व चालू था?' },
    qWashrooms: { en: 'Washrooms clean?', hi: 'वॉशरूम साफ़ थे?' },
    qCafe: { en: 'Good café / shade?', hi: 'कैफ़े व छाया अच्छी थी?' },
    yes: { en: 'Yes', hi: 'हाँ' },
    no: { en: 'No', hi: 'नहीं' },
    commentHint: { en: 'Optional 1-line note...', hi: 'वैकल्पिक 1-लाइन टिप्पणी...' },
    submitRating: { en: 'Submit Rating', hi: 'रेटिंग भेजें' },
    ratingSaved: { en: 'Saved live to this station’s Jaipur reviews!', hi: 'स्टेशन समीक्षाओं में लाइव सेव हो गया!' },
    backStationsBtn: { en: 'Back to Jaipur Stations →', hi: 'जयपुर स्टेशनों पर वापस जाएं →' },
  },

  // Toast messages
  toasts: {
    signedIn: { en: 'Signed in cleanly.', hi: 'सफलतापूर्वक लॉगिन हो गया।' },
    loggedOut: { en: 'Signed out safely.', hi: 'सुरक्षित लॉगआउट हो गया।' },
    slotBlocked: { en: 'Slot updated cleanly.', hi: 'स्लॉट स्थिति अपडेट हो गई।' },
    switchedHub: { en: 'Switched station cleanly.', hi: 'स्टेशन बदल दिया गया।' },
    reviewAdded: { en: 'Review added live!', hi: 'समीक्षा लाइव जुड़ गई!' },
    videoUploaded: { en: 'Hero media updated!', hi: 'हीरो मीडिया अपडेट हो गया!' },
    photoUploaded: { en: 'Station photo updated!', hi: 'स्टेशन फोटो अपडेट हो गई!' },
    chargingDone: { en: 'Payment complete • Receipt ready!', hi: 'भुगतान पूरा • रसीद तैयार!' },
    whatsappCopied: { en: 'Receipt summary copied for WhatsApp!', hi: 'WhatsApp के लिए रसीद कॉपी हो गई!' },
    upiCopied: {
      en: 'UPI ID copied: evpluginjaipur@upi',
      hi: 'UPI आईडी कॉपी हो गई: evpluginjaipur@upi',
    },
    roleReady: { en: 'View set up for you!', hi: 'आपका व्यू तैयार है!' },
    demoReset: { en: 'Demo reset to fresh Jaipur state.', hi: 'डेमो नई स्थिति में रीसेट हो गया।' },
  },
} as const;

export function txt(obj: { en: string; hi: string }, lang: Language): string {
  return obj[lang];
}
