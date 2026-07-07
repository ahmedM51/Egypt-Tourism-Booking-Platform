import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    // Nav & Tabs
    'nav.dashboard': 'الرئيسية',
    'nav.trips': 'الرحلات الجماعية',
    'nav.private-charter': 'رحلات الشارتر الخاصة',
    'nav.map-table': 'خريطة المعالم والألعاب',
    'nav.my-bookings': 'حجوزاتي والمدفوعات',
    'nav.reviews': 'آراء المسافرين والتقييم الذكي',
    'nav.ai-chat': 'مساعد الجوار الذكي',
    'nav.admin': 'إدارة النظام والتقارير',
    'nav.welcome': 'مرحباً بك،',
    'nav.login': 'تسجيل الدخول / حساب جديد',
    'nav.logout': 'تسجيل الخروج',

    // Hero & Search
    'hero.badge': 'بوابتك الذكية للترحال في أرض الكنانة 🇪🇬',
    'hero.title_1': 'اكتشف سحر مصر برحلات',
    'hero.title_2': 'مخصصة وذكية',
    'hero.desc': 'انطلق في رحلات جماعية ساحرة إلى الأقصر وأسوان وسيوة، أو قم بتصميم وتأجير سيارتك الفاخرة الخاصة بالكامل للمجموعة مع تتبع مباشر وتسعير مرن فوري.',
    'hero.cta_group': 'اكتشف الرحلات الجماعية',
    'hero.cta_private': 'خطط لرحلة خاصة الآن',
    'search.placeholder': 'ابحث عن وجهتك المفضلة (سيوة، الأقصر، أسوان، دهب)...',

    // Features Section
    'features.title': 'لماذا يفضل المسافرون منصة "الجوار للرحلات"؟',
    'features.sub': 'نجمع بين أصالة الضيافة المصرية وأحدث تقنيات الذكاء الاصطناعي لرحلة آمنة لا تُنسى',
    'feat.1.title': 'تخطيط فوري مرن',
    'feat.1.desc': 'احسب سعر رحلتك الشارتر الخاصة بدقة مبهرة بناءً على المسافة ونوع السيارة وسعة الأفراد.',
    'feat.2.title': 'مساعد ذكي للسياسات والرحلات',
    'feat.2.desc': 'اطرح أي سؤال عن سياسات الإلغاء والدفع أو اسأل عن الوجهات ليرشدك مساعدنا بالذكاء الاصطناعي فوراً.',
    'feat.3.title': 'إيداع آمن بـ فودافون كاش',
    'feat.3.desc': 'ادفع عربون جدية الحجز (25%) بأمان، ارفع الإيصال عبر حسابك، وتابع تأكيد الحجز فوراً.',

    // General Words
    'gen.seats': 'مقاعد',
    'gen.available': 'شاغر',
    'gen.booked': 'محجوز',
    'gen.price': 'السعر',
    'gen.price_seat': 'سعر المقعد',
    'gen.duration': 'المدة',
    'gen.start_loc': 'نقطة الانطلاق',
    'gen.destination': 'الوجهة',
    'gen.booking_status': 'حالة الحجز',
    'gen.total_price': 'الإجمالي',
    'gen.pending': 'بانتظار التحقق',
    'gen.confirmed': 'مؤكد',
    'gen.cancelled': 'ملغي',
    'gen.edit': 'تعديل',
    'gen.delete': 'حذف',
    'gen.save': 'حفظ التعديلات',
    'gen.cancel': 'إلغاء',
    'gen.actions': 'العمليات والإجراءات',
    'gen.all': 'الكل',
    'gen.add_new': 'إضافة جديد',

    // Authentication Dialog
    'auth.title_login': 'تسجيل الدخول إلى حسابك',
    'auth.title_register': 'إنشاء حساب جديد بالمنصة',
    'auth.desc_login': 'ادخل البريد الإلكتروني وكلمة المرور لتتمكن من حجز تذاكر والحديث مع مساعد الجوار الذكي.',
    'auth.desc_register': 'سجل حسابك لتتمكن من حجز تذاكر والحديث مع مساعد الجوار الذكي والتمتع بالرحلات.',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.name': 'الاسم الكامل بالكامل',
    'auth.phone': 'رقم الهاتف المحمول (مع رمز الدولة)',
    'auth.btn_login': 'دخول آمن للمنصة',
    'auth.btn_register': 'تسجيل الحساب والبدء',
    'auth.switch_to_register': 'لا تملك حساباً؟ أنشئ حساباً جديداً الآن',
    'auth.switch_to_login': 'لديك حساب بالفعل؟ سجل دخولك الآن',
    'auth.admin_quick': 'تسجيل دخول سريع كمدير (Admin)',
    'auth.customer_quick': 'تسجيل دخول سريع كمسافر (Customer)',

    // Toast & Info
    'toast.welcome_back': 'مرحباً بك مجدداً يا ',
    'toast.register_success': 'تم إنشاء حسابك بنجاح! تم تسجيل دخولك تلقائياً 🎉',
    'toast.logout_success': 'تم تسجيل الخروج بنجاح. نتمنى رؤيتك قريباً 👋'
  },
  en: {
    // Nav & Tabs
    'nav.dashboard': 'Home Dashboard',
    'nav.trips': 'Group Tours',
    'nav.private-charter': 'Private Charter & Cars',
    'nav.map-table': 'Destinations Map',
    'nav.my-bookings': 'My Bookings & Payments',
    'nav.reviews': 'Traveler Reviews & AI Sentiment',
    'nav.ai-chat': 'El Jewar AI Guide',
    'nav.admin': 'Admin Dashboard',
    'nav.welcome': 'Welcome,',
    'nav.login': 'Login / Signup',
    'nav.logout': 'Logout',

    // Hero & Search
    'hero.badge': 'Your Intelligent Portal to Explore Ancient Egypt 🇪🇬',
    'hero.title_1': 'Discover Egypt with',
    'hero.title_2': 'Tailored AI Trips',
    'hero.desc': 'Embark on magical group tours to Luxor, Aswan, and Siwa, or design and charter your own private luxury vehicle with live tracking and flexible instant pricing.',
    'hero.cta_group': 'Explore Group Tours',
    'hero.cta_private': 'Plan Private Trip Now',
    'search.placeholder': 'Search your favorite destination (Siwa, Luxor, Aswan, Dahab)...',

    // Features Section
    'features.title': 'Why Choose El Jewar tours?',
    'features.sub': 'We combine authentic Egyptian hospitality with cutting-edge AI for a safe, unforgettable journey',
    'feat.1.title': 'Flexible Instant Planning',
    'feat.1.desc': 'Instantly calculate your private charter vehicle price based on precise route distance and capacity.',
    'feat.2.title': 'Smart Policy & Trip Assistant',
    'feat.2.desc': 'Ask any question about refund policies or Egyptian attractions and get an instant AI-powered response.',
    'feat.3.title': 'Secure Mobile Cash Deposits',
    'feat.3.desc': 'Pay a 25% serious booking deposit securely, upload your receipt, and monitor real-time verification.',

    // General Words
    'gen.seats': 'Seats',
    'gen.available': 'Available',
    'gen.booked': 'Booked',
    'gen.price': 'Price',
    'gen.price_seat': 'Price per Seat',
    'gen.duration': 'Duration',
    'gen.start_loc': 'Start Location',
    'gen.destination': 'Destination',
    'gen.booking_status': 'Status',
    'gen.total_price': 'Total Price',
    'gen.pending': 'Verification Pending',
    'gen.confirmed': 'Confirmed',
    'gen.cancelled': 'Cancelled',
    'gen.edit': 'Edit',
    'gen.delete': 'Delete',
    'gen.save': 'Save Changes',
    'gen.cancel': 'Cancel',
    'gen.actions': 'Actions',
    'gen.all': 'All',
    'gen.add_new': 'Add New',

    // Authentication Dialog
    'auth.title_login': 'Log In to Your Account',
    'auth.title_register': 'Create a New Account',
    'auth.desc_login': 'Enter your email and password to book tickets and chat with our El Jewar AI Assistant.',
    'auth.desc_register': 'Register your account to start booking tours and chat with our El Jewar AI Assistant.',
    'auth.email': 'Email Address',
    'auth.password': 'Password',
    'auth.name': 'Full Name',
    'auth.phone': 'Mobile Phone Number',
    'auth.btn_login': 'Securely Log In',
    'auth.btn_register': 'Register Account & Start',
    'auth.switch_to_register': "Don't have an account? Sign up now",
    'auth.switch_to_login': 'Already have an account? Log in now',
    'auth.admin_quick': 'Quick Log In as Admin',
    'auth.customer_quick': 'Quick Log In as Customer',

    // Toast & Info
    'toast.welcome_back': 'Welcome back, ',
    'toast.register_success': 'Account created successfully! Logged in automatic 🎉',
    'toast.logout_success': 'Logged out successfully. See you soon 👋'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('eljewar_language');
    return (saved as Language) || 'ar';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('eljewar_language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['ar'][key] || key;
  };

  const isRtl = language === 'ar';

  useEffect(() => {
    // Set HTML dir attribute
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isRtl]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
