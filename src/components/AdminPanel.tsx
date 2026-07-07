import React, { useState } from 'react';
import { 
  Shield, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Plus, 
  Trash2, 
  CheckCircle, 
  X, 
  Eye, 
  FileText, 
  Download,
  Edit,
  Save,
  Star,
  Map,
  BookOpen,
  Calendar,
  Lock,
  PlusCircle,
  Activity,
  Image as ImageIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { Trip, Booking, User, Review } from '../types/tourism';

interface AdminPanelProps {
  trips: Trip[];
  bookings: Booking[];
  users: User[];
  reviews: Review[];
  onCreateTrip: (newTrip: any) => Promise<void>;
  onUpdateTrip: (tripId: string, updatedPayload: any) => Promise<void>;
  onVerifyBooking: (bookingId: string, status: 'confirmed' | 'cancelled') => Promise<void>;
  onDeleteTrip: (tripId: string) => Promise<void>;
  onCreateUser: (userPayload: any) => Promise<void>;
  onUpdateUser: (userId: string, updatedPayload: any) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  onUpdateBooking: (bookingId: string, updatedPayload: any) => Promise<void>;
  onDeleteBooking: (bookingId: string) => Promise<void>;
  onUpdateReview: (reviewId: string, updatedPayload: any) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminPanel({ 
  trips, 
  bookings, 
  users = [],
  reviews = [],
  onCreateTrip, 
  onUpdateTrip,
  onVerifyBooking, 
  onDeleteTrip,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onUpdateBooking,
  onDeleteBooking,
  onUpdateReview,
  onDeleteReview,
  showToast 
}: AdminPanelProps) {

  // Selected administrative sub-tab
  // 'analytics' | 'trips' | 'users' | 'bookings' | 'reviews'
  const [adminTab, setAdminTab] = useState<'analytics' | 'trips' | 'users' | 'bookings' | 'reviews'>('analytics');

  // Multi-lingual display helper
  const [adminLang, setAdminLang] = useState<'ar' | 'en'>('ar');

  // --- NEW TRIP FORM STATE ---
  const [newTripForm, setNewTripForm] = useState({
    title: '',
    description: '',
    startLocation: 'Cairo',
    destination: 'Luxor',
    duration: '3 Days / 2 Nights',
    pricePerSeat: 1500,
    totalSeats: 20,
    itineraryRaw: 'Day 1: Arrival & Hotel Check-in\nDay 2: Historic Tour\nDay 3: Return trip',
    imagesRaw: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600',
    datesRaw: '2026-07-15, 2026-08-01'
  });
  const [submittingTrip, setSubmittingTrip] = useState(false);

  // --- EDIT TRIP MODAL STATE ---
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editTripForm, setEditTripForm] = useState({
    title: '',
    description: '',
    startLocation: '',
    destination: '',
    duration: '',
    pricePerSeat: 0,
    totalSeats: 0,
    availableSeats: 0,
    itineraryRaw: '',
    imagesRaw: '',
    datesRaw: ''
  });

  // --- EDIT USER MODAL STATE ---
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserForm, setEditUserForm] = useState({
    name: '',
    email: '',
    role: 'customer' as 'customer' | 'admin',
    phone: '',
    password: ''
  });

  // --- CREATE USER STATE ---
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    role: 'customer' as 'customer' | 'admin',
    phone: '',
    password: 'password123'
  });

  // --- EDIT BOOKING MODAL STATE ---
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editBookingForm, setEditBookingForm] = useState({
    userName: '',
    userPhone: '',
    userEmail: '',
    travelDate: '',
    seatsBooked: 1,
    totalPrice: 0,
    status: 'pending' as 'pending' | 'confirmed' | 'cancelled'
  });

  // --- EDIT REVIEW MODAL STATE ---
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editReviewForm, setEditReviewForm] = useState({
    userName: '',
    comment: '',
    rating: 5,
    sentiment: 'positive' as 'positive' | 'neutral' | 'negative'
  });

  const [showReceiptPreview, setShowReceiptPreview] = useState<string | null>(null);

  // Submit new trip
  const handleCreateTripSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripForm.title.trim() || !newTripForm.description.trim()) {
      showToast(adminLang === 'ar' ? 'الرجاء تعبئة اسم الرحلة ووصفها بشكل كامل' : 'Please fill out the trip title and description fully', 'error');
      return;
    }

    setSubmittingTrip(true);
    try {
      const itinerary = newTripForm.itineraryRaw.split('\n').filter(line => line.trim());
      const dates = newTripForm.datesRaw.split(',').map(d => d.trim()).filter(d => d);
      const images = newTripForm.imagesRaw.split(',').map(img => img.trim()).filter(img => img);

      const tripPayload = {
        title: newTripForm.title,
        type: 'public',
        description: newTripForm.description,
        startLocation: newTripForm.startLocation,
        destination: newTripForm.destination,
        duration: newTripForm.duration,
        pricePerSeat: Number(newTripForm.pricePerSeat),
        totalSeats: Number(newTripForm.totalSeats),
        availableSeats: Number(newTripForm.totalSeats),
        images: images.length > 0 ? images : undefined,
        itinerary,
        dates
      };

      await onCreateTrip(tripPayload);
      
      setNewTripForm({
        title: '',
        description: '',
        startLocation: 'Cairo',
        destination: 'Luxor',
        duration: '3 Days / 2 Nights',
        pricePerSeat: 1500,
        totalSeats: 20,
        itineraryRaw: 'Day 1: Arrival & Hotel Check-in\nDay 2: Historic Tour\nDay 3: Return trip',
        imagesRaw: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600',
        datesRaw: '2026-07-15, 2026-08-01'
      });
    } catch (err) {
      showToast(adminLang === 'ar' ? 'خطأ أثناء إنشاء الرحلة العامة الجديدة' : 'Error creating new trip', 'error');
    } finally {
      setSubmittingTrip(false);
    }
  };

  // Open Edit Trip Modal
  const startEditingTrip = (trip: Trip) => {
    setEditingTripId(trip.id);
    setEditTripForm({
      title: trip.title,
      description: trip.description,
      startLocation: trip.startLocation,
      destination: trip.destination,
      duration: trip.duration,
      pricePerSeat: trip.pricePerSeat,
      totalSeats: trip.totalSeats || 20,
      availableSeats: trip.availableSeats || 20,
      itineraryRaw: (trip.itinerary || []).join('\n'),
      imagesRaw: (trip.images || []).join(', '),
      datesRaw: (trip.dates || []).join(', ')
    });
  };

  // Submit Edit Trip
  const handleUpdateTripSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTripId) return;

    try {
      const itinerary = editTripForm.itineraryRaw.split('\n').filter(line => line.trim());
      const dates = editTripForm.datesRaw.split(',').map(d => d.trim()).filter(d => d);
      const images = editTripForm.imagesRaw.split(',').map(img => img.trim()).filter(img => img);

      const updatedPayload = {
        title: editTripForm.title,
        description: editTripForm.description,
        startLocation: editTripForm.startLocation,
        destination: editTripForm.destination,
        duration: editTripForm.duration,
        pricePerSeat: Number(editTripForm.pricePerSeat),
        totalSeats: Number(editTripForm.totalSeats),
        availableSeats: Number(editTripForm.availableSeats),
        itinerary,
        dates,
        images
      };

      await onUpdateTrip(editingTripId, updatedPayload);
      setEditingTripId(null);
    } catch (err) {
      showToast('Error editing trip', 'error');
    }
  };

  // Create User
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) {
      showToast('الرجاء كتابة اسم المستخدم والبريد الإلكتروني', 'error');
      return;
    }
    try {
      await onCreateUser(newUserForm);
      setShowCreateUserModal(false);
      setNewUserForm({
        name: '',
        email: '',
        role: 'customer',
        phone: '',
        password: 'password123'
      });
    } catch (err) {
      showToast('Error creating user', 'error');
    }
  };

  // Open Edit User
  const startEditingUser = (user: User) => {
    setEditingUserId(user.id);
    setEditUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      password: '' // blank unless change requested
    });
  };

  // Submit Edit User
  const handleUpdateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;
    try {
      const payload: any = {
        name: editUserForm.name,
        email: editUserForm.email,
        role: editUserForm.role,
        phone: editUserForm.phone
      };
      if (editUserForm.password.trim()) {
        payload.password = editUserForm.password;
      }
      await onUpdateUser(editingUserId, payload);
      setEditingUserId(null);
    } catch (err) {
      showToast('Error updating user', 'error');
    }
  };

  // Open Edit Booking
  const startEditingBooking = (booking: Booking) => {
    setEditingBookingId(booking.id);
    setEditBookingForm({
      userName: booking.userName,
      userPhone: booking.userPhone,
      userEmail: booking.userEmail,
      travelDate: booking.travelDate,
      seatsBooked: booking.seatsBooked || 1,
      totalPrice: booking.totalPrice,
      status: booking.status
    });
  };

  // Submit Edit Booking
  const handleUpdateBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBookingId) return;
    try {
      await onUpdateBooking(editingBookingId, editBookingForm);
      setEditingBookingId(null);
    } catch (err) {
      showToast('Error updating booking', 'error');
    }
  };

  // Open Edit Review
  const startEditingReview = (review: Review) => {
    setEditingReviewId(review.id);
    setEditReviewForm({
      userName: review.userName,
      comment: review.comment,
      rating: review.rating,
      sentiment: review.sentiment || 'positive'
    });
  };

  // Submit Edit Review
  const handleUpdateReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReviewId) return;
    try {
      await onUpdateReview(editingReviewId, editReviewForm);
      setEditingReviewId(null);
    } catch (err) {
      showToast('Error updating review', 'error');
    }
  };

  // Financial Metrics calculations
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const pendingRevenue = bookings.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.totalPrice, 0);
  const totalSeatsSold = confirmedBookings.reduce((sum, b) => sum + (b.seatsBooked || 1), 0);

  // Daily aggregate
  const dailyDataMap: { [date: string]: number } = {};
  const monthlyDataMap: { [month: string]: { revenue: number; volume: number; seats: number } } = {};

  confirmedBookings.forEach(b => {
    const rawDate = b.bookingDate || new Date().toISOString();
    const dateStr = rawDate.split('T')[0];
    dailyDataMap[dateStr] = (dailyDataMap[dateStr] || 0) + b.totalPrice;

    const monthStr = dateStr.substring(0, 7); // YYYY-MM
    if (!monthlyDataMap[monthStr]) {
      monthlyDataMap[monthStr] = { revenue: 0, volume: 0, seats: 0 };
    }
    monthlyDataMap[monthStr].revenue += b.totalPrice;
    monthlyDataMap[monthStr].volume += 1;
    monthlyDataMap[monthStr].seats += (b.seatsBooked || 1);
  });

  const dailyChartData = Object.keys(dailyDataMap)
    .sort()
    .map(date => {
      const parts = date.split('-');
      const formattedLabel = parts.length === 3 ? `${parts[1]}-${parts[2]}` : date;
      return {
        date: formattedLabel,
        fullDate: date,
        revenue: dailyDataMap[date]
      };
    });

  const monthlyChartData = Object.keys(monthlyDataMap)
    .sort()
    .map(month => {
      const [year, monthNum] = month.split('-');
      const monthNamesAr = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
      ];
      const monthIndex = parseInt(monthNum, 10) - 1;
      const labelAr = monthIndex >= 0 && monthIndex < 12 ? `${monthNamesAr[monthIndex]} ${year}` : month;
      return {
        month: labelAr,
        revenue: monthlyDataMap[month].revenue,
        volume: monthlyDataMap[month].volume,
        seats: monthlyDataMap[month].seats
      };
    });

  const handleExportDailyCSV = () => {
    if (dailyChartData.length === 0) {
      showToast(adminLang === 'ar' ? 'لا توجد بيانات إيرادات يومية لتصديرها حالياً' : 'No revenue data to export', 'info');
      return;
    }
    const headers = ['اليوم (Date)', 'الإيرادات اليومية (Daily Revenue - EGP)'];
    const rows = dailyChartData.map(item => [item.fullDate, item.revenue.toString()]);
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `NilePath_Daily_Revenue_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Report exported as CSV successfully!', 'success');
  };

  const handleExportMonthlyCSV = () => {
    if (monthlyChartData.length === 0) {
      showToast('لا توجد بيانات كافية للتصدير', 'info');
      return;
    }
    const headers = ['الشهر', 'الإيرادات (EGP)', 'عدد الحجوزات', 'المقاعد المباعة'];
    const rows = monthlyChartData.map(item => [item.month, item.revenue.toString(), item.volume.toString(), item.seats.toString()]);
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `NilePath_Monthly_Performance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Monthly performance report exported successfully!', 'success');
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Title block with Dual language toggle */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-gray-200 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div className="text-right" dir={adminLang === 'ar' ? 'rtl' : 'ltr'}>
            <h2 className="text-xl font-serif font-bold text-gray-900">
              {adminLang === 'ar' ? 'لوحة إدارة النظام المتكاملة' : 'Integrated Admin Control Board'}
            </h2>
            <p className="text-xs text-gray-400">
              {adminLang === 'ar' ? 'إضافة وتعديل وحذف كل جزء في الموقع (الرحلات، الصور، المستخدمين، الحجوزات، والآراء)' : 'Create, edit, and delete everything (trips, users, bookings, prices, images, and reviews)'}
            </p>
          </div>
        </div>

        {/* Controls: language & export */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <div className="flex bg-gray-100 rounded-xl p-1 border border-gray-200 text-xs font-bold font-mono">
            <button 
              onClick={() => setAdminLang('ar')}
              className={`px-3 py-1.5 rounded-lg transition-all ${adminLang === 'ar' ? 'bg-amber-600 text-white shadow-sm' : 'hover:bg-gray-200 text-gray-500'}`}
            >
              العربية
            </button>
            <button 
              onClick={() => setAdminLang('en')}
              className={`px-3 py-1.5 rounded-lg transition-all ${adminLang === 'en' ? 'bg-amber-600 text-white shadow-sm' : 'hover:bg-gray-200 text-gray-500'}`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setAdminTab('analytics')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${adminTab === 'analytics' ? 'bg-[#1A1A1A] text-white' : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'}`}
        >
          <TrendingUp className="w-4 h-4" />
          {adminLang === 'ar' ? '📊 الإحصائيات والأرباح' : 'Analytics & Sales'}
        </button>
        <button
          onClick={() => setAdminTab('trips')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${adminTab === 'trips' ? 'bg-[#1A1A1A] text-white' : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'}`}
        >
          <Map className="w-4 h-4" />
          {adminLang === 'ar' ? '🗺️ إدارة الرحلات والأسعار' : 'Manage Trips & Prices'}
        </button>
        <button
          onClick={() => setAdminTab('users')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${adminTab === 'users' ? 'bg-[#1A1A1A] text-white' : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'}`}
        >
          <Users className="w-4 h-4" />
          {adminLang === 'ar' ? '👥 إدارة المستخدمين' : 'Manage Users'}
        </button>
        <button
          onClick={() => setAdminTab('bookings')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${adminTab === 'bookings' ? 'bg-[#1A1A1A] text-white' : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'}`}
        >
          <BookOpen className="w-4 h-4" />
          {adminLang === 'ar' ? '🎟️ إدارة الحجوزات' : 'Manage Bookings'}
          {bookings.filter(b => b.status === 'pending').length > 0 && (
            <span className="bg-rose-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">
              {bookings.filter(b => b.status === 'pending').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setAdminTab('reviews')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${adminTab === 'reviews' ? 'bg-[#1A1A1A] text-white' : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'}`}
        >
          <Star className="w-4 h-4 text-amber-500" />
          {adminLang === 'ar' ? '⭐ إدارة المراجعات' : 'Manage Reviews'}
        </button>
      </div>

      {/* SUB-TAB 1: ANALYTICS */}
      {adminTab === 'analytics' && (
        <div className="space-y-6">
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-right" dir="rtl">
              <div className="flex justify-between items-center pb-2">
                <span className="text-xs text-gray-400 font-bold">إجمالي الإيرادات المؤكدة</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><DollarSign className="w-4 h-4" /></div>
              </div>
              <div className="text-xl font-mono font-black text-emerald-600">{totalRevenue.toLocaleString()} ج.م</div>
              <span className="text-[10px] text-gray-400">من الحجوزات التي تم قبول دفعها كاش</span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-right" dir="rtl">
              <div className="flex justify-between items-center pb-2">
                <span className="text-xs text-gray-400 font-bold">إيرادات معلقة قيد التحقق</span>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Activity className="w-4 h-4" /></div>
              </div>
              <div className="text-xl font-mono font-black text-amber-600">{pendingRevenue.toLocaleString()} ج.م</div>
              <span className="text-[10px] text-gray-400">بانتظار موافقتك على إيصالات الدفع</span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-right" dir="rtl">
              <div className="flex justify-between items-center pb-2">
                <span className="text-xs text-gray-400 font-bold">المقاعد المباعة بالتذاكر</span>
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><CheckCircle className="w-4 h-4" /></div>
              </div>
              <div className="text-xl font-mono font-black text-indigo-700">{totalSeatsSold} مقاعد</div>
              <span className="text-[10px] text-gray-400">موزعة على كافة الأفواج السياحية</span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-right" dir="rtl">
              <div className="flex justify-between items-center pb-2">
                <span className="text-xs text-gray-400 font-bold">إجمالي المستخدمين</span>
                <div className="p-2 bg-gray-50 text-gray-700 rounded-lg"><Users className="w-4 h-4" /></div>
              </div>
              <div className="text-xl font-mono font-black text-gray-800">{users.length || 8} مستخدمين</div>
              <span className="text-[10px] text-gray-400">مسافرين ومسؤولين مسجلين بالنظام</span>
            </div>
          </div>

          {/* Revenue Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100" dir="rtl">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">مخطط الإيرادات اليومية</h4>
                  <p className="text-[10px] text-gray-400">الإيرادات المحصلة الفوجية الموزعة حسب الأيام</p>
                </div>
                <button 
                  onClick={handleExportDailyCSV}
                  className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#1A1A1A] font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> تصدير CSV
                </button>
              </div>
              <div className="h-64 mt-4">
                {dailyChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#6B7280' }} />
                      <YAxis tick={{ fontSize: 9, fill: '#6B7280' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', borderRadius: '10px', color: '#FFF', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="revenue" stroke="#D97706" strokeWidth={3} dot={{ r: 4 }} name="إيرادات (EGP)" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400 italic text-xs">لا توجد بيانات كافية حالياً</div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100" dir="rtl">
                <div>
                  <h4 className="text-sm font-bold text-gray-900">مؤشر أداء الحجوزات الشهري</h4>
                  <p className="text-[10px] text-gray-400">التوزيع النسبي للحجوزات والمقاعد</p>
                </div>
                <button 
                  onClick={handleExportMonthlyCSV}
                  className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#1A1A1A] font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> تصدير CSV
                </button>
              </div>
              <div className="h-64 mt-4">
                {monthlyChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#6B7280' }} />
                      <YAxis tick={{ fontSize: 9, fill: '#6B7280' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#1A1A1A', borderRadius: '10px', color: '#FFF', fontSize: '11px' }} />
                      <Bar dataKey="volume" fill="#10B981" radius={[4, 4, 0, 0]} name="عدد الحجوزات" />
                      <Bar dataKey="seats" fill="#6366F1" radius={[4, 4, 0, 0]} name="المقاعد" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400 italic text-xs">لا توجد بيانات كافية حالياً</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TRIP MANAGER */}
      {adminTab === 'trips' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Tours List with Edit/Delete controls (7 columns) */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3" dir="rtl">
              <div>
                <h3 className="text-sm font-bold text-gray-900">{adminLang === 'ar' ? 'البرامج والرحلات المدرجة بالكامل' : 'All Listed Tours'}</h3>
                <p className="text-[10px] text-gray-400">{adminLang === 'ar' ? 'يمكنك تعديل الأسماء، الأسعار، الصور وتفاصيل الفوج' : 'Modify names, prices, images, and description details'}</p>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 px-2 py-1 rounded-lg">{trips.length} {adminLang === 'ar' ? 'رحلات' : 'Tours'}</span>
            </div>

            <div className="divide-y divide-gray-100 space-y-4">
              {trips.map(trip => (
                <div key={trip.id} className="pt-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center text-right" dir="rtl">
                  <div className="flex gap-3 items-center">
                    <img 
                      src={trip.images?.[0] || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=200'} 
                      alt="Trip Thumbnail" 
                      className="w-16 h-16 rounded-xl object-cover border border-gray-200"
                    />
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-gray-900">{trip.title}</h4>
                      <div className="flex flex-wrap gap-2 text-[10px] text-gray-400 font-mono">
                        <span>الوجهة: {trip.destination}</span>
                        <span>|</span>
                        <span>السعر: <strong className="text-amber-600">{trip.pricePerSeat} ج.م</strong></span>
                        <span>|</span>
                        <span>المقاعد: {trip.availableSeats}/{trip.totalSeats || 20}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    <button
                      onClick={() => startEditingTrip(trip)}
                      className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition-all"
                      title="Edit Tour"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteTrip(trip.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all"
                      title="Delete Tour"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Add Tour Form (5 columns) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div className="text-right border-b border-gray-100 pb-3" dir="rtl">
              <h3 className="text-sm font-bold text-gray-900">{adminLang === 'ar' ? 'إضافة رحلة جديدة بالدليل' : 'Add New Tour'}</h3>
              <p className="text-[10px] text-gray-400">{adminLang === 'ar' ? 'برامج جماعية مفتوحة للحجوزات فورياً' : 'Public customizable group packages'}</p>
            </div>

            <form onSubmit={handleCreateTripSubmit} className="space-y-3.5 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم البرنامج السياحي (العنوان)</label>
                <input 
                  type="text" 
                  placeholder="مثال: جولة الأقصر الكبرى ونهر النيل" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={newTripForm.title}
                  onChange={(e) => setNewTripForm({...newTripForm, title: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">الوجهة</label>
                  <input 
                    type="text" 
                    placeholder="Luxor / Aswan" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={newTripForm.destination}
                    onChange={(e) => setNewTripForm({...newTripForm, destination: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المغادرة</label>
                  <input 
                    type="text" 
                    placeholder="Cairo" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={newTripForm.startLocation}
                    onChange={(e) => setNewTripForm({...newTripForm, startLocation: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">سعر المقعد</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={newTripForm.pricePerSeat}
                    onChange={(e) => setNewTripForm({...newTripForm, pricePerSeat: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المقاعد</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={newTripForm.totalSeats}
                    onChange={(e) => setNewTripForm({...newTripForm, totalSeats: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المدة</label>
                  <input 
                    type="text" 
                    placeholder="3 Days" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={newTripForm.duration}
                    onChange={(e) => setNewTripForm({...newTripForm, duration: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">روابط الصور (مفصولة بفاصلة)</label>
                <input 
                  type="text" 
                  placeholder="https://..." 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={newTripForm.imagesRaw}
                  onChange={(e) => setNewTripForm({...newTripForm, imagesRaw: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">التواريخ المتاحة (مفصولة بفاصلة)</label>
                <input 
                  type="text" 
                  placeholder="2026-07-15, 2026-08-01" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={newTripForm.datesRaw}
                  onChange={(e) => setNewTripForm({...newTripForm, datesRaw: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">وصف الرحلة</label>
                <textarea 
                  rows={2}
                  placeholder="تضم الرحلة زيارة المعابد..." 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={newTripForm.description}
                  onChange={(e) => setNewTripForm({...newTripForm, description: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                disabled={submittingTrip}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> {submittingTrip ? 'جاري الحفظ...' : 'إضافة وحفظ الرحلة'}
              </button>
            </form>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: USERS MANAGER */}
      {adminTab === 'users' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3" dir="rtl">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{adminLang === 'ar' ? 'إدارة حسابات المسافرين والمشرفين' : 'Manage User Accounts'}</h3>
              <p className="text-[10px] text-gray-400">{adminLang === 'ar' ? 'إضافة مستخدم جديد، تعديل الصلاحيات والأدوار، وحذف الحسابات غير النشطة' : 'Create users, update roles, and delete accounts'}</p>
            </div>
            <button
              onClick={() => setShowCreateUserModal(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> {adminLang === 'ar' ? 'إضافة مستخدم' : 'Add User'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse" dir="rtl">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold border-b border-gray-200">
                  <th className="p-3">الاسم الكامل</th>
                  <th className="p-3">البريد الإلكتروني</th>
                  <th className="p-3">رقم الهاتف</th>
                  <th className="p-3">الصلاحية (الدور)</th>
                  <th className="p-3 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-3 font-bold text-gray-900">{u.name}</td>
                    <td className="p-3 font-mono text-gray-500">{u.email}</td>
                    <td className="p-3 font-mono text-gray-500">{u.phone || '—'}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.role === 'admin' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
                        {u.role === 'admin' ? 'مسؤول (Admin)' : 'مسافر (Customer)'}
                      </span>
                    </td>
                    <td className="p-3 text-center flex items-center justify-center gap-2">
                      <button
                        onClick={() => startEditingUser(u)}
                        className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg"
                        title="Edit User"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteUser(u.id)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: BOOKINGS MANAGER */}
      {adminTab === 'bookings' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3" dir="rtl">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{adminLang === 'ar' ? 'إدارة كافة طلبات الحجز الفوجية والخاصة' : 'Manage Travel Bookings'}</h3>
              <p className="text-[10px] text-gray-400">{adminLang === 'ar' ? 'تعديل بيانات الحجز كالمقاعد والسعر والحالة، أو قبول وحذف الحجوزات' : 'Modify status, seats, total price, receipts or delete bookings'}</p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-lg">إجمالي: {bookings.length} حجوزات</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse" dir="rtl">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold border-b border-gray-200">
                  <th className="p-3">الرحلة / العميل</th>
                  <th className="p-3 text-center">المقاعد</th>
                  <th className="p-3 text-center">الإجمالي ج.م</th>
                  <th className="p-3">حالة الحجز</th>
                  <th className="p-3">إثبات الدفع الكاش</th>
                  <th className="p-3 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-3 space-y-0.5">
                      <div className="font-bold text-gray-900">{b.tripTitle}</div>
                      <div className="text-[10px] text-gray-400">{b.userName} | {b.userPhone || b.userEmail}</div>
                    </td>
                    <td className="p-3 text-center font-bold font-mono">{b.seatsBooked}</td>
                    <td className="p-3 text-center font-bold text-amber-600 font-mono">{b.totalPrice.toLocaleString()} ج.م</td>
                    <td className="p-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                        b.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {b.status === 'confirmed' ? 'مؤكد ودُفِع' : b.status === 'cancelled' ? 'ملغي' : 'بانتظار التأكيد'}
                      </span>
                    </td>
                    <td className="p-3">
                      {b.paymentReceiptUrl ? (
                        <button 
                          onClick={() => setShowReceiptPreview(b.paymentReceiptUrl!)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded flex items-center gap-1 transition-all text-[10px]"
                        >
                          <Eye className="w-3 h-3" /> عرض إيصال التحويل
                        </button>
                      ) : (
                        <span className="text-gray-400 italic text-[10px]">لا يوجد إيصال</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {b.status === 'pending' && (
                          <>
                            <button
                              onClick={() => onVerifyBooking(b.id, 'confirmed')}
                              className="p-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded"
                              title="Confirm Booking"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onVerifyBooking(b.id, 'cancelled')}
                              className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded"
                              title="Cancel Booking"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => startEditingBooking(b)}
                          className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded"
                          title="Edit Booking details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteBooking(b.id)}
                          className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: REVIEWS MANAGER */}
      {adminTab === 'reviews' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3" dir="rtl">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{adminLang === 'ar' ? 'إدارة مراجعات المسافرين وتقييمات الذكاء الاصطناعي' : 'Manage Traveler Reviews'}</h3>
              <p className="text-[10px] text-gray-400">{adminLang === 'ar' ? 'تعديل أو حذف الآراء والتعليقات والتحليل النفسي للمشاعر' : 'Modify feedback, rating score, and sentiment state'}</p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 px-2.5 py-1 rounded-lg">إجمالي: {reviews.length} مراجعات</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map(r => (
              <div key={r.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 flex flex-col justify-between space-y-3 text-right" dir="rtl">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="font-bold text-xs text-gray-900">{r.userName}</div>
                    <div className="text-[10px] text-amber-600 font-bold">{r.tripTitle}</div>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-current" /> {r.rating}/5
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed italic">"{r.comment}"</p>

                <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-[10px] font-mono">
                  <span className={`px-2 py-0.5 rounded font-bold ${
                    r.sentiment === 'positive' ? 'bg-emerald-50 text-emerald-700' :
                    r.sentiment === 'negative' ? 'bg-rose-50 text-rose-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    المشاعر: {r.sentiment || 'neutral'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startEditingReview(r)}
                      className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg"
                      title="Edit Review"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDeleteReview(r.id)}
                      className="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg"
                      title="Delete Review"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* ---------- EDIT TRIP MODAL ----------- */}
      {/* ======================================= */}
      {editingTripId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-600" /> تعديل بيانات الرحلة العامة بالكامل
              </h4>
              <button onClick={() => setEditingTripId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateTripSubmit} className="p-6 space-y-4 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم الرحلة (اسم معبر)</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editTripForm.title}
                  onChange={(e) => setEditTripForm({...editTripForm, title: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">الوجهة</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={editTripForm.destination}
                    onChange={(e) => setEditTripForm({...editTripForm, destination: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المغادرة</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={editTripForm.startLocation}
                    onChange={(e) => setEditTripForm({...editTripForm, startLocation: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">السعر ج.م</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editTripForm.pricePerSeat}
                    onChange={(e) => setEditTripForm({...editTripForm, pricePerSeat: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">إجمالي المقاعد</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editTripForm.totalSeats}
                    onChange={(e) => setEditTripForm({...editTripForm, totalSeats: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المقاعد الشاغرة</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editTripForm.availableSeats}
                    onChange={(e) => setEditTripForm({...editTripForm, availableSeats: Number(e.target.value)})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">المدة الزمنية</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editTripForm.duration}
                  onChange={(e) => setEditTripForm({...editTripForm, duration: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">روابط الصور (مفصولة بفاصلة)</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={editTripForm.imagesRaw}
                  onChange={(e) => setEditTripForm({...editTripForm, imagesRaw: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">التواريخ المتاحة (مفصولة بفاصلة)</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={editTripForm.datesRaw}
                  onChange={(e) => setEditTripForm({...editTripForm, datesRaw: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">وصف تفصيلي للبرنامج</label>
                <textarea 
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs focus:outline-none"
                  value={editTripForm.description}
                  onChange={(e) => setEditTripForm({...editTripForm, description: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">خط سير الرحلة (كل يوم في سطر)</label>
                <textarea 
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs focus:outline-none font-mono"
                  value={editTripForm.itineraryRaw}
                  onChange={(e) => setEditTripForm({...editTripForm, itineraryRaw: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" /> حفظ التغييرات كاملة
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* ---------- EDIT USER MODAL ----------- */}
      {/* ======================================= */}
      {editingUserId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-600" /> تعديل بيانات المستخدم وصلاحيته
              </h4>
              <button onClick={() => setEditingUserId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateUserSubmit} className="p-6 space-y-4 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم المستخدم بالكامل</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editUserForm.name}
                  onChange={(e) => setEditUserForm({...editUserForm, name: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={editUserForm.email}
                  onChange={(e) => setEditUserForm({...editUserForm, email: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">رقم الهاتف المحمول</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={editUserForm.phone}
                  onChange={(e) => setEditUserForm({...editUserForm, phone: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">الدور أو الصلاحية بالمنصة</label>
                <select
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editUserForm.role}
                  onChange={(e) => setEditUserForm({...editUserForm, role: e.target.value as 'customer' | 'admin'})}
                >
                  <option value="customer">مسافر عادي (Customer)</option>
                  <option value="admin">مسؤول ومطور النظام (Admin)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">تغيير كلمة المرور (اختياري)</label>
                <input 
                  type="password" 
                  placeholder="اتركه فارغاً للاحتفاظ بكلمة المرور الحالية"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editUserForm.password}
                  onChange={(e) => setEditUserForm({...editUserForm, password: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-all"
              >
                حفظ تعديل حساب المستخدم
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* ---------- CREATE USER MODAL ---------- */}
      {/* ======================================= */}
      {showCreateUserModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-emerald-600" /> إضافة حساب مستخدم جديد يدوياً
              </h4>
              <button onClick={() => setShowCreateUserModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateUserSubmit} className="p-6 space-y-4 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم المستخدم بالكامل</label>
                <input 
                  type="text" 
                  placeholder="مثال: أحمد محمد كامل"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({...newUserForm, name: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">البريد الإلكتروني</label>
                <input 
                  type="email" 
                  placeholder="user@example.com"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({...newUserForm, email: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">رقم الهاتف</label>
                <input 
                  type="text" 
                  placeholder="01012345678"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                  value={newUserForm.phone}
                  onChange={(e) => setNewUserForm({...newUserForm, phone: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">الدور والترخيص</label>
                <select
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({...newUserForm, role: e.target.value as 'customer' | 'admin'})}
                >
                  <option value="customer">مسافر (Customer)</option>
                  <option value="admin">مسؤول النظام (Admin)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">كلمة المرور الافتراضية</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({...newUserForm, password: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-all"
              >
                تأكيد وإنشاء المستخدم فوراً
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* -------- EDIT BOOKING MODAL ----------- */}
      {/* ======================================= */}
      {editingBookingId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-600" /> تعديل تفاصيل الحجز وقيمته
              </h4>
              <button onClick={() => setEditingBookingId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateBookingSubmit} className="p-6 space-y-4 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم المسافر</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                  value={editBookingForm.userName}
                  onChange={(e) => setEditBookingForm({...editBookingForm, userName: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">رقم الهاتف</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editBookingForm.userPhone}
                    onChange={(e) => setEditBookingForm({...editBookingForm, userPhone: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">البريد الإلكتروني</label>
                  <input 
                    type="email" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editBookingForm.userEmail}
                    onChange={(e) => setEditBookingForm({...editBookingForm, userEmail: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">المقاعد</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editBookingForm.seatsBooked}
                    onChange={(e) => setEditBookingForm({...editBookingForm, seatsBooked: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">الإجمالي ج.م</label>
                  <input 
                    type="number" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editBookingForm.totalPrice}
                    onChange={(e) => setEditBookingForm({...editBookingForm, totalPrice: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">تاريخ السفر</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-mono"
                    value={editBookingForm.travelDate}
                    onChange={(e) => setEditBookingForm({...editBookingForm, travelDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">حالة الطلب</label>
                <select
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-semibold"
                  value={editBookingForm.status}
                  onChange={(e) => setEditBookingForm({...editBookingForm, status: e.target.value as any})}
                >
                  <option value="pending">بانتظار المراجعة والتحقق (Pending)</option>
                  <option value="confirmed">مقبول ومؤكد الدفع (Confirmed)</option>
                  <option value="cancelled">ملغي من المشرف (Cancelled)</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-all"
              >
                حفظ تفاصيل حجز العميل
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* --------- EDIT REVIEW MODAL ----------- */}
      {/* ======================================= */}
      {editingReviewId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Edit className="w-4 h-4 text-amber-600" /> تعديل تعليق ومراجعة العميل
              </h4>
              <button onClick={() => setEditingReviewId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateReviewSubmit} className="p-6 space-y-4 text-right text-xs" dir="rtl">
              <div className="space-y-1">
                <label className="font-bold text-gray-500">اسم كاتب التعليق</label>
                <input 
                  type="text" 
                  disabled
                  className="w-full bg-gray-100 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none text-gray-400"
                  value={editReviewForm.userName}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">التقييم الرقمي</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none"
                    value={editReviewForm.rating}
                    onChange={(e) => setEditReviewForm({...editReviewForm, rating: Number(e.target.value)})}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                    <option value={3}>⭐⭐⭐ (3/5)</option>
                    <option value={2}>⭐⭐ (2/5)</option>
                    <option value={1}>⭐ (1/5)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-500">تحليل المشاعر</label>
                  <select
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs focus:outline-none font-semibold"
                    value={editReviewForm.sentiment}
                    onChange={(e) => setEditReviewForm({...editReviewForm, sentiment: e.target.value as any})}
                  >
                    <option value="positive">إيجابي (Positive)</option>
                    <option value="neutral">حيادي (Neutral)</option>
                    <option value="negative">سلبي (Negative)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-500">محتوى التعليق والمراجعة</label>
                <textarea 
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs focus:outline-none leading-relaxed"
                  value={editReviewForm.comment}
                  onChange={(e) => setEditReviewForm({...editReviewForm, comment: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#1A1A1A] hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-all"
              >
                حفظ التغييرات كاملة
              </button>
            </form>
          </div>
        </div>
      )}

      {/* styled popup receipt viewer */}
      {showReceiptPreview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full overflow-hidden shadow-2xl animate-scale-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50" dir="rtl">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" /> لقطة إيصال تحويل كاش للمسافر
              </h4>
              <button onClick={() => setShowReceiptPreview(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col items-center justify-center space-y-4">
              <img src={showReceiptPreview} alt="Receipt large preview" className="rounded-xl border border-gray-200 w-full object-contain max-h-[350px]" />
              <button 
                onClick={() => setShowReceiptPreview(null)}
                className="bg-[#1A1A1A] text-white px-6 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-opacity-80"
              >
                إغلاق المعاينة
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
