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
  Bell,
  Search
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
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trips' | 'private-charter' | 'map-table' | 'my-bookings' | 'reviews' | 'ai-chat' | 'admin' | 'flights' | 'visas' | 'about' | 'contact'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Premium Modal & Interactive Elements States
  const [showFlightsModal, setShowFlightsModal] = useState(false);
  const [showVisaModal, setShowVisaModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  
  // Quick services detail modals
  const [partnerHotelsModal, setPartnerHotelsModal] = useState(false);
  const [selectedPopularDestModal, setSelectedPopularDestModal] = useState<string | null>(null);

  // Flight modal search inputs & states
  const [flightFrom, setFlightFrom] = useState('Cairo');
  const [flightTo, setFlightTo] = useState('Luxor');
  const [flightDate, setFlightDate] = useState('');
  const [flightClass, setFlightClass] = useState('business');
  const [flightPassengers, setFlightPassengers] = useState(1);
  const [flightResults, setFlightResults] = useState<any[]>([]);
  const [searchingFlights, setSearchingFlights] = useState(false);

  // Visa modal application inputs & states
  const [visaName, setVisaName] = useState('');
  const [visaNationality, setVisaNationality] = useState('United States');
  const [visaPassport, setVisaPassport] = useState('');
  const [visaArrivalDate, setVisaArrivalDate] = useState('');
  const [visaType, setVisaType] = useState('vip_fast_track');
  const [visaTab, setVisaTab] = useState<'info' | 'apply'>('info');

  // Contact Us inputs & states
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sendingContact, setSendingContact] = useState(false);

  // Booking Widget Inputs State
  const [bookingCategoryTab, setBookingCategoryTab] = useState<'hotels' | 'flights' | 'tours' | 'transfers'>('hotels');
  const [widgetDestination, setWidgetDestination] = useState('');
  const [widgetCheckIn, setWidgetCheckIn] = useState('');
  const [widgetCheckOut, setWidgetCheckOut] = useState('');
  const [widgetGuests, setWidgetGuests] = useState('2 Guests, 1 Room');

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
      text: 'يا هلا بيك في مصر! 🇪🇬 أنا مساعدك السياحي الذكي من "الجوار للرحلات". أقدر أساعدك في التخطيط لرحلتك، أو أجاوبك عن المعالم الأثرية والواحات والبحار الساحرة في بلدنا الجميل. تحب تسألني عن إيه النهاردة؟',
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
        showToast('تم إنشاء حسابك الجديد بنجاح! أهلاً بك في الجوار للرحلات.', 'success');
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

  // Direct Flight Booking submit to DB
  const handleBookFlightSubmit = async (flightTitle: string, pricePerSeat: number, seats: number, date: string) => {
    if (!currentUser) {
      setIsRegistering(false);
      setShowAuthModal(true);
      showToast(isAr ? 'يرجى تسجيل الدخول أولاً لإتمام حجز الطيران' : 'Please sign in first to complete your flight booking', 'error');
      return;
    }
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          userPhone: currentUser.phone || '+201198765432',
          tripId: 'flight-booking-' + Date.now(),
          tripTitle: flightTitle,
          tripType: 'flight',
          travelDate: date || new Date().toISOString().split('T')[0],
          seatsBooked: seats,
          totalPrice: pricePerSeat * seats,
          paymentMethod: 'vodafone_cash'
        })
      });

      if (res.ok) {
        showToast(isAr ? 'تم تسجيل طلب حجز الطيران بنجاح! يرجى مراجعة الحجوزات لتأكيد السداد.' : 'Flight booking request registered successfully! Review your bookings to complete payment.', 'success');
        fetchBookings();
        setShowFlightsModal(false);
        setActiveTab('my-bookings');
      } else {
        showToast('فشل حجز الطيران', 'error');
      }
    } catch (err) {
      showToast('خطأ بالاتصال بالخادم', 'error');
    }
  };

  // Direct Visa Application submit to DB
  const handleBookVisaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setIsRegistering(false);
      setShowAuthModal(true);
      showToast(isAr ? 'يرجى تسجيل الدخول أولاً لتقديم طلب التأشيرة' : 'Please sign in first to submit your visa request', 'error');
      return;
    }
    if (!visaName || !visaPassport || !visaArrivalDate) {
      showToast(isAr ? 'يرجى تعبئة حقول الاسم ورقم جواز السفر وتاريخ الوصول' : 'Please fill in Name, Passport and Arrival Date', 'error');
      return;
    }

    const visaPriceUSD = visaType === 'vip_fast_track' ? 85 : visaType === 'limo_royal' ? 190 : 45;
    const finalPrice = selectedCurrency === 'EGP' ? visaPriceUSD * 50 : visaPriceUSD;

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          userPhone: currentUser.phone || '+201198765432',
          tripId: 'visa-service-' + Date.now(),
          tripTitle: `🛂 Entry Visa: ${visaType === 'vip_fast_track' ? 'VIP Airport Fast-Track' : visaType === 'limo_royal' ? 'Limo Meet & Assist' : 'Standard E-Visa'} (${visaNationality})`,
          tripType: 'visa',
          travelDate: visaArrivalDate,
          seatsBooked: 1,
          totalPrice: finalPrice,
          paymentMethod: 'vodafone_cash'
        })
      });

      if (res.ok) {
        showToast(isAr ? 'تم إرسال طلب تيسير تأشيرة الدخول بنجاح! راجع صفحة الحجوزات لتأكيد الدفع.' : 'Visa facilitation request submitted successfully! Review bookings to complete payment.', 'success');
        fetchBookings();
        setShowVisaModal(false);
        setActiveTab('my-bookings');
        setVisaName('');
        setVisaPassport('');
      } else {
        showToast('فشل إرسال طلب التأشيرة', 'error');
      }
    } catch (err) {
      showToast('خطأ بالاتصال بالخادم', 'error');
    }
  };

  // Direct Hotel booking submit to DB
  const handleBookHotelSubmit = async (hotelName: string, pricePerNight: number) => {
    if (!currentUser) {
      setIsRegistering(false);
      setShowAuthModal(true);
      showToast(isAr ? 'يرجى تسجيل الدخول أولاً لحجز الفندق' : 'Please sign in first to book a hotel room', 'error');
      return;
    }
    try {
      const checkInDate = widgetCheckIn || new Date().toISOString().split('T')[0];
      const checkOutDate = widgetCheckOut || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];
      
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          userEmail: currentUser.email,
          userPhone: currentUser.phone || '+201198765432',
          tripId: 'hotel-' + hotelName.toLowerCase().replace(/\s+/g, '-'),
          tripTitle: `🏨 Stay at: ${hotelName} (${checkInDate} to ${checkOutDate})`,
          tripType: 'hotel',
          travelDate: checkInDate,
          seatsBooked: 1,
          totalPrice: pricePerNight * 3, // Default 3 nights
          paymentMethod: 'vodafone_cash'
        })
      });

      if (res.ok) {
        showToast(isAr ? 'تم تسجيل طلب حجز الغرفة الفندقية بنجاح! راجع صفحة الحجوزات.' : 'Hotel room reservation registered successfully! Review your bookings page.', 'success');
        fetchBookings();
        setPartnerHotelsModal(false);
        setActiveTab('my-bookings');
      } else {
        showToast('فشل حجز الفندق', 'error');
      }
    } catch (err) {
      showToast('خطأ في إرسال البيانات', 'error');
    }
  };

  // Contact Us message submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      showToast(isAr ? 'يرجى كتابة الاسم والبريد الإلكتروني والرسالة' : 'Please specify Name, Email and Message', 'error');
      return;
    }
    setSendingContact(true);
    setTimeout(() => {
      setSendingContact(false);
      showToast(isAr ? 'تم إرسال رسالتك لفريق الجوار بنجاح! سنتواصل معك خلال ٢٤ ساعة.' : 'Your message has been sent successfully! We will contact you within 24 hours.', 'success');
      setShowContactModal(false);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    }, 1200);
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
          tripTitle: 'El Jewar Platform Experience',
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
      title: "الجوار للرحلات | بوابة السفر والسياحة الفاخرة في مصر",
      description: "منصة الجوار للرحلات - استكشف المعالم السياحية والأثرية وخطط لرحلتك الفاخرة القادمة في مصر مع برامج جماعية وتأجير سيارات خاصة.",
      canonical: "https://eljewartours.com/"
    },
    trips: {
      title: "الرحلات الجماعية الفاخرة | الجوار للرحلات مصر",
      description: "احجز مقعدك في أرقى الرحلات الجماعية السياحية في مصر. استكشف واحة سيوة، الأقصر وأسوان، دهب وشرم الشيخ ببرامج شاملة ومميزة.",
      canonical: "https://eljewartours.com/trips"
    },
    'private-charter': {
      title: "تأجير السيارات والرحلات الخاصة | الجوار للرحلات",
      description: "صمم رحلتك الخاصة بالكامل مع سائق محترف وأحدث السيارات الفاخرة. اختر وجهتك، عدد المقاعد، ووقت الانطلاق بكل مرونة وسهولة.",
      canonical: "https://eljewartours.com/private-charter"
    },
    'map-table': {
      title: "الخريطة التفاعلية وجدول المسافات بمصر | الجوار للرحلات",
      description: "خطط لخط سيرك بدقة باستخدام خريطة مصر التفاعلية وجدول حساب المسافات الفوري بين المدن والمحافظات المصرية الكبرى.",
      canonical: "https://eljewartours.com/map-table"
    },
    'my-bookings': {
      title: "رحلاتي وحجوزاتي | الجوار للرحلات",
      description: "تابع حالة حجوزاتك، قم بالدفع الإلكتروني الآمن، وحمل تذاكر الـ PDF الرسمية لرحلاتك مع منصة الجوار للرحلات.",
      canonical: "https://eljewartours.com/my-bookings"
    },
    reviews: {
      title: "آراء وتقييمات المسافرين | الجوار للرحلات",
      description: "اقرأ مراجعات وتجارب حقيقية من عملائنا حول الرحلات الفاخرة والخدمات السياحية المتميزة التي تقدمها الجوار للرحلات بمصر.",
      canonical: "https://eljewartours.com/reviews"
    },
    'ai-chat': {
      title: "مساعد الجوار الذكي AI | الجوار للرحلات",
      description: "تحدث مع المساعد السياحي الذكي المدعوم بالذكاء الاصطناعي للإجابة على جميع استفساراتك حول المعالم والرحلات في مصر.",
      canonical: "https://eljewartours.com/ai-chat"
    },
    admin: {
      title: "لوحة التحكم والمسؤول | الجوار للرحلات",
      description: "لوحة إدارة الحجوزات، إضافة وتعديل الرحلات، مراجعة الإيرادات، وتحديث حالات المسافرين بمنصة الجوار للرحلات.",
      canonical: "https://eljewartours.com/admin"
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
       <header className="sticky top-0 bg-[#030e1e]/95 backdrop-blur-md z-40 border-b border-white/10 px-4 sm:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4 shadow-xl">
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex flex-col cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <h1 className="text-lg sm:text-xl font-cinzel font-black tracking-widest text-[#C69C6D] uppercase">
              AL-GEWAR
            </h1>
            <span className="text-[9px] uppercase tracking-widest text-gray-300 font-sans font-bold">TRAVEL & TOURISM</span>
          </div>

          {/* Tab Navigation (وكل صفحة لوحدها) */}
          <nav className="hidden xl:flex items-center gap-5 text-[11px] uppercase tracking-widest font-extrabold text-gray-300">
            <motion.button 
              onClick={() => setActiveTab('dashboard')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'dashboard' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-white'}`}
            >
              {isAr ? 'الرئيسية' : 'HOME'}
              {activeTab === 'dashboard' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            <motion.button 
              onClick={() => setActiveTab('trips')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'trips' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-white'}`}
            >
              {isAr ? 'الرحلات' : 'TOURS'}
              {activeTab === 'trips' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            <motion.button 
              onClick={() => { setActiveTab('map-table'); }} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'map-table' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-white'}`}
            >
              {isAr ? 'الفنادق والمعالم' : 'HOTELS'}
              {activeTab === 'map-table' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            {/* Interactive flights link */}
            <motion.button 
              onClick={() => setActiveTab('flights')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'flights' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-[#C69C6D]'}`}
            >
              {isAr ? 'الطيران' : 'FLIGHTS'}
              {activeTab === 'flights' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            {/* Interactive visa services link */}
            <motion.button 
              onClick={() => setActiveTab('visas')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'visas' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-[#C69C6D]'}`}
            >
              {isAr ? 'تأشيرات الدخول' : 'VISA SERVICES'}
              {activeTab === 'visas' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            <motion.button 
              onClick={() => setActiveTab('private-charter')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'private-charter' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-white'}`}
            >
              {isAr ? 'الانتقالات والرحلات الخاصة' : 'TRANSFERS'}
              {activeTab === 'private-charter' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            {/* Interactive about us link */}
            <motion.button 
              onClick={() => setActiveTab('about')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'about' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-[#C69C6D]'}`}
            >
              {isAr ? 'من نحن' : 'ABOUT US'}
              {activeTab === 'about' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            {/* Interactive contact us link */}
            <motion.button 
              onClick={() => setActiveTab('contact')} 
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative pb-1.5 cursor-pointer transition-colors ${activeTab === 'contact' ? 'text-[#C69C6D] font-black' : 'text-gray-300 hover:text-[#C69C6D]'}`}
            >
              {isAr ? 'اتصل بنا' : 'CONTACT US'}
              {activeTab === 'contact' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C69C6D]" />
              )}
            </motion.button>

            {currentUser?.role === 'admin' && (
              <motion.button 
                onClick={() => setActiveTab('admin')} 
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className={`relative pb-1.5 cursor-pointer transition-colors flex items-center gap-1 ${activeTab === 'admin' ? 'text-rose-400 font-black' : 'text-rose-300 hover:text-rose-400'}`}
              >
                <Shield className="w-3.5 h-3.5" /> {isAr ? 'إدارة النظام' : 'ADMIN'}
              </motion.button>
            )}
          </nav>
        </div>

        {/* Quick Swapper Roles & User info */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Direct Telephone Match */}
          <a 
            href="tel:+201001234567" 
            className="flex items-center gap-1.5 text-[#C69C6D] hover:text-white font-sans text-xs font-bold transition-colors border border-[#C69C6D]/20 px-3 py-1.5 rounded-lg bg-[#C69C6D]/5"
          >
            <span className="text-sm">📞</span>
            <span>+20 100 123 4567</span>
          </a>

          {/* Currency and Language Toggler inside dark container */}
          <div className="hidden sm:flex bg-white/5 border border-white/10 rounded-lg p-0.5 text-[9px] font-mono gap-1 font-bold text-white/80">
            <button onClick={() => setSelectedCurrency('EGP')} className={`px-2 py-1 rounded-md transition-all ${selectedCurrency === 'EGP' ? 'bg-[#C69C6D] text-[#030e1e] font-extrabold shadow-sm' : 'hover:bg-white/5'}`}>EGP</button>
            <button onClick={() => setSelectedCurrency('USD')} className={`px-2 py-1 rounded-md transition-all ${selectedCurrency === 'USD' ? 'bg-[#C69C6D] text-[#030e1e] font-extrabold shadow-sm' : 'hover:bg-white/5'}`}>USD</button>
            <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="px-2 py-1 hover:bg-white/5 text-[#C69C6D] font-bold">{language === 'ar' ? 'EN' : 'عربي'}</button>
          </div>

          {/* Demo Switcher */}
          <div className="hidden lg:flex bg-white/5 border border-white/10 rounded-lg p-0.5 text-[9px] font-mono gap-1 text-white/50">
            <button onClick={() => quickSwitchRole('customer')} className={`px-2 py-1 rounded-md ${currentUser?.role === 'customer' ? 'bg-white/10 text-white font-bold' : ''}`}>{isAr ? 'زبون' : 'User'}</button>
            <button onClick={() => quickSwitchRole('admin')} className={`px-2 py-1 rounded-md ${currentUser?.role === 'admin' ? 'bg-white/10 text-white font-bold' : ''}`}>Admin</button>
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
                <div className="text-xs font-bold text-white">{currentUser.name}</div>
                <div className="text-[9px] text-[#C69C6D] font-bold uppercase tracking-wider font-mono">
                  {currentUser.role === 'admin' ? '🔴 ADMINISTRATOR' : '⭐ EL JEWAR VIP'}
                </div>
              </div>
              <div className="w-9 h-9 bg-gradient-to-br from-[#C69C6D] to-[#A07342] rounded-lg flex items-center justify-center text-[#030e1e] font-bold text-xs shadow-md border border-[#C69C6D]/20">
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
              className="bg-[#C69C6D]/10 hover:bg-[#C69C6D]/20 text-[#C69C6D] border border-[#C69C6D]/40 px-4 py-2 rounded-lg text-xs tracking-widest font-extrabold transition-all"
            >
              Sign In
            </button>
          )}

          {/* Golden Call to Action "BOOK NOW" Button */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (currentUser) {
                setActiveTab('trips');
              } else {
                setIsRegistering(false);
                setShowAuthModal(true);
              }
            }}
            className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] px-4 sm:px-5 py-2.5 rounded-lg text-xs tracking-widest font-black uppercase transition-all shadow-md flex items-center gap-1 cursor-pointer"
          >
            <span>{isAr ? 'احجز الآن' : 'BOOK NOW'}</span>
            <span className="text-sm">✈️</span>
          </motion.button>

          {/* Hamburger Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2.5 text-white hover:text-[#C69C6D] hover:bg-white/5 rounded-xl transition-all cursor-pointer"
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
                onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.dashboard')}
              </button>
              <button 
                onClick={() => { setActiveTab('trips'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'trips' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.trips')}
              </button>
              <button 
                onClick={() => { setActiveTab('map-table'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'map-table' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.map-table')}
              </button>
              <button 
                onClick={() => { setActiveTab('flights'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'flights' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {isAr ? 'الطيران' : 'FLIGHTS'}
              </button>
              <button 
                onClick={() => { setActiveTab('visas'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'visas' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {isAr ? 'تأشيرات الدخول' : 'VISA SERVICES'}
              </button>
              <button 
                onClick={() => { setActiveTab('private-charter'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'private-charter' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.private-charter')}
              </button>
              <button 
                onClick={() => { setActiveTab('about'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'about' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {isAr ? 'من نحن' : 'ABOUT US'}
              </button>
              <button 
                onClick={() => { setActiveTab('contact'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'contact' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {isAr ? 'اتصل بنا' : 'CONTACT US'}
              </button>
              <button 
                onClick={() => { setActiveTab('my-bookings'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'my-bookings' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.my-bookings')}
              </button>
              <button 
                onClick={() => { setActiveTab('reviews'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'reviews' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.reviews')}
              </button>
              <button 
                onClick={() => { setActiveTab('ai-chat'); setMobileMenuOpen(false); }} 
                className={`${isAr ? 'text-right' : 'text-left'} py-2.5 px-4 rounded-xl transition-all cursor-pointer ${activeTab === 'ai-chat' ? 'bg-amber-50 text-amber-800 font-black' : 'hover:bg-gray-50 text-gray-600'}`}
              >
                {t('nav.ai-chat')}
              </button>
              {currentUser?.role === 'admin' && (
                <button 
                  onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }} 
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
            <p className="text-xs font-mono text-gray-400 uppercase tracking-widest">Loading El Jewar tours resources...</p>
          </div>
        ) : (
          <>
            
            {/* Tab: Dashboard (الرئيسية) */}
            {activeTab === 'dashboard' && (
              <div className="space-y-12 animate-fade-in">
                
                {/* Hero Editorial Block with Premium Booking Widget */}
                <div 
                  className="rounded-3xl p-8 md:p-16 shadow-2xl relative overflow-hidden text-white bg-cover bg-center min-h-[580px] flex flex-col justify-between border border-white/10"
                  style={{ backgroundImage: `linear-gradient(to bottom, rgba(3, 14, 30, 0.4), rgba(3, 14, 30, 0.85)), url('https://d.top4top.io/p_3831gsmc21.png')` }}
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  <div className="absolute top-0 right-0 w-96 h-96 bg-[#C69C6D]/15 rounded-full blur-3xl pointer-events-none"></div>

                  <div className={`w-full max-w-3xl space-y-5 ${isAr ? 'text-right' : 'text-left'} relative z-10`} dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C69C6D]/20 border border-[#C69C6D]/35 rounded-md text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold backdrop-blur-sm">
                      <Sparkles className="w-3.5 h-3.5 text-[#C69C6D] animate-pulse" />
                      {isAr ? 'بوابة السفر والرحلات الفاخرة المعتمدة في مصر' : 'THE LUXURY STANDARD FOR TRAVEL IN EGYPT'}
                    </div>
                    
                    <h2 className="text-3xl sm:text-6xl font-cinzel font-black tracking-wider leading-tight text-white drop-shadow-lg">
                      {isAr ? (
                        <>
                          اصنع ذكريات لا تُنسى<br />
                          في رحلتك <span className="text-[#C69C6D] font-serif font-light italic">الفاخرة القادمة</span>
                        </>
                      ) : (
                        <>
                          Craft Unforgettable<br />
                          Moments in <span className="text-[#C69C6D] font-serif font-light italic">Pure Luxury</span>
                        </>
                      )}
                    </h2>
                    
                    <p className="text-gray-200 text-xs sm:text-sm leading-relaxed max-w-2xl drop-shadow font-sans">
                      {isAr 
                        ? 'من آثار الأقصر الملكية وبحيرات ملح سيوة العلاجية، إلى شواطئ دهب الهادئة وسحر الأهرامات. نوفر باقة خدمات متكاملة تليق بتطلعاتك: رحلات خاصة بالكامل وسيارات حديثة، طيران، وتأشيرات دخول وتجارب سياحية استثنائية.' 
                        : 'From Luxor’s royal tombs and the therapeutic salt pools of Siwa Oasis, to Dahab’s turquoise bays and the eternal Pyramids. We provide seamless bespoke arrangements: private charters, luxury hotels, flights, and custom VIP tours.'}
                    </p>
                  </div>

                  {/* High-End Horizontal Booking/Search Widget - El Gewar Style */}
                  <div className="w-full bg-[#030e1e]/90 backdrop-blur-md rounded-2xl p-6 border border-white/15 shadow-2xl mt-8 relative z-10 max-w-5xl mx-auto">
                    {/* Widget Category Tabs */}
                    <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4 mb-4" dir={isRtl ? 'rtl' : 'ltr'}>
                      {[
                        { id: 'tours', labelAr: '🗺️ رحلات وبرامج سياحية', labelEn: '🗺️ TOURS & TRIPS' },
                        { id: 'hotels', labelAr: '🏨 فنادق ومنتجعات فاخرة', labelEn: '🏨 LUXURY HOTELS' },
                        { id: 'flights', labelAr: '✈️ تذاكر طيران وحجوزات', labelEn: '✈️ FLIGHT BOOKINGS' },
                        { id: 'transfers', labelAr: '🚗 انتقال وسيارات خاصة', labelEn: '🚗 VIP TRANSFERS' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setBookingCategoryTab(tab.id as any);
                            if (tab.id === 'flights') {
                              setShowFlightsModal(true);
                            } else if (tab.id === 'transfers') {
                              setActiveTab('private-charter');
                            } else if (tab.id === 'hotels') {
                              setPartnerHotelsModal(true);
                            }
                          }}
                          className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer ${bookingCategoryTab === tab.id ? 'bg-[#C69C6D] text-[#030e1e] font-black shadow-md' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
                        >
                          {isAr ? tab.labelAr : tab.labelEn}
                        </button>
                      ))}
                    </div>

                    {/* Widget Columns Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end" dir={isRtl ? 'rtl' : 'ltr'}>
                      {/* Destination select */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">
                          {isAr ? 'الوجهة السياحية' : 'DESTINATION'}
                        </label>
                        <select
                          value={widgetDestination}
                          onChange={(e) => setWidgetDestination(e.target.value)}
                          className="w-full bg-[#030e1e] border border-white/20 text-white rounded-lg p-2.5 text-xs focus:border-[#C69C6D] outline-none transition-all cursor-pointer"
                        >
                          <option value="">{isAr ? 'اختر وجهتك المفضلة...' : 'Select your destination...'}</option>
                          <option value="Luxor">{isAr ? 'الأقصر وأسوان الملكية' : 'Luxor & Aswan Royal'}</option>
                          <option value="Siwa">{isAr ? 'واحة سيوة وبحيرات الملح' : 'Siwa Oasis Mystic'}</option>
                          <option value="Dahab">{isAr ? 'دهب وسحر جنوب سيناء' : 'Dahab Bohemian'}</option>
                          <option value="Fayoum">{isAr ? 'واحة الفيوم ووادي الحيتان' : 'Fayoum Eco Getaway'}</option>
                          <option value="Alexandria">{isAr ? 'الإسكندرية عروس المتوسط' : 'Alexandria Royal legacy'}</option>
                        </select>
                      </div>

                      {/* Check-In Date */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">
                          {isAr ? 'تاريخ السفر / الدخول' : 'CHECK-IN DATE'}
                        </label>
                        <input
                          type="date"
                          value={widgetCheckIn}
                          onChange={(e) => setWidgetCheckIn(e.target.value)}
                          className="w-full bg-[#030e1e] border border-white/20 text-white rounded-lg p-2.5 text-xs focus:border-[#C69C6D] outline-none transition-all cursor-pointer"
                        />
                      </div>

                      {/* Check-Out Date */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">
                          {isAr ? 'تاريخ العودة / الخروج' : 'CHECK-OUT DATE'}
                        </label>
                        <input
                          type="date"
                          value={widgetCheckOut}
                          onChange={(e) => setWidgetCheckOut(e.target.value)}
                          className="w-full bg-[#030e1e] border border-white/20 text-white rounded-lg p-2.5 text-xs focus:border-[#C69C6D] outline-none transition-all cursor-pointer"
                        />
                      </div>

                      {/* Passengers / Guests dropdown */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">
                          {isAr ? 'المسافرون والغرف' : 'TRAVELERS & ROOMS'}
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={widgetGuests}
                            onChange={(e) => setWidgetGuests(e.target.value)}
                            className="flex-1 bg-[#030e1e] border border-white/20 text-white rounded-lg p-2.5 text-xs focus:border-[#C69C6D] outline-none transition-all cursor-pointer"
                          >
                            <option value="1 Guest">1 {isAr ? 'مسافر' : 'Traveler'}</option>
                            <option value="2 Guests, 1 Room">2 {isAr ? 'مسافرين، ١ غرفة' : 'Travelers, 1 Room'}</option>
                            <option value="3 Guests, 1 Room">3 {isAr ? 'مسافرين، ١ غرفة' : 'Travelers, 1 Room'}</option>
                            <option value="4+ Guests, 2 Rooms">4+ {isAr ? 'مسافرين، ٢ غرفة' : 'Travelers, 2 Rooms'}</option>
                          </select>

                          {/* Submit / Search Button */}
                          <button
                            onClick={() => {
                              showToast(isAr ? 'جاري تصفية عروض الرحلات الفاخرة المتاحة...' : 'Filtering available premium tour packages...', 'info');
                              setActiveTab('trips');
                            }}
                            className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] px-4 py-2.5 rounded-lg text-xs font-black uppercase transition-all shadow-lg flex items-center justify-center gap-1 cursor-pointer"
                            title={isAr ? 'بحث فوري' : 'Search Now'}
                          >
                            <Search className="w-4 h-4" />
                            <span className="hidden sm:inline">{isAr ? 'بحث' : 'SEARCH'}</span>
                          </button>
                        </div>
                      </div>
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
                        {isAr ? 'المساعد الرقمي الذكي' : 'El Jewar Smart AI Guide'}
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
                        whileHover={{ y: -8, borderColor: "#C69C6D", boxShadow: "0 20px 40px -15px rgba(198,156,109,0.15)" }}
                        className="bg-[#030e1e] border border-white/10 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between transition-all duration-300"
                      >
                        <div className="h-48 relative overflow-hidden bg-gray-900">
                          {/* VIP Luxury Tag */}
                          <div className="absolute top-3 right-3 z-10 bg-[#C69C6D] text-[#030e1e] text-[9px] font-mono font-bold tracking-widest px-2.5 py-1 rounded shadow-md uppercase">
                            👑 EL JEWAR VIP
                          </div>
                          <img src={trip.images?.[0]} alt={trip.title} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#030e1e] via-transparent to-transparent pointer-events-none"></div>
                        </div>
                        <div className={`p-6 space-y-4 ${isAr ? 'text-right' : 'text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
                          <div className="flex items-center gap-1 text-[#C69C6D] text-[10px] font-bold tracking-widest uppercase">
                            <span>📍</span>
                            <span>{isAr ? 'رحلة حصرية معتمدة' : 'EXCLUSIVE EL JEWAR ESCAPE'}</span>
                          </div>
                          <h4 className="text-base font-cinzel font-black text-white line-clamp-1 hover:text-[#C69C6D] transition-colors">{trip.title}</h4>
                          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed font-sans">{trip.description}</p>
                          <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                            <span className="text-xs text-gray-400 font-sans">
                              {isAr ? 'يبدأ السعر للفرد من:' : 'Price per seat starts from:'}
                            </span>
                            <span className="text-base font-black text-[#C69C6D] font-mono">{formatPrice(trip.pricePerSeat)}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setWidgetDestination(trip.title.includes('سيوة') || trip.title.includes('Siwa') ? 'Siwa' : trip.title.includes('الأقصر') || trip.title.includes('Luxor') ? 'Luxor' : 'Dahab');
                            setActiveTab('trips');
                          }}
                          className="w-full bg-white/5 hover:bg-[#C69C6D] text-[#C69C6D] hover:text-[#030e1e] py-3.5 text-xs font-black tracking-wider uppercase transition-all rounded-b-2xl cursor-pointer border-t border-white/10"
                        >
                          {isAr ? 'اكتشف البرنامج والتواريخ ✦' : 'EXPLORE ITINERARY & DATES ✦'}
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
                initialSearchDestination={widgetDestination}
                setInitialSearchDestination={setWidgetDestination}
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
                onBookHotel={handleBookHotelSubmit}
                selectedCurrency={selectedCurrency}
                formatPrice={formatPrice}
                isAr={isAr}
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

            {/* Tab: Flights Page */}
            {activeTab === 'flights' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in text-right" dir="rtl">
                {/* Hero Banner */}
                <div className="bg-gradient-to-r from-[#030e1e] to-[#07162c] border border-[#C69C6D]/30 p-8 rounded-3xl relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#C69C6D]/5 rounded-full blur-2xl"></div>
                  <div className="relative z-10 space-y-2">
                    <span className="text-amber-500 font-bold text-xs tracking-wider uppercase">✈️ {isAr ? 'بوابة الحجز المباشر' : 'DIRECT RESERVATION PORTAL'}</span>
                    <h2 className="text-2xl font-serif font-black text-white">{isAr ? 'حجوزات الطيران وتذاكر السفر الفاخرة بمصر' : 'Luxury Air Travel & Flights'}</h2>
                    <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
                      {isAr 
                        ? 'تنسيق متكامل ومباشر لحجوزات الطيران الداخلي والخارجي بالتكامل مع مصر للطيران والشركات الشريكة، شاملة خدمات الاستقبال بمسارات VIP سريعة وخدمات الحقائب.'
                        : 'Fully integrated domestic and international flight routing with EgyptAir and premium partners, including VIP meet & assist.'}
                    </p>
                  </div>
                </div>

                {/* Form Card */}
                <div className="bg-[#030e1e]/60 border border-[#C69C6D]/15 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'من (الإقلاع)' : 'FROM (DEPARTURE)'}</label>
                      <select 
                        value={flightFrom} 
                        onChange={(e) => setFlightFrom(e.target.value)}
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                      >
                        <option value="Cairo">{isAr ? 'مطار القاهرة (CAI)' : 'Cairo Intl (CAI)'}</option>
                        <option value="Giza">{isAr ? 'مطار سفنكس (SPX)' : 'Sphinx Giza (SPX)'}</option>
                        <option value="Alexandria">{isAr ? 'مطار برج العرب (HBE)' : 'Alexandria (HBE)'}</option>
                        <option value="Sharm">{isAr ? 'مطار شرم الشيخ (SSH)' : 'Sharm El Sheikh (SSH)'}</option>
                        <option value="Hurghada">{isAr ? 'مطار الغردقة (HRG)' : 'Hurghada (HRG)'}</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'إلى (الوجهة)' : 'TO (DESTINATION)'}</label>
                      <select 
                        value={flightTo} 
                        onChange={(e) => setFlightTo(e.target.value)}
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                      >
                        <option value="Luxor">{isAr ? 'مطار الأقصر الدولي (LXR)' : 'Luxor Intl (LXR)'}</option>
                        <option value="Aswan">{isAr ? 'مطار أسوان الدولي (ASW)' : 'Aswan Intl (ASW)'}</option>
                        <option value="Siwa">{isAr ? 'مطار مرسى مطروح / سيوة' : 'Marsa Matruh (MUH)'}</option>
                        <option value="Cairo">{isAr ? 'مطار القاهرة الدولي (CAI)' : 'Cairo Intl (CAI)'}</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'تاريخ السفر' : 'DEPART DATE'}</label>
                      <input 
                        type="date" 
                        value={flightDate} 
                        onChange={(e) => setFlightDate(e.target.value)}
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'درجة السفر' : 'CABIN CLASS'}</label>
                      <select 
                        value={flightClass} 
                        onChange={(e) => setFlightClass(e.target.value)}
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                      >
                        <option value="economy">{isAr ? 'الدرجة الاقتصادية' : 'Economy Class'}</option>
                        <option value="business">{isAr ? 'درجة رجال الأعمال 👑' : 'Business Class 👑'}</option>
                        <option value="first">{isAr ? 'الدرجة الأولى الملكية' : 'First VIP Royal'}</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'المسافرين' : 'PASSENGERS'}</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="10"
                        value={flightPassengers} 
                        onChange={(e) => setFlightPassengers(Number(e.target.value))}
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2 text-xs outline-none focus:border-[#C69C6D] font-mono text-center"
                      />
                    </div>
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      onClick={() => {
                        setSearchingFlights(true);
                        setFlightResults([]);
                        setTimeout(() => {
                          setSearchingFlights(false);
                          const basePriceUSD = flightClass === 'first' ? 380 : flightClass === 'business' ? 180 : 75;
                          const multiplier = flightFrom === flightTo ? 0.5 : 1.2;
                          const calculatedPrice = basePriceUSD * multiplier;
                          
                          setFlightResults([
                            {
                              id: 'f-1',
                              airline: 'EgyptAir',
                              logo: '🇪🇬',
                              flightNo: 'MS-242',
                              departure: '08:30 AM',
                              arrival: '09:40 AM',
                              duration: '1h 10m',
                              price: calculatedPrice,
                              stops: isAr ? 'مباشر' : 'Non-stop',
                              class: flightClass
                            },
                            {
                              id: 'f-2',
                              airline: 'Nile Air',
                              logo: '⛵',
                              flightNo: 'NP-114',
                              departure: '02:15 PM',
                              arrival: '03:25 PM',
                              duration: '1h 10m',
                              price: calculatedPrice * 0.85,
                              stops: isAr ? 'مباشر' : 'Non-stop',
                              class: flightClass
                            },
                            {
                              id: 'f-3',
                              airline: 'El Jewar Private Jet',
                              logo: '👑',
                              flightNo: 'EJ-VIP',
                              departure: 'حسب اختيارك',
                              arrival: 'مرن كلياً',
                              duration: '55m',
                              price: calculatedPrice * 8,
                              stops: isAr ? 'خاص ومباشر' : 'Private Charter',
                              class: 'VIP Royal Custom'
                            }
                          ]);
                          showToast(isAr ? 'تم العثور على ٣ رحلات متاحة!' : 'Found 3 available flights!', 'success');
                        }, 1200);
                      }}
                      className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] font-black uppercase tracking-widest text-xs px-8 py-3 rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                    >
                      <Search className="w-4 h-4" />
                      <span>{isAr ? 'البحث عن رحلات الطيران الفاخرة' : 'SEARCH FLIGHT OPTIONS'}</span>
                    </button>
                  </div>

                  {searchingFlights && (
                    <div className="py-12 text-center space-y-4">
                      <div className="w-10 h-10 border-4 border-[#C69C6D] border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-xs font-mono text-gray-400 uppercase tracking-widest animate-pulse">
                        {isAr ? 'جاري الاستعلام عن الأسعار والمقاعد...' : 'Retrieving airfares and live availability...'}
                      </p>
                    </div>
                  )}

                  {flightResults.length > 0 && (
                    <div className="space-y-4 pt-4 animate-fade-in">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 text-right">
                        {isAr ? 'الرحلات المتاحة ومواعيد السفر:' : 'Available live flight options:'}
                      </h4>
                      
                      <div className="space-y-3">
                        {flightResults.map((flight) => {
                          const finalPrice = selectedCurrency === 'EGP' ? flight.price * 50 : flight.price;
                          return (
                            <div 
                              key={flight.id}
                              className="bg-[#07162c] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-center gap-4 hover:border-[#C69C6D]/40 transition-colors"
                            >
                              <div className="flex items-center gap-3 w-full md:w-1/4">
                                <span className="text-2xl">{flight.logo}</span>
                                <div className="text-right">
                                  <h5 className="font-bold text-sm text-white">{flight.airline}</h5>
                                  <span className="text-[10px] font-mono text-gray-400">{flight.flightNo} • <span className="uppercase">{flight.class}</span></span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-center gap-6 flex-1 w-full text-center">
                                <div>
                                  <div className="text-sm font-bold text-white">{flight.departure}</div>
                                  <span className="text-[10px] text-gray-400">{flightFrom}</span>
                                </div>
                                
                                <div className="flex-1 max-w-[100px] relative">
                                  <span className="text-[9px] text-gray-400 block pb-1">{flight.duration}</span>
                                  <div className="h-[2px] bg-white/20 relative">
                                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#C69C6D]" />
                                  </div>
                                  <span className="text-[9px] text-emerald-400 font-bold block pt-1">{flight.stops}</span>
                                </div>

                                <div>
                                  <div className="text-sm font-bold text-white">{flight.arrival}</div>
                                  <span className="text-[10px] text-gray-400">{flightTo}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-1/3 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                                <div className="text-right">
                                  <span className="text-[9px] text-gray-400 block">{isAr ? 'السعر للفرد:' : 'Price per seat:'}</span>
                                  <span className="text-base font-black text-[#C69C6D] font-mono">{formatPrice(finalPrice)}</span>
                                </div>
                                <button
                                  onClick={() => {
                                    const title = `✈️ Flight: ${flightFrom} to ${flightTo} (${flight.airline} ${flight.flightNo} - ${flight.class})`;
                                    handleBookFlightSubmit(title, finalPrice, flightPassengers, flightDate);
                                  }}
                                  className="bg-white/5 hover:bg-[#C69C6D] text-[#C69C6D] hover:text-[#030e1e] font-extrabold uppercase tracking-widest text-[10px] px-4 py-2.5 rounded-xl transition-all border border-[#C69C6D]/35 cursor-pointer"
                                >
                                  {isAr ? 'طلب الحجز والتذاكر' : 'REQUEST BOOKING'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab: Visas Page */}
            {activeTab === 'visas' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in text-right" dir="rtl">
                {/* Hero Banner */}
                <div className="bg-gradient-to-r from-[#030e1e] to-[#07162c] border border-[#C69C6D]/30 p-8 rounded-3xl relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#C69C6D]/5 rounded-full blur-2xl"></div>
                  <div className="relative z-10 space-y-2">
                    <span className="text-amber-500 font-bold text-xs tracking-wider uppercase">🛂 {isAr ? 'وزارة السياحة والآثار' : 'ENTRY VISA SERVICES'}</span>
                    <h2 className="text-2xl font-serif font-black text-white">{isAr ? 'خدمات تأشيرة الدخول والاستقبال بمطارات مصر' : 'Egypt Entry Visa & VIP Airport Services'}</h2>
                    <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
                      {isAr 
                        ? 'تسهيل وإصدار تأشيرات الدخول الإلكترونية ومرافقة المسافرين عبر صالات الجوازات من خلال مسارات سريعة متميزة مع توفير النقل الفاخر والليموزين الملكي.'
                        : 'Bespoke entry visa issuance, express passport clearance, and royal luxury airport transfers.'}
                    </p>
                  </div>
                </div>

                {/* Main Visa Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Informational Column 1 */}
                  <div className="bg-[#07162c]/50 border border-white/10 rounded-3xl p-6 space-y-4">
                    <h3 className="font-bold text-white text-sm">📋 {isAr ? 'تفاصيل باقات الاستقبال' : 'Airport Packages'}</h3>
                    <div className="space-y-3 text-xs leading-relaxed text-gray-400">
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong className="text-white block">📦 {isAr ? 'تأشيرة قياسية إلكترونية' : 'Standard E-Visa'}</strong>
                        {isAr ? 'إصدار التأشيرة مسبقاً وتأكيد البيانات في الجوازات.' : 'E-visa confirmation directly into the gateway.'}
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong className="text-[#C69C6D] block">👑 {isAr ? 'الاستقبال السريع VIP Fast-Track' : 'VIP Fast-Track Clearance'}</strong>
                        {isAr ? 'مندوب خاص يستقبلك باللوحة من الممر وتخطي طوابير الجوازات في ٥ دقائق.' : 'Personal agent bypasses all passport queues in 5 mins.'}
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                        <strong className="text-amber-400 block">🏎️ {isAr ? 'الليموزين الملكي Limo Royal' : 'Limo Meet & Assist'}</strong>
                        {isAr ? 'خدمة VIP السريعة شاملة الانتقال بسيارة مرسيدس S-Class إلى الفندق فورا.' : 'VIP Fast-Track coupled with Mercedes S-Class to your resort.'}
                      </div>
                    </div>
                  </div>

                  {/* Form Column 2 & 3 */}
                  <div className="md:col-span-2 bg-[#030e1e]/60 border border-[#C69C6D]/15 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md">
                    <h3 className="font-serif font-black text-white text-base mb-4">✍️ {isAr ? 'طلب التسهيل والتأشيرة الفوري' : 'Instant Visa Request Form'}</h3>
                    
                    <form onSubmit={handleBookVisaSubmit} className="space-y-4 text-right">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'نوع الخدمة وباقة الاستقبال' : 'SERVICE PACKAGE'}</label>
                          <select 
                            value={visaType} 
                            onChange={(e) => setVisaType(e.target.value)}
                            className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                          >
                            <option value="standard">{isAr ? 'تأشيرة دخول إلكترونية قياسية (45 دولار)' : 'Standard Electronic Visa ($45)'}</option>
                            <option value="vip_fast_track">{isAr ? 'الاستقبال السريع بالمطار VIP Fast-Track (85 دولار)' : 'Airport VIP Fast-Track ($85)'}</option>
                            <option value="limo_royal">{isAr ? 'الاستقبال الملكي ليموزين مخصص Limo Royal ($190)' : 'Royal Limo Meet & Assist ($190)'}</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'جنسية المسافر' : 'NATIONALITY'}</label>
                          <select 
                            value={visaNationality} 
                            onChange={(e) => setVisaNationality(e.target.value)}
                            className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D] cursor-pointer"
                          >
                            <option value="Saudi Arabia">{isAr ? 'المملكة العربية السعودية 🇸🇦' : 'Saudi Arabia 🇸🇦'}</option>
                            <option value="United Arab Emirates">{isAr ? 'الإمارات العربية المتحدة 🇦🇪' : 'United Arab Emirates 🇦🇪'}</option>
                            <option value="Kuwait">{isAr ? 'الكويت 🇰🇼' : 'Kuwait 🇰🇼'}</option>
                            <option value="Qatar">{isAr ? 'قطر 🇶🇦' : 'Qatar 🇶🇦'}</option>
                            <option value="United Kingdom">{isAr ? 'المملكة المتحدة 🇬🇧' : 'United Kingdom 🇬🇧'}</option>
                            <option value="United States">{isAr ? 'الولايات المتحدة 🇺🇸' : 'United States 🇺🇸'}</option>
                            <option value="Europe">{isAr ? 'دول الاتحاد الأوروبي 🇪🇺' : 'European Union 🇪🇺'}</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'الاسم الكامل باللاتينية (مطابق للجواز)' : 'FULL NAME'}</label>
                          <input 
                            type="text" 
                            placeholder="John Doe"
                            required
                            className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-[#C69C6D]"
                            value={visaName}
                            onChange={(e) => setVisaName(e.target.value)}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'رقم جواز السفر' : 'PASSPORT NUMBER'}</label>
                          <input 
                            type="text" 
                            placeholder="A0000000"
                            required
                            className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono focus:outline-none focus:border-[#C69C6D]"
                            value={visaPassport}
                            onChange={(e) => setVisaPassport(e.target.value)}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'تاريخ الوصول المتوقع' : 'ARRIVAL DATE'}</label>
                          <input 
                            type="date" 
                            required
                            className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2 text-xs focus:outline-none focus:border-[#C69C6D] cursor-pointer"
                            value={visaArrivalDate}
                            onChange={(e) => setVisaArrivalDate(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                        <div>
                          <span className="text-[10px] text-gray-400 block">{isAr ? 'إجمالي الرسوم المستحقة للتنسيق:' : 'Total facilitation fee:'}</span>
                          <span className="text-sm font-black text-[#C69C6D] font-mono">
                            {formatPrice(visaType === 'vip_fast_track' ? (selectedCurrency === 'EGP' ? 85 * 50 : 85) : visaType === 'limo_royal' ? (selectedCurrency === 'EGP' ? 190 * 50 : 190) : (selectedCurrency === 'EGP' ? 45 * 50 : 45))}
                          </span>
                        </div>
                        
                        <button 
                          type="submit"
                          className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] font-black uppercase tracking-widest text-xs px-8 py-3 rounded-xl transition-all shadow-md cursor-pointer"
                        >
                          {isAr ? 'تقديم طلب التأشيرة الآن' : 'SUBMIT VISA REQUEST'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: About Us Page */}
            {activeTab === 'about' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-fade-in text-right font-sans" dir="rtl">
                {/* Story card */}
                <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl overflow-hidden shadow-2xl relative">
                  <div className="h-56 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=1200" 
                      alt="El Jewar tours Egypt" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030e1e] via-[#030e1e]/60 to-transparent"></div>
                    <div className="absolute bottom-6 right-8 text-right space-y-1">
                      <span className="text-amber-500 font-bold text-xs uppercase tracking-wider">{isAr ? 'نبذة عنا وامتيازنا' : 'OUR HERITAGE & VISION'}</span>
                      <h2 className="text-2xl sm:text-3xl font-serif font-black text-white">{isAr ? 'الجوار للرحلات - بوابتك للسياحة الفاخرة' : 'El Jewar tours Egypt'}</h2>
                    </div>
                  </div>

                  <div className="p-8 space-y-6 text-sm text-gray-300 leading-relaxed">
                    <p>
                      تأسست شركة <strong>الجوار للرحلات السياحية (El Jewar tours Egypt)</strong> لتكون البوابة والوجهة الرائدة لتصميم البرامج وتيسير الرحلات العائلية والخاصة بجمهورية مصر العربية. على مدار أكثر من ١٥ عاماً من الخبرة والامتياز، تخصصنا في توفير رحلات حصرية إلى أجمل بقاع مصر التاريخية مثل واحة سيوة الغامضة، الأقصر وأسوان، شواطئ دهب، ومزارات القاهرة والفيوم الخلابة.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-white/10 text-center">
                      <div className="space-y-1">
                        <span className="text-2xl font-black text-[#C69C6D] font-mono block">15+</span>
                        <span className="text-xs text-gray-400 font-bold block">{isAr ? 'عاماً من الخبرة المعتمدة' : 'Years of Experience'}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-2xl font-black text-[#C69C6D] font-mono block">15K+</span>
                        <span className="text-xs text-gray-400 font-bold block">{isAr ? 'مسافر سعيد ومثمن' : 'Happy Travelers'}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-2xl font-black text-[#C69C6D] font-mono block">4.9/5</span>
                        <span className="text-xs text-gray-400 font-bold block">{isAr ? 'تقييم العملاء العام' : 'Guest Rating'}</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <span>🛡️</span> {isAr ? 'الترخيص والاعتماد الحكومي فئة (أ)' : 'Government License & Accreditation'}
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        نحن شركة سياحة مرخصة ومعتمدة كلياً فئة <strong>(أ) Category A</strong> برقم رخصة حكومي <strong>١٢٩٤ (Tourism License #1294)</strong> صادرة من وزارة السياحة والآثار المصرية، وعضو معتمد بالاتحاد المصري للغرف السياحية. نلتزم كلياً بأعلى بروتوكولات الأمان والسلامة VIP وجودة الخدمات والسيارات الحديثة.
                      </p>
                    </div>

                    <div className="p-4 bg-[#07162c] rounded-2xl border border-white/10 space-y-1">
                      <h5 className="font-bold text-xs text-white">📍 فروعنا ومقراتنا الرسمية:</h5>
                      <p className="text-[11px] text-gray-400 leading-relaxed">
                        <strong>الفرع الرئيسي بالقاهرة:</strong> ٢٤ شارع طلعت حرب، وسط البلد، القاهرة، جمهورية مصر العربية.<br />
                        <strong>فرع واحة سيوة:</strong> بجوار فندق شالي القديمة، السوق التجاري، سيوة.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Contact Us Page */}
            {activeTab === 'contact' && (
              <div className="max-w-md mx-auto space-y-6 animate-fade-in text-right" dir="rtl">
                {/* Card container */}
                <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl overflow-hidden shadow-2xl">
                  {/* Header */}
                  <div className="p-6 border-b border-white/10 bg-[#07162c] flex items-center gap-3">
                    <span className="text-2xl">📞</span>
                    <div>
                      <h3 className="font-serif font-black text-base text-white">{isAr ? 'تواصل معنا فورا' : 'CONTACT EL JEWAR'}</h3>
                      <p className="text-[10px] text-gray-400">{isAr ? 'ساعات العمل: متواجدون على مدار ٢٤ ساعة' : 'Available 24/7 for support'}</p>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Fast Direct Action buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <a 
                        href="tel:+201140921512"
                        className="bg-[#07162c] hover:bg-[#C69C6D]/10 border border-white/10 rounded-2xl p-4 text-center transition-all block cursor-pointer"
                      >
                        <span className="text-2xl block mb-1">📞</span>
                        <span className="text-xs font-bold text-white block">{isAr ? 'اتصال مباشر' : 'Direct Call'}</span>
                        <span className="text-[9px] text-gray-400 font-mono block mt-1">+201140921512</span>
                      </a>
                      <a 
                        href="https://wa.me/201140921512" 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-[#07162c] hover:bg-[#C69C6D]/10 border border-white/10 rounded-2xl p-4 text-center transition-all block cursor-pointer"
                      >
                        <span className="text-2xl block mb-1">💬</span>
                        <span className="text-xs font-bold text-[#C69C6D] block">{isAr ? 'واتساب فوري' : 'WhatsApp'}</span>
                        <span className="text-[9px] text-emerald-400 font-bold block mt-1">{isAr ? 'انقر للمحادثة' : 'Chat Live'}</span>
                      </a>
                    </div>

                    {/* Simple Message Form */}
                    <form onSubmit={handleContactSubmit} className="space-y-4 text-right">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'الاسم الكامل' : 'YOUR NAME'}</label>
                        <input 
                          type="text" 
                          placeholder={isAr ? "أحمد محمد" : "Ahmed"}
                          required
                          className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-[#C69C6D]"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'البريد الإلكتروني' : 'EMAIL ADDRESS'}</label>
                        <input 
                          type="email" 
                          placeholder="name@domain.com"
                          required
                          className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono focus:outline-none focus:border-[#C69C6D]"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'رقم الهاتف (اختياري)' : 'PHONE NUMBER'}</label>
                        <input 
                          type="text" 
                          placeholder="+20"
                          className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono focus:outline-none focus:border-[#C69C6D]"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold block">{isAr ? 'رسالتك واستفسارك' : 'YOUR INQUIRY'}</label>
                        <textarea 
                          rows={3}
                          placeholder={isAr ? "أود الاستفسار عن تفاصيل الحجز..." : "Inquiry text"}
                          required
                          className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-[#C69C6D]"
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={sendingContact}
                        className="w-full bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
                      >
                        {sendingContact ? (isAr ? 'جاري الإرسال للتنسيق...' : 'SENDING...') : (isAr ? 'إرسال الرسالة الآن' : 'SEND MESSAGE NOW')}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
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
            <h4 className="text-white font-serif font-bold text-sm tracking-tight">{isAr ? 'الجوار للرحلات - El Jewar tours' : 'El Jewar tours Egypt'}</h4>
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
            <p className="text-white/40 font-mono">support@eljewartours.com</p>
            <p className="text-white/40 font-mono">+20 114 092 1512</p>
          </div>
        </div>

        <div className="max-w-7xl w-full mx-auto pt-6 flex flex-col sm:flex-row justify-between items-center text-white/30 font-mono text-[10px]">
          <span>&copy; {new Date().getFullYear()} El Jewar tours Egypt. All Ancient Heritage Reserved.</span>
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

      {/* 1. FLIGHTS SEARCH & BOOKING MODAL */}
      {showFlightsModal && (
        <div className="fixed inset-0 z-50 bg-[#030e1e]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl animate-scale-in my-8">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#07162c]">
              <div className="flex items-center gap-2 text-[#C69C6D]">
                <span className="text-xl">✈️</span>
                <h3 className="font-cinzel font-black text-sm sm:text-base tracking-widest text-white uppercase">
                  {isAr ? 'حجوزات الطيران الفاخرة' : 'PREMIUM FLIGHT RESERVATIONS'}
                </h3>
              </div>
              <button 
                onClick={() => { setShowFlightsModal(false); setFlightResults([]); }} 
                className="text-gray-400 hover:text-white text-lg cursor-pointer bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              >
                &times;
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Search Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end" dir={isRtl ? 'rtl' : 'ltr'}>
                <div className="space-y-1 text-right">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">
                    {isAr ? 'من (الإقلاع)' : 'FROM (DEPARTURE)'}
                  </label>
                  <select 
                    value={flightFrom} 
                    onChange={(e) => setFlightFrom(e.target.value)}
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D]"
                  >
                    <option value="Cairo">{isAr ? 'مطار القاهرة الدولي (CAI)' : 'Cairo Intl (CAI)'}</option>
                    <option value="Alexandria">{isAr ? 'مطار برج العرب (HBE)' : 'Alexandria (HBE)'}</option>
                    <option value="Sharm">{isAr ? 'مطار شرم الشيخ (SSH)' : 'Sharm El Sheikh (SSH)'}</option>
                    <option value="Hurghada">{isAr ? 'مطار الغردقة (HRG)' : 'Hurghada (HRG)'}</option>
                  </select>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">
                    {isAr ? 'إلى (الوجهة)' : 'TO (DESTINATION)'}
                  </label>
                  <select 
                    value={flightTo} 
                    onChange={(e) => setFlightTo(e.target.value)}
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D]"
                  >
                    <option value="Luxor">{isAr ? 'مطار الأقصر الدولي (LXR)' : 'Luxor Intl (LXR)'}</option>
                    <option value="Aswan">{isAr ? 'مطار أسوان الدولي (ASW)' : 'Aswan Intl (ASW)'}</option>
                    <option value="Siwa">{isAr ? 'مطار مرسى مطروح / سيوة' : 'Marsa Matruh (MUH)'}</option>
                    <option value="Cairo">{isAr ? 'مطار القاهرة الدولي (CAI)' : 'Cairo Intl (CAI)'}</option>
                  </select>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">
                    {isAr ? 'تاريخ السفر' : 'DEPART DATE'}
                  </label>
                  <input 
                    type="date" 
                    value={flightDate} 
                    onChange={(e) => setFlightDate(e.target.value)}
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2 text-xs outline-none focus:border-[#C69C6D]"
                  />
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">
                    {isAr ? 'درجة السفر' : 'CABIN CLASS'}
                  </label>
                  <select 
                    value={flightClass} 
                    onChange={(e) => setFlightClass(e.target.value)}
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2.5 text-xs outline-none focus:border-[#C69C6D]"
                  >
                    <option value="economy">{isAr ? 'الدرجة الاقتصادية' : 'Economy Class'}</option>
                    <option value="business">{isAr ? 'درجة رجال الأعمال 👑' : 'Business Class 👑'}</option>
                    <option value="first">{isAr ? 'الدرجة الأولى الملكية' : 'First VIP Royal'}</option>
                  </select>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">
                    {isAr ? 'المسافرين' : 'PASSENGERS'}
                  </label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10"
                    value={flightPassengers} 
                    onChange={(e) => setFlightPassengers(Number(e.target.value))}
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl p-2 text-xs outline-none focus:border-[#C69C6D] font-mono text-center"
                  />
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => {
                    setSearchingFlights(true);
                    setFlightResults([]);
                    setTimeout(() => {
                      setSearchingFlights(false);
                      const basePriceUSD = flightClass === 'first' ? 380 : flightClass === 'business' ? 180 : 75;
                      const multiplier = flightFrom === flightTo ? 0.5 : 1.2;
                      const calculatedPrice = basePriceUSD * multiplier;
                      
                      setFlightResults([
                        {
                          id: 'f-1',
                          airline: 'EgyptAir',
                          logo: '🇪🇬',
                          flightNo: 'MS-242',
                          departure: '08:30 AM',
                          arrival: '09:40 AM',
                          duration: '1h 10m',
                          price: calculatedPrice,
                          stops: isAr ? 'مباشر' : 'Non-stop',
                          class: flightClass
                        },
                        {
                          id: 'f-2',
                          airline: 'Nile Air',
                          logo: '⛵',
                          flightNo: 'NP-114',
                          departure: '02:15 PM',
                          arrival: '03:25 PM',
                          duration: '1h 10m',
                          price: calculatedPrice * 0.85,
                          stops: isAr ? 'مباشر' : 'Non-stop',
                          class: flightClass
                        },
                        {
                          id: 'f-3',
                          airline: 'El Jewar Private Jet',
                          logo: '👑',
                          flightNo: 'EJ-VIP',
                          departure: 'حسب اختيارك',
                          arrival: 'مرن كلياً',
                          duration: '55m',
                          price: calculatedPrice * 8,
                          stops: isAr ? 'خاص ومباشر' : 'Private Charter',
                          class: 'VIP Royal Custom'
                        }
                      ]);
                      showToast(isAr ? 'تم العثور على ٣ رحلات متاحة!' : 'Found 3 available flights!', 'success');
                    }, 1200);
                  }}
                  className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] font-black uppercase tracking-widest text-xs px-8 py-3 rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{isAr ? 'البحث عن رحلات الطيران الفاخرة' : 'SEARCH FLIGHT OPTIONS'}</span>
                </button>
              </div>

              {/* Search Results */}
              {searchingFlights && (
                <div className="py-12 text-center space-y-4">
                  <div className="w-10 h-10 border-4 border-[#C69C6D] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-mono text-gray-400 uppercase tracking-widest animate-pulse">
                    {isAr ? 'جاري الاستعلام عن الأسعار والمقاعد...' : 'Retrieving airfares and live availability...'}
                  </p>
                </div>
              )}

              {flightResults.length > 0 && (
                <div className="space-y-4 pt-4 animate-fade-in">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 text-right">
                    {isAr ? 'الرحلات المتاحة ومواعيد السفر:' : 'Available live flight options:'}
                  </h4>
                  
                  <div className="space-y-3">
                    {flightResults.map((flight) => {
                      const finalPrice = selectedCurrency === 'EGP' ? flight.price * 50 : flight.price;
                      return (
                        <div 
                          key={flight.id}
                          className="bg-[#07162c] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-center gap-4 hover:border-[#C69C6D]/40 transition-colors"
                          dir={isRtl ? 'rtl' : 'ltr'}
                        >
                          {/* Airline Info */}
                          <div className="flex items-center gap-3 w-full md:w-1/4">
                            <span className="text-2xl">{flight.logo}</span>
                            <div className="text-right">
                              <h5 className="font-bold text-sm text-white">{flight.airline}</h5>
                              <span className="text-[10px] font-mono text-gray-400">{flight.flightNo} • <span className="uppercase">{flight.class}</span></span>
                            </div>
                          </div>

                          {/* Times & Stops */}
                          <div className="flex items-center justify-between md:justify-center gap-6 flex-1 w-full text-center">
                            <div>
                              <div className="text-sm font-bold text-white">{flight.departure}</div>
                              <span className="text-[10px] text-gray-400">{flightFrom}</span>
                            </div>
                            
                            <div className="flex-1 max-w-[100px] relative">
                              <span className="text-[9px] text-gray-400 block pb-1">{flight.duration}</span>
                              <div className="h-[2px] bg-white/20 relative">
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#C69C6D]" />
                              </div>
                              <span className="text-[9px] text-emerald-400 font-bold block pt-1">{flight.stops}</span>
                            </div>

                            <div>
                              <div className="text-sm font-bold text-white">{flight.arrival}</div>
                              <span className="text-[10px] text-gray-400">{flightTo}</span>
                            </div>
                          </div>

                          {/* Pricing & Booking */}
                          <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-1/3 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                            <div className="text-right">
                              <span className="text-[9px] text-gray-400 block">{isAr ? 'السعر للفرد:' : 'Price per seat:'}</span>
                              <span className="text-base font-black text-[#C69C6D] font-mono">{formatPrice(finalPrice)}</span>
                            </div>
                            <button
                              onClick={() => {
                                const title = `✈️ Flight: ${flightFrom} to ${flightTo} (${flight.airline} ${flight.flightNo} - ${flight.class})`;
                                handleBookFlightSubmit(title, finalPrice, flightPassengers, flightDate);
                              }}
                              className="bg-white/5 hover:bg-[#C69C6D] text-[#C69C6D] hover:text-[#030e1e] font-extrabold uppercase tracking-widest text-[10px] px-4 py-2.5 rounded-xl transition-all border border-[#C69C6D]/35 cursor-pointer"
                            >
                              {isAr ? 'طلب الحجز والتذاكر' : 'REQUEST BOOKING'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. VISA SERVICES & ENTRY ASSISTANCE MODAL */}
      {showVisaModal && (
        <div className="fixed inset-0 z-50 bg-[#030e1e]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-scale-in my-8">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#07162c]">
              <div className="flex items-center gap-2 text-[#C69C6D]">
                <span className="text-xl">🛂</span>
                <h3 className="font-cinzel font-black text-sm sm:text-base tracking-widest text-white uppercase">
                  {isAr ? 'بوابة تأشيرات الدخول لمصر' : 'EGYPT ENTRY VISA PORTAL'}
                </h3>
              </div>
              <button 
                onClick={() => setShowVisaModal(false)} 
                className="text-gray-400 hover:text-white text-lg cursor-pointer bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              >
                &times;
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-white/10 bg-[#07162c]/50 text-xs font-bold tracking-wider" dir={isRtl ? 'rtl' : 'ltr'}>
              <button 
                onClick={() => setVisaTab('info')}
                className={`flex-1 py-4 text-center cursor-pointer transition-all ${visaTab === 'info' ? 'border-b-2 border-[#C69C6D] text-[#C69C6D] bg-[#030e1e]/40' : 'text-gray-400 hover:text-white'}`}
              >
                {isAr ? 'ℹ️ شروط وتفاصيل التأشيرة' : 'ℹ️ VISA DETAILS & LAWS'}
              </button>
              <button 
                onClick={() => setVisaTab('apply')}
                className={`flex-1 py-4 text-center cursor-pointer transition-all ${visaTab === 'apply' ? 'border-b-2 border-[#C69C6D] text-[#C69C6D] bg-[#030e1e]/40' : 'text-gray-400 hover:text-white'}`}
              >
                {isAr ? '📝 طلب خدمة التسهيل والمرافقة الفورية' : '📝 APPLY FOR VISA ASSIST'}
              </button>
            </div>

            <div className="p-6">
              {visaTab === 'info' ? (
                <div className="space-y-6 text-right text-xs leading-relaxed text-gray-300 font-sans" dir="rtl">
                  <div className="space-y-2">
                    <h4 className="text-white text-sm font-bold flex items-center gap-1">
                      <span className="text-amber-500">📌</span> تأشيرة الدخول السياحية عند الوصول
                    </h4>
                    <p>
                      تُمنح تأشيرة السياحة بمنافذ الوصول والمطارات بجمهورية مصر العربية لأكثر من ٧٨ جنسية مختلفة (تشمل مواطني الولايات المتحدة، الاتحاد الأوروبي، كندا، الخليج العربي، وغيرها) مقابل رسم مالي موحد بقيمة <span className="text-white font-mono font-bold">$25</span> أمريكي فقط يُدفع نقداً بالبنك داخل صالة الوصول بالمطار.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-white text-sm font-bold flex items-center gap-1">
                      <span className="text-amber-500">👑</span> خدمات الاستقبال وتسهيل الدخول من الجوار للرحلات
                    </h4>
                    <p>
                      لتجنب طوابير الانتظار الطويلة وتسهيل إجراءات استلام الحقائب والدخول، توفر "الجوار للرحلات" باقة VIP متميزة تشمل:
                    </p>
                    <ul className="list-disc list-inside space-y-1.5 text-gray-400 pr-2">
                      <li>استقبال العميل بالاسم قبل الجوازات مباشرة بواسطة مندوبنا المرخص.</li>
                      <li>شراء وتسليم ملصق التأشيرة الحكومي نيابة عنك دون الوقوف بالصف.</li>
                      <li>مرافقة فورية وسريعة عبر بوابات المسار الدبلوماسي VIP.</li>
                      <li>تنسيق استلام الحقائب وتوصيلك لسيارة الليموزين الفاخرة مباشرة.</li>
                    </ul>
                  </div>

                  <div className="bg-[#07162c] p-4 rounded-xl border border-white/5 flex items-center gap-3">
                    <span className="text-2xl">⚡</span>
                    <p className="text-[11px] text-gray-400">
                      ملاحظة: يتعين أن يكون جواز السفر صالحاً لمدة لا تقل عن ٦ أشهر من تاريخ الوصول المتوقع للأراضي المصرية.
                    </p>
                  </div>

                  <div className="flex justify-center pt-4">
                    <button 
                      onClick={() => setVisaTab('apply')}
                      className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] px-6 py-2.5 rounded-xl font-bold uppercase text-[11px] tracking-wider transition-all"
                    >
                      {isAr ? 'التقديم لطلب الخدمة الآن ➔' : 'APPLY FOR SERVICES NOW ➔'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookVisaSubmit} className="space-y-4 text-right font-sans" dir="rtl">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">الاسم الكامل كما هو بجواز السفر</label>
                    <input 
                      type="text" 
                      placeholder="John Doe" 
                      required
                      className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#C69C6D]"
                      value={visaName}
                      onChange={(e) => setVisaName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">الجنسية</label>
                      <select 
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#C69C6D]"
                        value={visaNationality}
                        onChange={(e) => setVisaNationality(e.target.value)}
                      >
                        <option value="United States">United States (أمريكا)</option>
                        <option value="United Kingdom">United Kingdom (بريطانيا)</option>
                        <option value="Canada">Canada (كندا)</option>
                        <option value="Germany">Germany (ألمانيا)</option>
                        <option value="Saudi Arabia">Saudi Arabia (السعودية)</option>
                        <option value="UAE">UAE (الإمارات)</option>
                        <option value="Kuwait">Kuwait (الكويت)</option>
                        <option value="Other">Other Nationality (أخرى)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">رقم جواز السفر</label>
                      <input 
                        type="text" 
                        placeholder="A12345678" 
                        required
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono font-semibold focus:outline-none focus:border-[#C69C6D]"
                        value={visaPassport}
                        onChange={(e) => setVisaPassport(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">تاريخ الوصول المتوقع</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2 px-4 text-xs font-semibold focus:outline-none focus:border-[#C69C6D]"
                        value={visaArrivalDate}
                        onChange={(e) => setVisaArrivalDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">نوع باقة الاستقبال والتسهيل</label>
                      <select 
                        className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#C69C6D]"
                        value={visaType}
                        onChange={(e) => setVisaType(e.target.value)}
                      >
                        <option value="standard">التأشيرة القياسية فقط ($45)</option>
                        <option value="vip_fast_track">الاستقبال السريع بالمطار + التأشيرة ($85)</option>
                        <option value="limo_royal">الاستقبال الملكي بمرافقة سيارة ليموزين ($190)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 bg-[#07162c] rounded-xl border border-white/10 flex justify-between items-center">
                    <div>
                      <span className="text-gray-400 text-[10px] block font-bold">إجمالي تكلفة الخدمة:</span>
                      <span className="text-[#C69C6D] text-lg font-black font-mono">
                        {formatPrice(selectedCurrency === 'EGP' ? (visaType === 'vip_fast_track' ? 85 : visaType === 'limo_royal' ? 190 : 45) * 50 : (visaType === 'vip_fast_track' ? 85 : visaType === 'limo_royal' ? 190 : 45))}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 max-w-[240px] leading-relaxed text-right">
                      * السعر شامل الرسوم الحكومية للتأشيرة وقدرها ٢٥ دولار أمريكي وأتعاب المندوب بالكامل.
                    </p>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] py-3.5 rounded-xl text-xs uppercase tracking-widest font-black transition-all"
                  >
                    تقديم الطلب وتأكيد الحجز الفوري ✈️
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. ABOUT US (من نحن) MODAL */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 bg-[#030e1e]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-scale-in my-8" dir="rtl">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#07162c]">
              <div className="flex items-center gap-2 text-[#C69C6D]">
                <span className="text-xl">👑</span>
                <h3 className="font-cinzel font-black text-sm sm:text-base tracking-widest text-white uppercase">
                  تاريخ الجوار للرحلات - El Jewar tours
                </h3>
              </div>
              <button 
                onClick={() => setShowAboutModal(false)} 
                className="text-gray-400 hover:text-white text-lg cursor-pointer bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              >
                &times;
              </button>
            </div>

            <div className="p-6 space-y-6 text-right font-sans text-xs sm:text-sm text-gray-300 leading-relaxed">
              <div className="space-y-3">
                <h4 className="text-base font-cinzel font-black text-white text-[#C69C6D]">
                  من نحن؟ ريادتنا في السياحة الفاخرة بمصر
                </h4>
                <p>
                  تأسست شركة <strong>الجوار للرحلات السياحية (El Jewar tours Egypt)</strong> لتكون البوابة والوجهة الرائدة لتصميم البرامج وتيسير الرحلات العائلية والخاصة بجمهورية مصر العربية. على مدار أكثر من ١٥ عاماً من الخبرة والامتياز، تخصصنا في توفير رحلات حصرية إلى أجمل بقاع مصر التاريخية مثل واحة سيوة الغامضة، الأقصر وأسوان، شواطئ دهب، ومزارات القاهرة والفيوم الخلابة.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/10 text-center">
                <div>
                  <span className="text-lg sm:text-2xl font-black text-[#C69C6D] font-mono block">15+</span>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">عاماً من الخبرة</span>
                </div>
                <div>
                  <span className="text-lg sm:text-2xl font-black text-[#C69C6D] font-mono block">15K+</span>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">مسافر سعيد</span>
                </div>
                <div>
                  <span className="text-lg sm:text-2xl font-black text-[#C69C6D] font-mono block">4.9/5</span>
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">تقييم العملاء</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-base font-bold text-white flex items-center gap-1.5">
                  🛡️ الترخيص والاعتماد الحكومي
                </h4>
                <p>
                  نحن شركة سياحة مرخصة ومعتمدة كلياً فئة <strong>(أ) Category A</strong> برقم رخصة حكومي <strong>١٢٩٤ (Tourism License #1294)</strong> صادرة من وزارة السياحة والآثار المصرية، وعضو معتمد بالاتحاد المصري للغرف السياحية. نلتزم كلياً بأعلى بروتوكولات الأمان والسلامة VIP وجودة الخدمات والسيارات الحديثة.
                </p>
              </div>

              <div className="p-4 bg-[#07162c] rounded-2xl border border-white/15">
                <h5 className="font-bold text-xs text-white mb-1">📍 فروعنا ومقراتنا الرسمية:</h5>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  الفرع الرئيسي: ٢٤ شارع طلعت حرب، وسط البلد، القاهرة، جمهورية مصر العربية.<br />
                  فرع واحة سيوة: بجوار فندق شالي القديمة، السوق التجاري، سيوة.
                </p>
              </div>

              <div className="flex justify-center pt-2">
                <button 
                  onClick={() => setShowAboutModal(false)}
                  className="bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] font-black text-xs uppercase tracking-widest px-8 py-3 rounded-xl transition-all"
                >
                  أهلاً بكم في مصر 🇪🇬
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CONTACT US (اتصل بنا) MODAL */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 bg-[#030e1e]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-scale-in my-8" dir="rtl">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#07162c]">
              <div className="flex items-center gap-2 text-[#C69C6D]">
                <span className="text-xl">📞</span>
                <h3 className="font-cinzel font-black text-sm tracking-widest text-white uppercase">
                  تواصل معنا فورا
                </h3>
              </div>
              <button 
                onClick={() => setShowContactModal(false)} 
                className="text-gray-400 hover:text-white text-lg cursor-pointer bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              >
                &times;
              </button>
            </div>

            <div className="p-6">
              {/* Direct Quick Actions */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <a 
                  href="tel:+201140921512"
                  className="bg-[#07162c] hover:bg-white/5 border border-white/10 rounded-2xl p-4 text-center transition-all block cursor-pointer"
                >
                  <span className="text-2xl block mb-1">📞</span>
                  <span className="text-xs font-bold text-white block">اتصال مباشر</span>
                  <span className="text-[10px] text-gray-400 font-mono">+201140921512</span>
                </a>
                <a 
                  href="https://wa.me/201140921512" 
                  target="_blank" 
                  rel="noreferrer"
                  className="bg-[#07162c] hover:bg-white/5 border border-white/10 rounded-2xl p-4 text-center transition-all block cursor-pointer"
                >
                  <span className="text-2xl block mb-1">💬</span>
                  <span className="text-xs font-bold text-[#C69C6D] block">واتساب فوري</span>
                  <span className="text-[10px] text-emerald-400 font-mono">انقر للمحادثة</span>
                </a>
              </div>

              {/* Message form */}
              <form onSubmit={handleContactSubmit} className="space-y-4 font-sans text-right">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">الاسم الكامل</label>
                  <input 
                    type="text" 
                    placeholder="أحمد محمد"
                    required
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-[#C69C6D]"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    placeholder="name@domain.com"
                    required
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono focus:outline-none focus:border-[#C69C6D]"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">رقم الهاتف (اختياري)</label>
                  <input 
                    type="text" 
                    placeholder="+20"
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs font-mono focus:outline-none focus:border-[#C69C6D]"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-[#C69C6D] font-bold">رسالتك واستفسارك</label>
                  <textarea 
                    rows={3}
                    placeholder="أود الاستفسار عن رحلة سيوة الخاصة..."
                    required
                    className="w-full bg-[#07162c] border border-white/20 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none focus:border-[#C69C6D]"
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                  />
                </div>

                <button 
                  type="submit"
                  disabled={sendingContact}
                  className="w-full bg-[#C69C6D] hover:bg-[#E5B582] text-[#030e1e] py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                  {sendingContact ? 'جاري الإرسال للتنسيق...' : 'إرسال الرسالة الآن'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. PARTNER HOTELS SHOWCASE MODAL */}
      {partnerHotelsModal && (
        <div className="fixed inset-0 z-50 bg-[#030e1e]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#030e1e] border border-[#C69C6D]/30 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl animate-scale-in my-8">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#07162c]">
              <div className="flex items-center gap-2 text-[#C69C6D]">
                <span className="text-xl">🏨</span>
                <h3 className="font-cinzel font-black text-sm sm:text-base tracking-widest text-white uppercase">
                  {isAr ? 'فنادق ومنتجعات الجوار الشريكة الفاخرة' : 'EL JEWAR PARTNER HOTELS'}
                </h3>
              </div>
              <button 
                onClick={() => setPartnerHotelsModal(false)} 
                className="text-gray-400 hover:text-white text-lg cursor-pointer bg-white/5 hover:bg-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-all"
              >
                &times;
              </button>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-xs text-gray-400 leading-relaxed text-center max-w-2xl mx-auto">
                {isAr 
                  ? 'بصفتنا وكلاء مرخصين ومتميزين، نوفر لعملائنا غرفاً وملاحق فندقية حصرية وأسعار مفضلة لا تتوفر عبر منصات الحجز العامة، شاملة الإفطار والضرائب والخدمة والإنترنت المجاني فائق السرعة.'
                  : 'As premium licensed agents, we offer handpicked 5-star historic hotels with bespoke privileges: complimentary room upgrades, gourmet breakfasts, and direct, secure reservation routing.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Winter Palace Luxor',
                    nameAr: 'قصر الشتاء التاريخي بالأقصر',
                    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400',
                    location: 'Luxor (الأقصر)',
                    highlights: '👑 Royal Victorian Suite • 5.0 ★',
                    priceUSD: 140
                  },
                  {
                    name: 'Legend Old Cataract',
                    nameAr: 'أولد كاتاراكت الأسطوري بأسوان',
                    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=400',
                    location: 'Aswan (أسوان)',
                    highlights: '⛵ Historic Nile View • 5.0 ★',
                    priceUSD: 210
                  },
                  {
                    name: 'Marriott Mena House',
                    nameAr: 'مينا هاوس الهرم بالقاهرة',
                    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=400',
                    location: 'Cairo (القاهرة)',
                    highlights: '🔺 Pyramids Facing Balcony • 5.0 ★',
                    priceUSD: 180
                  },
                  {
                    name: 'Adrere Amellal Eco-Lodge',
                    nameAr: 'أدرير أملال البيئي بسيوة',
                    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=400',
                    location: 'Siwa (سيوة)',
                    highlights: '🕯️ Candlelit Salt Lodge • Unique Luxury',
                    priceUSD: 160
                  },
                  {
                    name: 'Four Seasons Nile Plaza',
                    nameAr: 'فور سيزونز نايل بلازا القاهرة',
                    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=400',
                    location: 'Cairo (القاهرة)',
                    highlights: '🏙️ Skyline Nile Panorama • 5.0 ★',
                    priceUSD: 240
                  }
                ].map((hotel, index) => {
                  const finalPrice = selectedCurrency === 'EGP' ? hotel.priceUSD * 50 : hotel.priceUSD;
                  return (
                    <div key={index} className="bg-[#07162c] border border-white/10 rounded-2xl overflow-hidden hover:border-[#C69C6D]/40 transition-colors flex flex-col justify-between">
                      <div className="h-36 overflow-hidden relative">
                        <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                        <div className="absolute top-2 right-2 bg-[#C69C6D] text-[#030e1e] text-[8px] font-bold px-2 py-0.5 rounded font-mono uppercase">
                          {hotel.location}
                        </div>
                      </div>
                      
                      <div className="p-4 space-y-2 text-right flex-1" dir="rtl">
                        <h4 className="text-xs font-black text-white">{isAr ? hotel.nameAr : hotel.name}</h4>
                        <p className="text-[10px] text-[#C69C6D] font-mono font-bold leading-none">{hotel.highlights}</p>
                        <div className="pt-2 flex justify-between items-center border-t border-white/5">
                          <span className="text-[10px] text-gray-400">{isAr ? 'سعر الليلة من:' : 'Rate / night from:'}</span>
                          <span className="text-xs font-black text-[#C69C6D] font-mono">{formatPrice(finalPrice)}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleBookHotelSubmit(hotel.name, finalPrice)}
                        className="w-full bg-white/5 hover:bg-[#C69C6D] text-[#C69C6D] hover:text-[#030e1e] py-2.5 text-[10px] font-bold transition-all border-t border-white/10 cursor-pointer"
                      >
                        {isAr ? 'حجز الغرفة عبر الجوار' : 'BOOK ROOM VIA AGENT'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
    </HelmetProvider>
  );
}
