import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useCurrency } from './context/CurrencyContext';
import { useLanguage } from './context/LanguageContext';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Users, 
  Car, 
  CheckCircle, 
  Clock, 
  FileText, 
  X, 
  Star, 
  ArrowRight, 
  LogOut, 
  Shield, 
  DollarSign, 
  TrendingUp, 
  MessageSquare, 
  Map, 
  Sparkles,
  Info,
  ChevronLeft,
  Award,
  BookOpen,
  LayoutDashboard,
  Menu,
  Bell
} from 'lucide-react';

import { Trip, Booking, Review, ChatMessage, User, AppNotification } from './types/tourism';
import { EGYPT_CITIES } from './data/egyptDestinations';

// Import our modular pages/components
import MapTableDesk from './components/MapTableDesk';
import TripList from './components/TripList';
import PrivateCharter from './components/PrivateCharter';
import MyBookings from './components/MyBookings';
import ReviewsSection from './components/ReviewsSection';
import AiAssistant from './components/AiAssistant';
import AdminPanel from './components/AdminPanel';
import DashboardFAQs from './components/DashboardFAQs';

export default function App() {
  const { selectedCurrency, setSelectedCurrency, formatPrice } = useCurrency();
  const { language, setLanguage, t, isRtl } = useLanguage();
  const isAr = language === 'ar';

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);

  // Navigation State (wكل صفحة لوحدها)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trips' | 'private-charter' | 'map-table' | 'my-bookings' | 'reviews' | 'ai-chat' | 'admin'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab]);

  // Authentication & Session States
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: 'u-customer1',
    name: 'سارة محمد',
    email: 'customer@egypt.com',
    role: 'customer',
    phone: '+201198765432'
  });
  const [authEmail, setAuthEmail] = useState('customer@egypt.com');
  const [authPassword, setAuthPassword] = useState('customer123');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Core Data States
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Deep Link States
  const [selectedMapDestinationId, setSelectedMapDestinationId] = useState<string | undefined>(undefined);

  // Toast Alerts State
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // AI Chat Messages state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      role: 'model',
      text: 'يا هلا بيك في مصر! 🇪🇬 أنا مساعدك السياحي الذكي من "نايل باث". أقدر أساعدك في التخطيط لرحلتك، أو أجاوبك عن المعالم الأثرية والواحات والبحار الساحرة في بلدنا الجميل. تحب تسألني عن إيه النهاردة؟',
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const url = currentUser.role === 'admin' ? '/api/notifications' : `/api/notifications?userId=${currentUser.id}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        
        // If we already have some notifications loaded, check for new ones that are unread
        setNotifications(prev => {
          if (prev.length > 0) {
            const prevIds = new Set(prev.map(n => n.id));
            const brandNewUnread = data.filter((n: AppNotification) => !n.read && !prevIds.has(n.id));
            if (brandNewUnread.length > 0) {
              brandNewUnread.forEach((n: AppNotification) => {
                showToast(`${n.title}: ${n.message}`, 'info');
              });
            }
          }
          return data;
        });
      }
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'POST',
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      }
    } catch (e) {
      console.error('Error marking notification as read:', e);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        showToast('تم تحديد جميع التنبيهات كمقروءة', 'success');
      }
    } catch (e) {
      console.error('Error marking all notifications as read:', e);
    }
  };

  // Fetch initial collections and set up polling for real-time updates
  useEffect(() => {
    fetchTrips();
    fetchBookings();
    fetchReviews();
    fetchNotifications();
    if (currentUser?.role === 'admin') {
      fetchUsers();
    }

    const interval = setInterval(() => {
      fetchBookings();
      fetchNotifications();
      if (currentUser?.role === 'admin') {
        fetchUsers();
      }
    }, 4000); // Poll every 4 seconds

    return () => clearInterval(interval);
  }, [currentUser]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const fetchTrips = async () => {
    try {
      const res = await fetch('/api/trips');
      if (res.ok) {
        const data = await res.json();
        setTrips(data);
      }
    } catch (e) {
      console.error('Error fetching trips:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    if (!currentUser) return;
    try {
      const url = currentUser.role === 'admin' ? '/api/bookings' : `/api/bookings?userId=${currentUser.id}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (e) {
      console.error('Error fetching bookings:', e);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (e) {
      console.error('Error fetching reviews:', e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  };

  // Auth Handling
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        showToast(`مرحباً بك مجدداً، ${data.user.name}!`, 'success');
      } else {
        setAuthError(data.message || 'خطأ في بيانات الدخول');
      }
    } catch (err) {
      setAuthError('خطأ بالاتصال بالسيرفر');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authName || !authEmail || !authPassword) {
      setAuthError('يرجى تعبئة جميع الحقول المطلوبة');
      return;
    }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          phone: authPhone,
          role: 'customer'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        showToast('تم إنشاء حسابك الجديد بنجاح! أهلاً بك في نايل باث.', 'success');
      } else {
        setAuthError(data.message || 'فشل تسجيل حساب جديد');
      }
    } catch (err) {
      setAuthError('خطأ بالاتصال بالخادم');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    showToast('تم تسجيل الخروج بنجاح. رافقتك السلامة!', 'info');
  };

  const quickSwitchRole = (role: 'admin' | 'customer') => {
    if (role === 'admin') {
      setCurrentUser({
        id: 'u-admin',
        name: 'أحمد مدير المنصة',
        email: 'admin@egypt.com',
        role: 'admin',
        phone: '+201012345678'
      });
      showToast('تم الانتقال لوضع الإدارة ومراجعة المدفوعات', 'success');
    } else {
      setCurrentUser({
        id: 'u-customer1',
        name: 'سارة محمد',
        email: 'customer@egypt.com',
        role: 'customer',
        phone: '+201198765432'
      });
      showToast('تم الانتقال لوضع العميل والمسافر التجريبي', 'success');
    }
  };

  // Submit standard Booking to DB
  const handleBookTripSubmit = async (trip: Trip, seats: number, travelDate: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          userPhone: currentUser.phone || '+201198765432',
          tripId: trip.id,
          tripTitle: trip.title,
          tripType: 'public',
          travelDate,
          seatsBooked: seats,
          totalPrice: trip.pricePerSeat * seats,
          paymentMethod: 'vodafone_cash'
        })
      });

      if (res.ok) {
        showToast('تم تسجيل الحجز بنجاح! يرجى تحويل فودافون كاش وتأكيد إيصالك.', 'success');
        fetchBookings();
        setActiveTab('my-bookings');
      } else {
        const errData = await res.json();
        showToast(errData.message || 'فشل الحجز', 'error');
      }
    } catch (err) {
      showToast('خطأ بالاتصال أثناء التسجيل', 'error');
    }
  };

  // Submit Private Custom Booking
  const handleBookPrivateSubmit = async (payload: any) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast('تم حجز سيارتك الخاصة بنجاح! راجع التفاصيل بجدول حجوزاتك.', 'success');
        fetchBookings();
        setActiveTab('my-bookings');
      } else {
        showToast('فشل تسجيل طلب الرحلة الخاصة', 'error');
      }
    } catch (err) {
      showToast('خطأ في إرسال البيانات', 'error');
    }
  };

  // Upload Vodafone Cash receipt
  const handleUploadReceiptSubmit = async (bookingId: string, receiptUrl: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiptUrl })
      });

      if (res.ok) {
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin approves/cancels booking
  const handleVerifyBookingSubmit = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        showToast(status === 'confirmed' ? 'تم تأكيد حجز العميل وتحصيل المبلغ' : 'تم إلغاء طلب حجز العميل', 'success');
        fetchBookings();
        fetchTrips();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add new standard trip from admin panel
  const handleCreateTripSubmit = async (tripPayload: any) => {
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tripPayload)
      });

      if (res.ok) {
        showToast('تم إدراج رحلتك العامة الجديدة بنجاح بالدليل!', 'success');
        fetchTrips();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete trip
  const handleDeleteTripSubmit = async (tripId: string) => {
    try {
      const res = await fetch(`/api/trips/${tripId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        showToast('تم حذف البرامج بنجاح', 'success');
        fetchTrips();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update existing trip
  const handleUpdateTripSubmit = async (tripId: string, updatedPayload: any) => {
    try {
      const res = await fetch(`/api/trips/${tripId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload)
      });
      if (res.ok) {
        showToast('تم تعديل بيانات الرحلة بنجاح!', 'success');
        fetchTrips();
      } else {
        showToast('فشل تعديل بيانات الرحلة', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Create User from admin panel
  const handleCreateUserSubmit = async (userPayload: any) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userPayload)
      });
      if (res.ok) {
        showToast('تم إنشاء المستخدم الجديد بنجاح!', 'success');
        fetchUsers();
      } else {
        const data = await res.json();
        showToast(data.message || 'فشل إنشاء المستخدم', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update existing user
  const handleUpdateUserSubmit = async (userId: string, updatedPayload: any) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload)
      });
      if (res.ok) {
        showToast('تم تحديث بيانات المستخدم بنجاح!', 'success');
        fetchUsers();
      } else {
        showToast('فشل تحديث بيانات المستخدم', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete User
  const handleDeleteUserSubmit = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showToast('تم حذف المستخدم بنجاح!', 'success');
        fetchUsers();
      } else {
        showToast('لا يمكن حذف حساب المسؤول الحالي', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update existing booking
  const handleUpdateBookingSubmit = async (bookingId: string, updatedPayload: any) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload)
      });
      if (res.ok) {
        showToast('تم تعديل بيانات الحجز بنجاح!', 'success');
        fetchBookings();
        fetchTrips();
      } else {
        showToast('فشل تعديل بيانات الحجز', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete Booking
  const handleDeleteBookingSubmit = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showToast('تم حذف الحجز من النظام بنجاح!', 'success');
        fetchBookings();
        fetchTrips();
      } else {
        showToast('فشل حذف الحجز', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update existing review
  const handleUpdateReviewSubmit = async (reviewId: string, updatedPayload: any) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload)
      });
      if (res.ok) {
        showToast('تم تعديل المراجعة بنجاح!', 'success');
        fetchReviews();
      } else {
        showToast('فشل تعديل المراجعة', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete Review
  const handleDeleteReviewSubmit = async (reviewId: string) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showToast('تم حذف المراجعة بنجاح!', 'success');
        fetchReviews();
      } else {
        showToast('فشل حذف المراجعة', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit smart review and analyze via server-side Gemini
  const handleAddReviewSubmit = async (comment: string, rating: number) => {
    if (!currentUser) return;
    try {
      // Analyze sentiment & tags via server-side Gemini 3.5 Flash first
      const analysisRes = await fetch('/api/reviews/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment })
      });

      let sentiment = 'neutral';
      let tags = ['General Review'];

      if (analysisRes.ok) {
        const analysisData = await analysisRes.json();
        sentiment = analysisData.sentiment || 'neutral';
        tags = analysisData.tags || ['Traveler Review'];
      }

      // Save to db
      const submitRes = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          tripId: 'general',
          tripTitle: 'NilePath Platform Experience',
          rating,
          comment,
          sentiment,
          tags
        })
      });

      if (submitRes.ok) {
        showToast('تم نشر وتحليل مراجعتك بالذكاء الاصطناعي بنجاح!', 'success');
        fetchReviews();
      } else {
        showToast('فشل حفظ المراجعة بالخادم', 'error');
      }
    } catch (e) {
      showToast('خطأ اتصال بالشبكة لتصنيف التعليق', 'error');
    }
  };

  // Chat with Hamza
  const handleSendChatMessageSubmit = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const updatedHistory = [...chatMessages, userMsg];
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedHistory })
      });

      if (res.ok) {
        const data = await res.json();
        const modelMsg: ChatMessage = {
          id: `chat-reply-${Date.now()}`,
          role: 'model',
          text: data.text,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, modelMsg]);
      } else {
        throw new Error();
      }
    } catch (err) {
      const modelMsg: ChatMessage = {
        id: `chat-reply-err-${Date.now()}`,
        role: 'model',
        text: 'أهلاً بك! المساعد الذكي يواجه صعوبة بالاتصال بالسيرفر حالياً. هل تود أن تسألني عن رحلة واحة سيوة (2900 ج.م) أم الأقصر وأسوان (4200 ج.م)؟',
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, modelMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Plan a private custom trip to a clicked city from the table map
  const handlePlanPrivateFromMap = (destinationId: string) => {
    setSelectedMapDestinationId(destinationId);
    setActiveTab('private-charter');
    showToast(`تم ضبط الوجهة على ${EGYPT_CITIES.find(c => c.id === destinationId)?.nameAr || destinationId}`, 'info');
  };

  // Dynamic SEO metadata definitions for search engine indexing
  const seoConfig = {
    dashboard: {
      title: "نايل باث | بوابة السفر والسياحة الفاخرة في مصر",
      description: "منصة نايل باث - استكشف المعالم السياحية والأثرية وخطط لرحلتك الفاخرة القادمة في مصر مع برامج جماعية وتأجير سيارات خاصة.",
      canonical: "https://nilepath.com/"
    },
    trips: {
      title: "الرحلات الجماعية الفاخرة | نايل باث مصر",
      description: "احجز مقعدك في أرقى الرحلات الجماعية السياحية في مصر. استكشف واحة سيوة، الأقصر وأسوان، دهب وشرم الشيخ ببرامج شاملة ومميزة.",
      canonical: "https://nilepath.com/trips"
    },
    'private-charter': {
      title: "تأجير السيارات والرحلات الخاصة | نايل باث",
      description: "صمم رحلتك الخاصة بالكامل مع سائق محترف وأحدث السيارات الفاخرة. اختر وجهتك، عدد المقاعد، ووقت الانطلاق بكل مرونة وسهولة.",
      canonical: "https://nilepath.com/private-charter"
    },
    'map-table': {
      title: "الخريطة التفاعلية وجدول المسافات بمصر | نايل باث",
      description: "خطط لخط سيرك بدقة باستخدام خريطة مصر التفاعلية وجدول حساب المسافات الفوري بين المدن والمحافظات المصرية الكبرى.",
      canonical: "https://nilepath.com/map-table"
    },
    'my-bookings': {
      title: "رحلاتي وحجوزاتي | نايل باث",
      description: "تابع حالة حجوزاتك، قم بالدفع الإلكتروني الآمن، وحمل تذاكر الـ PDF الرسمية لرحلاتك مع منصة نايل باث للسياحة.",
      canonical: "https://nilepath.com/my-bookings"
    },
    reviews: {
      title: "آراء وتقييمات المسافرين | نايل باث",
      description: "اقرأ مراجعات وتجارب حقيقية من عملائنا حول الرحلات الفاخرة والخدمات السياحية المتميزة التي تقدمها نايل باث بمصر.",
      canonical: "https://nilepath.com/reviews"
    },
    'ai-chat': {
      title: "مساعد نيل باث الذكي AI | نايل باث للرحلات",
      description: "تحدث مع المساعد السياحي الذكي المدعوم بالذكاء الاصطناعي للإجابة على جميع استفساراتك حول المعالم والرحلات في مصر.",
      canonical: "https://nilepath.com/ai-chat"
    },
    admin: {
      title: "لوحة التحكم والمسؤول | نايل باث",
      description: "لوحة إدارة الحجوزات، إضافة وتعديل الرحلات، مراجعة الإيرادات، وتحديث حالات المسافرين بمنصة نايل باث.",
      canonical: "https://nilepath.com/admin"
    }
  };

  const currentSeo = seoConfig[activeTab] || seoConfig.dashboard;

  return (
    <HelmetProvider>
      <div className="min-h-screen flex flex-col bg-transparent text-[#1A1A1A] relative overflow-x-hidden selection:bg-[#C69C6D]/30 font-sans">
        <Helmet>
          <title>{currentSeo.title}</title>
          <meta name="description" content={currentSeo.description} />
          <link rel="canonical" href={currentSeo.canonical} />
          <meta property="og:title" content={currentSeo.title} />
          <meta property="og:description" content={currentSeo.description} />
          <meta property="og:url" content={currentSeo.canonical} />
          <meta property="og:type" content="website" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={currentSeo.title} />
          <meta name="twitter:description" content={currentSeo.description} />
        </Helmet>
      
      {/* Toast Notification block */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 max-w-sm bg-white/90 backdrop-blur-md border border-gray-200/50 shadow-2xl rounded-2xl p-4 flex items-start gap-3 transition-all duration-300 animate-slide-in">
          {toastMessage.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : toastMessage.type === 'error' ? (
            <X className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1 text-right">
              {toastMessage.type === 'success' ? 'عملية ناجحة' : toastMessage.type === 'error' ? 'خطأ بالنظام' : 'تنبيه'}
            </p>
            <p className="text-xs font-semibold leading-relaxed text-[#1A1A1A] text-right" dir="rtl">
              {toastMessage.text}
            </p>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
            &times;
          </button>
        </div>
      )}
 
       {/* Top Professional Header Bar */}
       <header className="sticky top-0 bg-[#FDFDFB]/75 backdrop-blur-md z-40 border-b border-gray-200/40 px-6 sm:px-12 py-5 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-10">
          <div className="flex flex-col cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tighter text-[#C69C6D]">
              NILE<span className="text-[#1A1A1A]">PATH</span>
            </h1>
            <span className="text-[9px] uppercase tracking-widest text-gray-400 font-mono font-bold">Egypt Luxury Travel Portal</span>
          </div>

          {/* Tab Navigation (وكل صفحة لوحدها) */}
          <nav className="hidden xl:flex gap-6 text-[11px] uppercase tracking-widest font-extrabold text-gray-400">
            <motion.button 
              onClick={() => setActiveTab('dashboard')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'dashboard' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.dashboard')}
              {activeTab === 'dashboard' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('trips')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'trips' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.trips')}
              {activeTab === 'trips' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('private-charter')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'private-charter' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.private-charter')}
              {activeTab === 'private-charter' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('map-table')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'map-table' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.map-table')}
              {activeTab === 'map-table' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('my-bookings')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'my-bookings' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.my-bookings')}
              {activeTab === 'my-bookings' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('reviews')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'reviews' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.reviews')}
              {activeTab === 'reviews' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            <motion.button 
              onClick={() => setActiveTab('ai-chat')} 
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className={`relative pb-2 cursor-pointer transition-colors ${activeTab === 'ai-chat' ? 'text-[#1A1A1A] font-black' : 'hover:text-[#1A1A1A]'}`}
            >
              {t('nav.ai-chat')}
              {activeTab === 'ai-chat' && (
                <motion.div 
                  layoutId="activeTabUnderline" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </motion.button>
            {currentUser?.role === 'admin' && (
              <motion.button 
                onClick={() => setActiveTab('admin')} 
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className={`relative pb-2 cursor-pointer transition-colors flex items-center gap-1 ${activeTab === 'admin' ? 'text-red-600 font-black' : 'hover:text-red-600'}`}
              >
                <Shield className="w-3.5 h-3.5" /> {t('nav.admin')}
                {activeTab === 'admin' && (
                  <motion.div 
                    layoutId="activeTabUnderline" 
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </motion.button>
            )}
          </nav>
        </div>

        {/* Quick Swapper Roles & User info */}
        <div className="flex items-center gap-3 sm:gap-6">
          
          {/* Currency Toggler Utility */}
          <div className="flex bg-gray-100/80 rounded-xl p-1 border border-gray-200 text-[10px] font-mono gap-1 font-bold">
            <button 
              onClick={() => setSelectedCurrency('EGP')}
              className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${selectedCurrency === 'EGP' ? 'bg-amber-600 text-white font-extrabold shadow-sm' : 'hover:bg-gray-200/50 text-gray-500'}`}
              title="Egyptian Pound"
            >
              <span>🇪🇬</span>
              <span>EGP</span>
            </button>
            <button 
              onClick={() => setSelectedCurrency('USD')}
              className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${selectedCurrency === 'USD' ? 'bg-amber-600 text-white font-extrabold shadow-sm' : 'hover:bg-gray-200/50 text-gray-500'}`}
              title="US Dollar"
            >
              <span>🇺🇸</span>
              <span>USD</span>
            </button>
            <button 
              onClick={() => setSelectedCurrency('EUR')}
              className={`px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${selectedCurrency === 'EUR' ? 'bg-amber-600 text-white font-extrabold shadow-sm' : 'hover:bg-gray-200/50 text-gray-500'}`}
              title="Euro"
            >
              <span>🇪🇺</span>
              <span>EUR</span>
            </button>
          </div>

          {/* Language Switcher */}
          <div className="flex bg-gray-100/80 rounded-xl p-1 border border-gray-200 text-[10px] font-mono gap-1 font-bold">
            <button 
              onClick={() => setLanguage('ar')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${language === 'ar' ? 'bg-amber-600 text-white font-extrabold shadow-sm' : 'hover:bg-gray-200/50 text-gray-500'}`}
              title="العربية"
            >
              <span>العربية</span>
            </button>
            <button 
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${language === 'en' ? 'bg-amber-600 text-white font-extrabold shadow-sm' : 'hover:bg-gray-200/50 text-gray-500'}`}
              title="English"
            >
              <span>EN</span>
            </button>
          </div>

          {/* Debug Switcher for Test review convenience */}
          <div className="hidden sm:flex bg-gray-100/80 rounded-xl p-1 border border-gray-200 text-[10px] font-mono gap-1 font-bold">
            <button 
              onClick={() => quickSwitchRole('customer')}
              className={`px-3 py-1.5 rounded-lg transition-all ${currentUser?.role === 'customer' ? 'bg-[#1A1A1A] text-white' : 'hover:bg-gray-200/50'}`}
            >
              مسافر تجريبي
            </button>
            <button 
              onClick={() => quickSwitchRole('admin')}
              className={`px-3 py-1.5 rounded-lg transition-all ${currentUser?.role === 'admin' ? 'bg-[#1A1A1A] text-white font-bold' : 'hover:bg-gray-200/50'}`}
            >
              المسؤول (Admin)
            </button>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Notifications Bell Button & Dropdown */}
              <div className="relative">
                <motion.button
                  onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-amber-200"
                  title="التنبيهات"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-extrabold flex items-center justify-center rounded-full animate-bounce">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {showNotificationsMenu && (
                    <>
                      {/* Overlay to close menu */}
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setShowNotificationsMenu(false)} 
                      />
                      
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 28 }}
                        className="absolute left-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 py-3 z-50 origin-top-left"
                        dir="rtl"
                      >
                        {/* Dropdown Header */}
                        <div className="px-4 pb-2.5 border-b border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-black text-gray-900">جرس التنبيهات</span>
                            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                              {notifications.filter(n => !n.read).length} غير مقروء
                            </span>
                          </div>
                          {notifications.length > 0 && (
                            <button
                              onClick={() => {
                                markAllNotificationsRead();
                              }}
                              className="text-xs text-amber-600 hover:text-amber-700 font-bold transition-colors cursor-pointer"
                            >
                              تحديد الكل كمقروء
                            </button>
                          )}
                        </div>

                        {/* Notification List */}
                        <div className="max-h-[320px] overflow-y-auto scrollbar-thin divide-y divide-gray-50">
                          {notifications.length === 0 ? (
                            <div className="py-8 text-center text-gray-400">
                              <Bell className="w-8 h-8 mx-auto opacity-30 mb-2" />
                              <p className="text-xs font-medium">لا توجد تنبيهات حالياً</p>
                            </div>
                          ) : (
                            notifications.map((n) => (
                              <div
                                key={n.id}
                                onClick={async () => {
                                  await markNotificationRead(n.id);
                                  setShowNotificationsMenu(false);
                                  // Redirect to my-bookings page
                                  setActiveTab('my-bookings');
                                }}
                                className={`p-4 hover:bg-amber-50/50 transition-all cursor-pointer text-right flex gap-3 relative ${!n.read ? 'bg-amber-50/20' : ''}`}
                              >
                                {/* Read/Unread Indicator dot */}
                                {!n.read && (
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-amber-500 rounded-full" />
                                )}
                                
                                {/* Status colored icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${n.newStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                                    {n.newStatus === 'confirmed' ? '✓' : '✗'}
                                  </span>
                                </div>

                                <div className="flex-1 min-w-0 pr-1">
                                  <h4 className="text-xs font-black text-gray-900 truncate">
                                    {n.title}
                                  </h4>
                                  <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                                    {n.message}
                                  </p>
                                  <span className="text-[9px] text-gray-400 font-bold font-mono mt-2 block">
                                    {new Date(n.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        {/* Dropdown Footer */}
                        <div className="px-4 pt-2.5 border-t border-gray-100 text-center">
                          <button
                            onClick={() => {
                              setShowNotificationsMenu(false);
                              setActiveTab('my-bookings');
                            }}
                            className="text-xs text-gray-500 hover:text-amber-600 font-bold transition-all w-full cursor-pointer py-1 block"
                          >
                            عرض تفاصيل الحجوزات ➔
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-gray-900">{currentUser.name}</div>
                <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                  {currentUser.role === 'admin' ? '🔴 Administrator' : '🟢 Verified Traveler'}
                </div>
              </div>
              <div className="w-9 h-9 bg-amber-50 rounded-full flex items-center justify-center border border-amber-200 text-xs font-bold text-amber-800">
                {currentUser.name.substring(0, 2)}
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => { setIsRegistering(false); setShowAuthModal(true); }}
              className="bg-[#1A1A1A] text-white hover:bg-amber-600 px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all"
            >
              Sign In
            </button>
          )}

          {/* Hamburger Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2.5 text-gray-600 hover:text-amber-600 hover:bg-gray-100/50 rounded-xl transition-all cursor-pointer"
            title="القائمة"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>
      </header>

      {/* Mobile Drawer Navigation overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-white border-b border-gray-200 shadow-xl overflow-hidden z-30 sticky top-[73px]"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <div className="p-6 flex flex-col gap-4 text-xs font-extrabold uppercase tracking-widest text-gray-500">
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.dashboard')}
              </button>
              <button 
                onClick={() => setActiveTab('trips')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'trips' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.trips')}
              </button>
              <button 
                onClick={() => setActiveTab('private-charter')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'private-charter' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.private-charter')}
              </button>
              <button 
                onClick={() => setActiveTab('map-table')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'map-table' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.map-table')}
              </button>
              <button 
                onClick={() => setActiveTab('my-bookings')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'my-bookings' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.my-bookings')}
              </button>
              <button 
                onClick={() => setActiveTab('reviews')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'reviews' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.reviews')}
              </button>
              <button 
                onClick={() => setActiveTab('ai-chat')} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'ai-chat' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.ai-chat')}
              </button>
              {currentUser?.role === 'admin' && (
                <button 
                  onClick={() => setActiveTab('admin')} 
                  className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl text-red-600 transition-all cursor-pointer ${activeTab === 'admin' ? 'bg-red-50 font-black' : 'hover:bg-red-50/50'}`}
                >
                  {t('nav.admin')}
                </button>
              )}

              {/* Mobile currency converter toggler */}
              <div className="mt-2 pt-4 border-t border-gray-100 flex flex-col gap-2">
                <span className={`text-[9px] uppercase tracking-wider text-gray-400 ${isAr ? 'text-right pr-4' : 'text-left pl-4'}`}>
                  {isAr ? 'تغيير العملة (Currency):' : 'Change Currency:'}
                </span>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
                  <button 
                    onClick={() => { setSelectedCurrency('EGP'); setMobileMenuOpen(false); }}
                    className={`py-2 rounded-xl transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${selectedCurrency === 'EGP' ? 'bg-amber-600 text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    <span>🇪🇬</span> EGP
                  </button>
                  <button 
                    onClick={() => { setSelectedCurrency('USD'); setMobileMenuOpen(false); }}
                    className={`py-2 rounded-xl transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${selectedCurrency === 'USD' ? 'bg-amber-600 text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    <span>🇺🇸</span> USD
                  </button>
                  <button 
                    onClick={() => { setSelectedCurrency('EUR'); setMobileMenuOpen(false); }}
                    className={`py-2 rounded-xl transition-all text-center flex items-center justify-center gap-1 cursor-pointer ${selectedCurrency === 'EUR' ? 'bg-amber-600 text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    <span>🇪🇺</span> EUR
                  </button>
                </div>
              </div>

              {/* Mobile quick role swapper */}
              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-2">
                <span className={`text-[9px] uppercase tracking-wider text-gray-400 ${isAr ? 'text-right pr-4' : 'text-left pl-4'}`}>
                  {isAr ? 'لوحة التجريب السريع للتقييم:' : 'Quick Testing Role Switcher:'}
                </span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <button 
                    onClick={() => { quickSwitchRole('customer'); setMobileMenuOpen(false); }}
                    className={`py-2 rounded-xl transition-all text-center cursor-pointer ${currentUser?.role === 'customer' ? 'bg-amber-600 text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    {isAr ? 'مسافر تجريبي' : 'Demo Traveler'}
                  </button>
                  <button 
                    onClick={() => { quickSwitchRole('admin'); setMobileMenuOpen(false); }}
                    className={`py-2 rounded-xl transition-all text-center cursor-pointer ${currentUser?.role === 'admin' ? 'bg-[#1A1A1A] text-white font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    {isAr ? 'المسؤول (Admin)' : 'Admin Portal'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-12 py-10">
        
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-[#C69C6D] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-mono text-gray-400 uppercase tracking-widest">Loading NilePath resources...</p>
          </div>
        ) : (
          <>
            
            {/* Tab: Dashboard (الرئيسية) */}
            {activeTab === 'dashboard' && (
              <div className="space-y-12 animate-fade-in">
                
                {/* Hero Editorial Block */}
                <div 
                  className="rounded-3xl p-8 md:p-16 shadow-2xl relative overflow-hidden text-white bg-cover bg-center min-h-[500px] flex items-center border border-white/10"
                  style={{ backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.65)), url('https://d.top4top.io/p_3831gsmc21.png')` }}
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

                  <div className={`w-full max-w-3xl space-y-6 ${isAr ? 'text-right' : 'text-left'} relative z-10`} dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/25 border border-amber-400/30 rounded-md text-[10px] uppercase tracking-widest text-amber-200 font-bold backdrop-blur-sm">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      {isAr ? 'منصة السفر والرحلات الداخلية الفاخرة بمصر' : 'PREMIUM DOMESTIC TRAVEL & TOURS IN EGYPT'}
                    </div>
                    
                    <h2 className="text-3xl sm:text-5.5xl font-serif tracking-tight leading-tight text-white font-extrabold drop-shadow-md">
                      {isAr ? (
                        <>
                          استكشف كنوز مصر<br />
                          <span className="italic font-normal text-[#C69C6D]">بمفهوم سياحي</span> فاخر ومبتكر
                        </>
                      ) : (
                        <>
                          Explore Ancient Egypt<br />
                          <span className="italic font-normal text-[#C69C6D]">with Luxury</span> & Smart Design
                        </>
                      )}
                    </h2>
                    
                    <p className="text-gray-100 text-xs sm:text-base leading-relaxed max-w-2xl drop-shadow">
                      {isAr 
                        ? 'من معالم الأقصر وأسوان الفرعونية الخالدة، إلى واحات سيوة وبحيرات الملح النقية، وشواطئ دهب البوهيمية الساحرة. نقدم لك حجزاً ذكياً للرحلات الجماعية والخاصة بالكامل مع أدلة سياحية ومرشدين ذكيين فوريين.' 
                        : 'From the ancient pharaonic monuments of Luxor and Aswan, to the pristine salt pools of Siwa, and bohemian shores of Dahab. We provide smart bookings for guided group packages or private custom vehicle charters.'}
                    </p>

                    <div className="flex flex-wrap gap-4 pt-4">
                      <button 
                        onClick={() => setActiveTab('trips')}
                        className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all cursor-pointer shadow-lg hover:scale-[1.02]"
                      >
                        {isAr ? 'الرحلات الجماعية المنظمة' : 'Explore Group Trips'}
                      </button>
                      <button 
                        onClick={() => setActiveTab('private-charter')}
                        className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all cursor-pointer backdrop-blur-sm hover:scale-[1.02]"
                      >
                        {isAr ? 'صمم رحلتك الخاصة الآن' : 'Design Private Trip Now'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid of Main Features Teasers */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
                  
                  {/* Card 1: Interactive Map & Table */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    whileHover={{ y: -6, borderColor: "rgba(198, 156, 109, 0.4)", boxShadow: "0 15px 30px -10px rgba(0,0,0,0.05)" }}
                    className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 p-6 shadow-lg flex flex-col justify-between space-y-4 transition-colors duration-300"
                  >
                    <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      <div className={`p-3 bg-amber-500/10 text-amber-700 w-12 h-12 rounded-xl flex items-center justify-center ${isAr ? 'mr-0' : 'ml-0'}`}>
                        <Map className="w-6 h-6" />
                      </div>
                      <h4 className="text-base font-bold text-gray-900">
                        {isAr ? 'الخريطة والجدول المترابط' : 'Destinations Map & Distances'}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {isAr 
                          ? 'لوحة تفاعلية تربط جدول المدن والمزارات السياحية بالمسافات الجغرافية وإسقاط الإحداثيات والمسار على خريطة مصر فورياً بضغطة واحدة.' 
                          : 'An interactive dashboard linking Egyptian cities, highlights, and travel distances with a visual, responsive coordinate map.'}
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('map-table')}
                      className={`text-xs font-extrabold text-[#1A1A1A] hover:text-[#C69C6D] flex items-center gap-1.5 cursor-pointer ${isAr ? 'self-end' : 'self-start'}`}
                    >
                      <span>{isAr ? 'استكشف الخريطة' : 'Explore Landmarks Map'}</span> <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                  </motion.div>

                  {/* Card 2: Custom Private planner */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    whileHover={{ y: -6, borderColor: "rgba(198, 156, 109, 0.4)", boxShadow: "0 15px 30px -10px rgba(0,0,0,0.05)" }}
                    className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 p-6 shadow-lg flex flex-col justify-between space-y-4 transition-colors duration-300"
                  >
                    <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      <div className={`p-3 bg-amber-500/10 text-amber-700 w-12 h-12 rounded-xl flex items-center justify-center ${isAr ? 'mr-0' : 'ml-0'}`}>
                        <Car className="w-6 h-6" />
                      </div>
                      <h4 className="text-base font-bold text-gray-900">
                        {isAr ? 'تأجير السيارات الفاخرة' : 'Luxury Private Charters'}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {isAr 
                          ? 'مكتب تخطيط الرحلات الخاصة بالكامل للمجموعات والعائلات. اختر نوع السيارة وسنقوم باحتساب الأتعاب والمسافات والرسوم تلقائياً وبدقة.' 
                          : 'A dedicated private route planner for families and group tours. Choose your vehicle and calculate distance, time, and fees instantly.'}
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('private-charter')}
                      className={`text-xs font-extrabold text-[#1A1A1A] hover:text-[#C69C6D] flex items-center gap-1.5 cursor-pointer ${isAr ? 'self-end' : 'self-start'}`}
                    >
                      <span>{isAr ? 'ابدأ التخطيط الخاص' : 'Start Private Planning'}</span> <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                  </motion.div>

                  {/* Card 3: AI Assistant */}
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    whileHover={{ y: -6, borderColor: "rgba(198, 156, 109, 0.4)", boxShadow: "0 15px 30px -10px rgba(0,0,0,0.05)" }}
                    className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 p-6 shadow-lg flex flex-col justify-between space-y-4 transition-colors duration-300"
                  >
                    <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
                      <div className={`p-3 bg-amber-500/10 text-amber-700 w-12 h-12 rounded-xl flex items-center justify-center ${isAr ? 'mr-0' : 'ml-0'}`}>
                        <MessageSquare className="w-6 h-6 animate-pulse" />
                      </div>
                      <h4 className="text-base font-bold text-gray-900">
                        {isAr ? 'المساعد الرقمي الذكي' : 'NilePath Smart AI Guide'}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {isAr 
                          ? 'تحاور بالعامية المصرية مع ذكائنا السياحي المدعوم بموديلات Gemini. اسأله عن الفنادق، المعابد والآثار ومواعيد الزيارة وسيقودك بذكاء.' 
                          : 'Chat in Arabic or English with our advanced AI Guide powered by Gemini. Ask about sights, tickets, times, or distance calculations instantly.'}
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('ai-chat')}
                      className={`text-xs font-extrabold text-[#1A1A1A] hover:text-[#C69C6D] flex items-center gap-1.5 cursor-pointer ${isAr ? 'self-end' : 'self-start'}`}
                    >
                      <span>{isAr ? 'اسأل المساعد الذكي الآن' : 'Ask AI Assistant Now'}</span> <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                  </motion.div>

                </div>

                {/* Hot Deals & Seed Trips Carousel preview */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center" dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className={isAr ? 'text-right' : 'text-left'}>
                      <h3 className="text-lg font-bold text-gray-900">
                        {isAr ? 'رحلاتنا الأكثر طلباً وتفضيلاً' : 'Our Most Featured Tours'}
                      </h3>
                      <p className="text-xs text-gray-400">
                        {isAr 
                          ? 'برامج سياحية متكاملة حائزة على أعلى تقييمات من مسافرينا هذا الشهر' 
                          : 'Handpicked premium travel itineraries highly rated by our travelers this month'}
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('trips')}
                      className="text-xs font-extrabold text-amber-700 hover:text-[#1A1A1A] flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isAr ? 'عرض جميع الرحلات' : 'View All Trips'}</span> {isAr ? '←' : '→'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8" dir={isRtl ? 'rtl' : 'ltr'}>
                    {trips.slice(0, 3).map((trip, idx) => (
                      <motion.div 
                        key={trip.id} 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 + idx * 0.05 }}
                        whileHover={{ y: -6, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.05)" }}
                        className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
                      >
                        <div className="h-44 relative overflow-hidden bg-gray-100">
                          <img src={trip.images?.[0]} alt={trip.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                        </div>
                        <div className={`p-5 space-y-3 ${isAr ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
                          <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{trip.title}</h4>
                          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{trip.description}</p>
                          <div className="pt-3 border-t border-gray-50 flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-400">
                              {isAr ? 'السعر للفرد:' : 'Price per seat:'}
                            </span>
                            <span className="text-sm font-bold text-amber-600 font-mono">{formatPrice(trip.pricePerSeat)}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => setActiveTab('trips')}
                          className="w-full bg-[#1A1A1A] text-white py-2.5 text-xs font-bold transition-all hover:bg-amber-600 rounded-b-2xl cursor-pointer"
                        >
                          {isAr ? 'تفاصيل الحجز والتواريخ' : 'Booking & Date Details'}
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* FAQ & Policy Assistant Component */}
                <DashboardFAQs showToast={showToast} />

              </div>
            )}

            {/* Tab: Scheduled Group Trips */}
            {activeTab === 'trips' && (
              <TripList 
                trips={trips} 
                currentUser={currentUser} 
                onBookTrip={handleBookTripSubmit} 
                showToast={showToast}
                onShowAuth={() => setShowAuthModal(true)}
              />
            )}

            {/* Tab: Private Custom Charter Planner */}
            {activeTab === 'private-charter' && (
              <PrivateCharter 
                currentUser={currentUser} 
                onBookPrivate={handleBookPrivateSubmit} 
                showToast={showToast}
                onShowAuth={() => setShowAuthModal(true)}
                initialDestinationId={selectedMapDestinationId}
              />
            )}

            {/* Tab: Map and Tables Registry */}
            {activeTab === 'map-table' && (
              <MapTableDesk 
                onPlanPrivateTrip={handlePlanPrivateFromMap} 
                showToast={showToast}
              />
            )}

            {/* Tab: My Bookings & Boarding passes */}
            {activeTab === 'my-bookings' && (
              <MyBookings 
                bookings={bookings} 
                currentUser={currentUser} 
                onUploadReceipt={handleUploadReceiptSubmit} 
                showToast={showToast}
              />
            )}

            {/* Tab: Reviews and Sentiment analysis */}
            {activeTab === 'reviews' && (
              <ReviewsSection 
                reviews={reviews} 
                currentUser={currentUser} 
                onAddReview={handleAddReviewSubmit} 
                showToast={showToast}
                onShowAuth={() => setShowAuthModal(true)}
              />
            )}

            {/* Tab: Chat AI Guide companion */}
            {activeTab === 'ai-chat' && (
              <AiAssistant 
                chatMessages={chatMessages} 
                chatLoading={chatLoading} 
                onSendChatMessage={handleSendChatMessageSubmit} 
                showToast={showToast}
              />
            )}

            {/* Tab: Admin Panel */}
            {activeTab === 'admin' && currentUser?.role === 'admin' && (
              <AdminPanel 
                trips={trips} 
                bookings={bookings} 
                users={users}
                reviews={reviews}
                onCreateTrip={handleCreateTripSubmit} 
                onUpdateTrip={handleUpdateTripSubmit}
                onVerifyBooking={handleVerifyBookingSubmit} 
                onDeleteTrip={handleDeleteTripSubmit}
                onCreateUser={handleCreateUserSubmit}
                onUpdateUser={handleUpdateUserSubmit}
                onDeleteUser={handleDeleteUserSubmit}
                onUpdateBooking={handleUpdateBookingSubmit}
                onDeleteBooking={handleDeleteBookingSubmit}
                onUpdateReview={handleUpdateReviewSubmit}
                onDeleteReview={handleDeleteReviewSubmit}
                showToast={showToast}
              />
            )}

          </>
        )}

      </main>

      {/* Styled Footer Block */}
      <footer className="bg-[#1A1A1A] text-white/70 py-12 px-6 sm:px-12 border-t border-white/10 mt-auto text-xs" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/5">
          <div className={`space-y-3 ${isAr ? 'text-right' : 'text-left'}`}>
            <h4 className="text-white font-serif font-bold text-sm tracking-tight">{isAr ? 'نايل باث - NilePath' : 'NilePath Egypt'}</h4>
            <p className="text-white/50 leading-relaxed">
              {isAr 
                ? 'بوابتك الفاخرة المعتمدة لتصميم واستكشاف برامج السياحة الداخلية الرائدة بجمهورية مصر العربية بضغطة زر واحدة.' 
                : 'Your certified luxury portal to design and discover leading domestic tourism programs in the Arab Republic of Egypt at the click of a button.'}
            </p>
          </div>
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <h5 className="text-white font-bold">{isAr ? 'الروابط السريعة' : 'Quick Links'}</h5>
            <div className={`flex flex-col gap-1 text-white/40 ${isAr ? 'items-start md:items-start text-right' : 'items-start md:items-start text-left'}`}>
              <button onClick={() => setActiveTab('dashboard')} className="hover:text-white transition-colors cursor-pointer">{t('nav.dashboard')}</button>
              <button onClick={() => setActiveTab('trips')} className="hover:text-white transition-colors cursor-pointer">{t('nav.trips')}</button>
              <button onClick={() => setActiveTab('private-charter')} className="hover:text-white transition-colors cursor-pointer">{t('nav.private-charter')}</button>
              <button onClick={() => setActiveTab('map-table')} className="hover:text-white transition-colors cursor-pointer">{t('nav.map-table')}</button>
            </div>
          </div>
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <h5 className="text-white font-bold">{isAr ? 'طرق الدفع والتحقق' : 'Payment Methods'}</h5>
            <p className="text-white/40 leading-relaxed">
              {isAr 
                ? 'المنصة تدعم الدفع والتحصيل الفوري والآمن كلياً عبر فودافون كاش ومحافظ كاش المصرفية بجمهورية مصر العربية.' 
                : 'The platform supports instant, 100% secure payment verification via Vodafone Cash, Orange Money, and all local mobile bank wallets.'}
            </p>
          </div>
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <h5 className="text-white font-bold">{isAr ? 'الدعم الفني والشكاوى' : 'Technical Support'}</h5>
            <p className="text-white/40 font-mono">support@nilepath.com</p>
            <p className="text-white/40 font-mono">+20 114 092 1512</p>
          </div>
        </div>

        <div className="max-w-7xl w-full mx-auto pt-6 flex flex-col sm:flex-row justify-between items-center text-white/30 font-mono text-[10px]">
          <span>&copy; {new Date().getFullYear()} NilePath Egypt. All Ancient Heritage Reserved.</span>
          <span>Crafted with Premium Luxury UI Guidelines.</span>
        </div>
      </footer>

      {/* Auth Dialog Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-200 max-w-md w-full overflow-hidden shadow-2xl animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <span className="text-xs font-bold text-gray-400 font-mono uppercase">User Access Control</span>
              <button onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
            </div>

            <form onSubmit={isRegistering ? handleRegister : handleLogin} className="p-6 space-y-4 text-right" dir="rtl">
              <div className="text-center pb-2">
                <h4 className="text-lg font-serif font-bold text-gray-900">
                  {isRegistering ? t('auth.title_register') : t('auth.title_login')}
                </h4>
                <p className="text-xs text-gray-400 mt-1">
                  {isRegistering ? t('auth.desc_register') : t('auth.desc_login')}
                </p>
              </div>

              {authError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
                  ⚠️ {authError}
                </div>
              )}

              {isRegistering && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">اسم المستخدم بالكامل</label>
                    <input 
                      type="text" 
                      placeholder="أحمد محمد علي" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">رقم الهاتف لتنسيق السفر</label>
                    <input 
                      type="text" 
                      placeholder="+201012345678" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none font-mono"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  placeholder="name@domain.com" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none font-mono"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">كلمة المرور السرية</label>
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-amber-600 text-white py-3 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all duration-200"
              >
                {isRegistering ? 'تسجيل حساب جديد' : 'الدخول للحساب'}
              </button>

              <div className="text-center pt-2">
                <button 
                  type="button" 
                  onClick={() => { setIsRegistering(!isRegistering); setAuthError(''); }}
                  className="text-xs font-bold text-amber-600 hover:underline"
                >
                  {isRegistering ? 'لديك حساب بالفعل؟ سجل دخولك الآن' : 'ليس لديك حساب؟ سجل اشتراكك الجديد مجاناً'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
    </HelmetProvider>
  );
}
