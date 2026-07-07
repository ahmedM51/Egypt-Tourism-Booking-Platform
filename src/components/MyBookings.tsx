import React, { useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  Clock, 
  X, 
  Calendar, 
  Users, 
  Car, 
  DollarSign, 
  Download, 
  Info,
  QrCode,
  Sparkles,
  User,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Eye
} from 'lucide-react';
import { Booking, User as UserType } from '../types/tourism';
import { useCurrency } from '../context/CurrencyContext';

interface MyBookingsProps {
  bookings: Booking[];
  currentUser: UserType | null;
  onUploadReceipt: (bookingId: string, receiptUrl: string) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function MyBookings({ bookings, currentUser, onUploadReceipt, showToast }: MyBookingsProps) {
  const { formatPrice } = useCurrency();
  const [activeTicket, setActiveTicket] = useState<Booking | null>(null);
  const [receiptBookingId, setReceiptBookingId] = useState<string | null>(null);
  const [receiptInputUrl, setReceiptInputUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(
    bookings.length > 0 ? bookings[0].id : null
  );
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadPDFTicket = async (booking: Booking) => {
    const ticketElement = document.getElementById(`ticket-card-${booking.id}`);
    if (!ticketElement) {
      showToast('حدث خطأ أثناء تحديد بطاقة التذكرة للطباعة', 'error');
      return;
    }

    try {
      setIsDownloading(true);
      showToast('جاري تحضير وتوليد ملف التذكرة الـ PDF...', 'info');
      
      // Render ticket element to canvas
      const canvas = await html2canvas(ticketElement, {
        scale: 2, // 2x density for super sharp check-in QR code and text
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`NilePath_Ticket_${booking.id}.pdf`);
      
      showToast('تم تحميل التذكرة الـ PDF بنجاح! احتفظ بها للمغادرة.', 'success');
    } catch (error) {
      console.error('PDF Generation Error:', error);
      showToast('فشل في تحميل التذكرة كـ PDF. يرجى تجربة المحاولة مرة أخرى.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const getBookingStep = (booking: Booking): { step: 0 | 1 | 2; label: string } => {
    if (booking.status === 'confirmed') {
      return { step: 2, label: 'مؤكد' };
    } else if (booking.paymentReceiptUrl) {
      return { step: 1, label: 'جاري التحقق' };
    } else {
      return { step: 0, label: 'قيد الانتظار' };
    }
  };

  const handleOpenReceiptUpload = (bookingId: string) => {
    setReceiptBookingId(bookingId);
    setReceiptInputUrl('');
  };

  const handleUploadReceiptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptInputUrl.trim()) {
      showToast('يرجى كتابة أو اختيار رابط إيصال التحويل بشكل صالح أولاً', 'error');
      return;
    }
    if (receiptBookingId) {
      onUploadReceipt(receiptBookingId, receiptInputUrl);
      setReceiptBookingId(null);
      showToast('تم رفع إيصال الدفع بنجاح! جاري تدقيق الدفعة من الإدارة في غضون دقائق.', 'success');
    }
  };

  // Mock file drop handler (as requested, drag-and-drop is a key usability pattern)
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    // Simulate drop by assigning a high-quality mockup receipt image
    const simulatedReceipts = [
      'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&q=80&w=400'
    ];
    const chosen = simulatedReceipts[Math.floor(Math.random() * simulatedReceipts.length)];
    setReceiptInputUrl(chosen);
    showToast('تم التقاط ملف إيصال الدفع بنجاح! اضغط تأكيد لرفعه للسيرفر.', 'info');
  };

  const selectSimulatedFile = () => {
    const simulatedReceipts = [
      'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&q=80&w=400'
    ];
    const chosen = simulatedReceipts[Math.floor(Math.random() * simulatedReceipts.length)];
    setReceiptInputUrl(chosen);
    showToast('تم اختيار لقطة شاشة لإيصال التحويل بنجاح! اضغط على تأكيد.', 'info');
  };

  return (
    <div className="space-y-8 animate-fade-in" id="my-bookings">
      
      {/* Title block */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl text-right md:order-2" dir="rtl">
          <h2 className="text-2xl md:text-3.5xl font-serif font-bold text-gray-900 leading-tight">
            My Travel Desk & Receipts
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            مرحباً بك في مكتب الحجوزات الشخصي. هنا يمكنك متابعة حالة طلباتك للرحلات الجماعية والخاصة، تفعيل الدفع بـ "فودافون كاش"، رفع إيصالات التحويل، واستخراج تذاكر صعود الرحلات الرقمية.
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-4 text-emerald-950 md:order-1">
          <Info className="w-8 h-8 text-emerald-600 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-bold block">تعليمات الدفع عبر فودافون كاش</span>
            حول إجمالي المبلغ المطلوب إلى رقم محفظتنا <span className="font-mono font-bold text-emerald-700">+201012345678</span>، ثم قم برفع لقطة شاشة لتأكيد التحويل هنا للتحقق الفوري.
          </div>
        </div>
      </div>

      {/* Bookings Table / List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center" dir="rtl">
          <span className="text-xs font-bold text-gray-500">مجموع حجوزاتك المسجلة ({bookings.length})</span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-bold">Booking Ledger</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right" dir="rtl">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 text-[10px] uppercase font-bold tracking-widest">
                <th className="py-4 px-6">بيانات الرحلة</th>
                <th className="py-4 px-6 text-center">النوع</th>
                <th className="py-4 px-6 text-center">التاريخ والمقاعد</th>
                <th className="py-4 px-6 text-center">المبلغ الكلي</th>
                <th className="py-4 px-6 text-center">الحالة</th>
                <th className="py-4 px-6 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {bookings.length > 0 ? (
                bookings.map((booking) => {
                  const isExpanded = expandedBookingId === booking.id;
                  const stepInfo = getBookingStep(booking);
                  
                  return (
                    <React.Fragment key={booking.id}>
                      <tr className={`hover:bg-gray-50/80 transition-colors ${isExpanded ? 'bg-amber-50/10' : ''}`}>
                        
                        {/* Destination/Title */}
                        <td className="py-4 px-6">
                          <div className="font-bold text-gray-900 text-sm">{booking.tripTitle}</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5">ID: {booking.id}</div>
                        </td>

                        {/* Type */}
                        <td className="py-4 px-6 text-center">
                          <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                            booking.tripType === 'private' 
                              ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}>
                            {booking.tripType === 'private' ? 'سيارة خاصة' : 'رحلة جماعية'}
                          </span>
                        </td>

                        {/* Date and seats */}
                        <td className="py-4 px-6 text-center space-y-1">
                          <div className="flex items-center justify-center gap-1.5 font-bold text-gray-700">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            <span>{booking.travelDate}</span>
                          </div>
                          <div className="flex items-center justify-center gap-1.5 text-gray-400">
                            <Users className="w-3.5 h-3.5 text-gray-300" />
                            <span>{booking.seatsBooked} مقاعد</span>
                          </div>
                        </td>

                        {/* Total Price */}
                        <td className="py-4 px-6 text-center font-bold font-mono text-gray-900 text-sm">
                          {formatPrice(booking.totalPrice)}
                        </td>

                        {/* Status badge */}
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold ${
                            booking.status === 'confirmed' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : booking.status === 'cancelled' 
                                ? 'bg-rose-100 text-rose-800' 
                                : 'bg-amber-100 text-amber-800'
                          }`}>
                            {booking.status === 'confirmed' ? (
                              <>
                                <CheckCircle className="w-3 h-3" /> مؤكد ومدفوع
                              </>
                            ) : booking.status === 'cancelled' ? (
                              <>
                                <X className="w-3 h-3" /> ملغي
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> انتظار التحقق والرفع
                              </>
                            )}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-left">
                          <div className="flex items-center gap-2 justify-end">
                            
                            {/* Track Booking Button */}
                            <button
                              onClick={() => setExpandedBookingId(isExpanded ? null : booking.id)}
                              className={`flex items-center gap-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                                isExpanded 
                                  ? 'bg-[#1A1A1A] text-white' 
                                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                              }`}
                            >
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              <span>تتبع الحجز</span>
                            </button>

                            {/* If status is pending, show upload option */}
                            {booking.status === 'pending' && (
                              <button 
                                onClick={() => handleOpenReceiptUpload(booking.id)}
                                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-1.5 px-3 rounded-lg transition-all"
                              >
                                {booking.paymentReceiptUrl ? 'تحديث الإيصال' : 'رفع إيصال كاش'}
                              </button>
                            )}

                            {/* Ticket Download view */}
                            {booking.status === 'confirmed' && (
                              <button 
                                onClick={() => setActiveTicket(booking)}
                                className="bg-[#1A1A1A] hover:bg-amber-600 text-white font-semibold py-1.5 px-3 rounded-lg transition-all flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" /> استخراج التذكرة
                              </button>
                            )}

                            {/* Disabled if cancelled */}
                            {booking.status === 'cancelled' && (
                              <span className="text-gray-400 italic">لا توجد إجراءات</span>
                            )}

                          </div>
                        </td>

                      </tr>

                      {/* Expandable Step-Based Progress Tracker */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="bg-gray-50/30 p-0 border-b border-gray-200">
                            <div className="p-6 md:p-8 space-y-6 text-right animate-slide-down" dir="rtl">
                              
                              {/* Step progress bar header */}
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4">
                                <div>
                                  <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                    <span>مخطط تتبع حالة حجز الرحلة</span>
                                    <span className="text-xs font-mono font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                      #{booking.id}
                                    </span>
                                  </h4>
                                  <p className="text-[11px] text-gray-400 mt-1">
                                    متابعة فورية لمراحل مراجعة وتأكيد معاملة الدفع عبر فودافون كاش
                                  </p>
                                </div>
                                <div className="text-[11px] font-bold text-gray-500 flex items-center gap-2">
                                  <span>تاريخ الإنشاء:</span>
                                  <span className="font-mono text-gray-700">{booking.bookingDate ? booking.bookingDate.split('T')[0] : 'سابقاً'}</span>
                                </div>
                              </div>

                              {/* Interactive Progress Line */}
                              <div className="relative py-8 px-2 md:px-12 max-w-3xl mx-auto">
                                
                                {/* Background Line */}
                                <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0 rounded-full"></div>
                                
                                {/* Colored Progress Line */}
                                <div 
                                  className="absolute top-1/2 right-0 h-1 bg-[#C69C6D] -translate-y-1/2 z-0 rounded-full transition-all duration-700"
                                  style={{ 
                                    width: stepInfo.step === 2 
                                      ? '100%' 
                                      : stepInfo.step === 1 
                                        ? '50%' 
                                        : '0%' 
                                  }}
                                ></div>

                                {/* Step Points */}
                                <div className="relative z-10 flex justify-between items-center">
                                  
                                  {/* Step 1: Pending */}
                                  <div className="flex flex-col items-center space-y-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-md ${
                                      stepInfo.step >= 0 
                                        ? 'bg-[#1A1A1A] border-[#C69C6D] text-[#C69C6D] scale-110' 
                                        : 'bg-white border-gray-200 text-gray-400'
                                    }`}>
                                      <Clock className="w-5 h-5" />
                                    </div>
                                    <div className="text-center">
                                      <span className="text-[11px] font-bold block text-gray-900">1. تقديم الطلب</span>
                                      <span className="text-[9px] text-gray-400">قيد الانتظار</span>
                                    </div>
                                  </div>

                                  {/* Step 2: Verified (Receipt Uploaded) */}
                                  <div className="flex flex-col items-center space-y-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-md ${
                                      stepInfo.step >= 1 
                                        ? 'bg-[#1A1A1A] border-[#C69C6D] text-[#C69C6D] scale-110' 
                                        : 'bg-white border-gray-200 text-gray-400'
                                    }`}>
                                      <Upload className="w-5 h-5" />
                                    </div>
                                    <div className="text-center">
                                      <span className="text-[11px] font-bold block text-gray-900">2. تدقيق الإيصال</span>
                                      <span className={`text-[9px] font-semibold ${stepInfo.step >= 1 ? 'text-amber-600' : 'text-gray-400'}`}>
                                        {booking.paymentReceiptUrl ? 'مرفوع وقيد المراجعة' : 'لم يرفع بعد'}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Step 3: Confirmed */}
                                  <div className="flex flex-col items-center space-y-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-md ${
                                      stepInfo.step >= 2 
                                        ? 'bg-emerald-600 border-emerald-500 text-white scale-115' 
                                        : 'bg-white border-gray-200 text-gray-400'
                                    }`}>
                                      <CheckCircle className="w-5 h-5" />
                                    </div>
                                    <div className="text-center">
                                      <span className="text-[11px] font-bold block text-gray-900">3. تأكيد الحجز</span>
                                      <span className={`text-[9px] font-semibold ${stepInfo.step === 2 ? 'text-emerald-600' : 'text-gray-400'}`}>
                                        مكتمل ومؤكد
                                      </span>
                                    </div>
                                  </div>

                                </div>
                              </div>

                              {/* Detailed Information Box about the Active Step */}
                              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mt-4 space-y-4 text-right">
                                <div className="flex items-start gap-3">
                                  <div className="p-2 bg-white rounded-lg border border-gray-200 shadow-sm mt-0.5">
                                    {stepInfo.step === 0 && <Clock className="w-5 h-5 text-amber-600" />}
                                    {stepInfo.step === 1 && <Sparkles className="w-5 h-5 text-[#C69C6D] animate-pulse" />}
                                    {stepInfo.step === 2 && <CheckCircle className="w-5 h-5 text-emerald-600" />}
                                  </div>
                                  <div className="space-y-1">
                                    <h5 className="text-xs font-bold text-gray-900">
                                      {stepInfo.step === 0 && 'مرحلة تقديم الطلب وبانتظار الدفع'}
                                      {stepInfo.step === 1 && 'مرحلة التحقق والتدقيق من إيصال الدفع'}
                                      {stepInfo.step === 2 && 'الحجز مؤكد بنجاح! تذكرتك جاهزة'}
                                    </h5>
                                    <p className="text-[11px] text-gray-500 leading-relaxed">
                                      {stepInfo.step === 0 && (
                                        <>
                                          تم تسجيل حجزك بنجاح لرحلة <strong className="text-gray-800">{booking.tripTitle}</strong>. 
                                          لتأكيد الحجز، يرجى إتمام عملية تحويل <strong className="text-amber-700">{formatPrice(booking.totalPrice)}</strong> إلى الرقم المخصص للمحفظة 
                                          <span className="font-mono bg-amber-50 text-amber-800 px-1 py-0.5 rounded border border-amber-100 mx-1 font-bold">+201012345678</span> 
                                          ثم قم برفع لقطة شاشة لإيصال التحويل بالضغط على زر "رفع إيصال كاش".
                                        </>
                                      )}
                                      {stepInfo.step === 1 && (
                                        <>
                                          تم استلام إيصال التحويل الخاص بك بنجاح في <strong className="text-gray-800">{booking.paymentReceiptUploadedAt ? booking.paymentReceiptUploadedAt.split('T')[0] : 'سابقاً'}</strong>. 
                                          يقوم محاسب الحسابات والمسؤول بمطابقة إشعار البنك بالتحويل لتسجيل حجزك كمؤكد. 
                                          تستغرق المراجعة عادةً أقل من 30 دقيقة. يمكنك تحديث الإيصال في أي وقت إذا لزم الأمر.
                                        </>
                                      )}
                                      {stepInfo.step === 2 && (
                                        <>
                                          تهانينا! حجزك مؤكد بالكامل ومدفوع. لقد تم إصدار تذكرة صعود رقمية مشفرة بـ QR كود باسمك. 
                                          اضغط على زر "استخراج التذكرة" لاستعراض بطاقة الصعود وطباعتها كـ PDF أو إبرازها لمشرف الرحلة عند التجمع والسفر في {booking.travelDate}.
                                        </>
                                      )}
                                    </p>
                                  </div>
                                </div>

                                {/* Inner Actions or Previews depending on step */}
                                <div className="pt-2 border-t border-gray-200/60 flex flex-wrap gap-3 items-center justify-between">
                                  
                                  {/* Left segment: Details summary */}
                                  <div className="flex gap-4 text-[10px] text-gray-400 font-medium">
                                    <div>
                                      <span>الاسم: </span>
                                      <strong className="text-gray-700">{booking.userName}</strong>
                                    </div>
                                    <div className="w-px h-3 bg-gray-300"></div>
                                    <div>
                                      <span>طريقة الدفع: </span>
                                      <strong className="text-gray-700">فودافون كاش</strong>
                                    </div>
                                    {booking.paymentReceiptUrl && (
                                      <>
                                        <div className="w-px h-3 bg-gray-300"></div>
                                        <div className="flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                          <span className="text-emerald-700">تم رفع إثبات دفع</span>
                                        </div>
                                      </>
                                    )}
                                  </div>

                                  {/* Right segment: Immediate Action buttons */}
                                  <div className="flex gap-2">
                                    {booking.status === 'pending' && (
                                      <button 
                                        onClick={() => handleOpenReceiptUpload(booking.id)}
                                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center gap-1.5"
                                      >
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>{booking.paymentReceiptUrl ? 'تحديث الإيصال المرفوع' : 'رفع إيصال الدفع الآن'}</span>
                                      </button>
                                    )}

                                    {booking.status === 'confirmed' && (
                                      <button 
                                        onClick={() => setActiveTicket(booking)}
                                        className="bg-[#1A1A1A] hover:bg-amber-600 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center gap-1.5"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>استخراج التذكرة الرقمية</span>
                                      </button>
                                    )}

                                    {booking.paymentReceiptUrl && (
                                      <a 
                                        href={booking.paymentReceiptUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 text-gray-600 font-bold py-1.5 px-3 rounded-lg text-xs transition-all flex items-center gap-1"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>عرض إيصالك</span>
                                      </a>
                                    )}
                                  </div>

                                </div>
                              </div>

                              {/* Small alert message if booking is cancelled */}
                              {booking.status === 'cancelled' && (
                                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center gap-3 text-rose-950 mt-4">
                                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                                  <span className="text-xs font-semibold">
                                    عذراً، هذا الحجز ملغي بسبب عدم إتمام المعاملة أو بطلب منك. يرجى التواصل مع الدعم الفني لإعادة تنشيطه أو حجز رحلة جديدة.
                                  </span>
                                </div>
                              )}

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 px-6 text-center text-gray-500 italic">
                    لا توجد حجوزات مسجلة باسمك حتى الآن. استكشف برامجنا وقم بتسجيل حجزك الأول!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload receipt dialog Modal */}
      {receiptBookingId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full overflow-hidden shadow-2xl animate-scale-in">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center" dir="rtl">
              <h3 className="text-base font-bold text-gray-900">رفع إثبات تحويل فودافون كاش</h3>
              <button onClick={() => setReceiptBookingId(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadReceiptSubmit} className="p-6 space-y-6 text-right" dir="rtl">
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-500 block">تعليمات فورية</span>
                <p className="text-xs text-gray-400 leading-relaxed">
                  الرجاء تحويل المبلغ الكلي للحجز عبر فودافون كاش للرقم المعين. ثم التقط لقطة شاشة للتحويل واسحبها هنا، أو اضغط على الزر لتوليد ملف محاكى من جهازك لتسهيل عملية المراجعة للمسؤول.
                </p>
              </div>

              {/* Drag and Drop box */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={selectSimulatedFile}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center space-y-3 ${
                  dragOver 
                    ? 'border-emerald-500 bg-emerald-50/50' 
                    : receiptInputUrl 
                      ? 'border-emerald-500 bg-emerald-50/10' 
                      : 'border-gray-200 hover:border-amber-500 bg-gray-50'
                }`}
              >
                {receiptInputUrl ? (
                  <>
                    <CheckCircle className="w-10 h-10 text-emerald-600" />
                    <div className="text-xs font-bold text-emerald-800">تم تحميل إيصال التحويل بنجاح!</div>
                    <img src={receiptInputUrl} alt="Receipt preview" className="h-20 w-32 object-cover rounded-md border border-gray-200" />
                    <div className="text-[9px] text-gray-400 font-mono truncate max-w-xs">{receiptInputUrl}</div>
                  </>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-gray-400 group-hover:text-amber-500" />
                    <div className="text-xs font-bold text-gray-700">اسحب وأفلت لقطة الشاشة هنا</div>
                    <div className="text-[10px] text-gray-400">أو انقر في أي مكان لتحديد ملف إثبات تحويل فوري محاكى</div>
                  </>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">رابط الإيصال المباشر (تلقائي)</label>
                <input 
                  type="text" 
                  placeholder="https://images.unsplash.com/..." 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none text-left font-mono"
                  value={receiptInputUrl}
                  onChange={(e) => setReceiptInputUrl(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="submit"
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-3 rounded-xl transition-all"
                >
                  تأكيد ورفع الإيصال للمراجعة
                </button>
                <button 
                  type="button"
                  onClick={() => setReceiptBookingId(null)}
                  className="px-5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-all"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styled Physical Ticket / Boarding Pass Visualizer */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full animate-scale-in">
            
            {/* Unified printable ticket card wrapper */}
            <div 
              id={`ticket-card-${activeTicket.id}`}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-200 flex flex-col"
            >
              {/* Boarding Pass Ticket Envelope */}
              <div className="bg-amber-600 text-white p-6 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-widest text-amber-200 font-bold">NILEPATH LUXURY TRAVEL</span>
                  <h3 className="text-xl font-serif font-bold">E-BOARDING PASS</h3>
                </div>
                <span className="bg-[#1A1A1A] text-white text-[9px] px-2.5 py-1 rounded font-mono font-bold">
                  TICKET ACTIVE
                </span>
              </div>

              {/* Ticket main body */}
              <div className="bg-white p-8 relative flex flex-col justify-between space-y-8">
                
                {/* Flight-like Travel segment */}
                <div className="flex justify-between items-center border-b border-gray-100 pb-6">
                  <div className="text-right">
                    <span className="text-[9px] uppercase font-bold text-gray-400 block">نقطة الانطلاق</span>
                    <span className="text-lg font-bold text-gray-900">القاهرة (Cairo)</span>
                  </div>

                  <div className="flex-1 flex flex-col items-center px-4 relative">
                    <span className="text-[10px] text-amber-600 font-mono font-bold uppercase tracking-wider">
                      {activeTicket.tripType === 'private' ? 'رحلة خاصة (Car)' : 'رحلة جماعية (Bus)'}
                    </span>
                    <div className="w-full h-px border-t-2 border-dashed border-amber-600 relative my-2">
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-amber-600 text-white p-1 rounded-full text-[9px]">
                        ✈️
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono font-bold">
                      {activeTicket.routeDistanceKm || 650} Km Direct
                    </span>
                  </div>

                  <div className="text-left">
                    <span className="text-[9px] uppercase font-bold text-gray-400 block">وجهة السفر</span>
                    <span className="text-lg font-bold text-gray-900">{activeTicket.destination || activeTicket.tripTitle}</span>
                  </div>
                </div>

                {/* Dynamic properties grid */}
                <div className="grid grid-cols-2 gap-y-6 gap-x-8 text-right text-xs" dir="rtl">
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">اسم الراكب / المسافر</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      {activeTicket.userName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">رقم الحجز المرجعي</span>
                    <span className="font-bold text-gray-800 text-sm font-mono uppercase">{activeTicket.id}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">تاريخ السفر والمغادرة</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {activeTicket.travelDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase block">المقاعد والدرجة</span>
                    <span className="font-bold text-gray-800 text-sm flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      {activeTicket.seatsBooked} مقاعد ({activeTicket.tripType === 'private' ? 'سيارة خاصة فاخرة' : 'درجة أولى ممتازة'})
                    </span>
                  </div>
                </div>

                {/* QR Code and visual footer bar */}
                <div className="border-t border-dashed border-gray-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-6">
                  <div className="text-right flex-1 space-y-1" dir="rtl">
                    <span className="text-[9px] font-bold text-[#C69C6D] uppercase block tracking-wider">بوابتك لرحلة مذهلة</span>
                    <p className="text-[10px] text-gray-400 leading-normal">
                      الرجاء إبراز هذه التذكرة الرقمية على هاتفك للمشرف السياحي أو السائق المعين عند التجمع في محطة المغادرة المخصصة للتحقق عبر رمز الاستجابة السريعة (QR Code). رحلة سعيدة!
                    </p>
                  </div>

                  <div className="flex-none p-3 bg-white border border-gray-100 rounded-2xl flex flex-col items-center justify-center gap-1.5 shadow-sm">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`nilepath://checkin/booking-${activeTicket.id}`)}`} 
                      alt="Check-in QR Code" 
                      className="w-20 h-20"
                      crossOrigin="anonymous"
                    />
                    <span className="text-[8px] font-mono text-gray-400 font-extrabold tracking-wider">CHECK-IN SCAN</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Ticket download & control bar */}
            <div className="bg-[#1A1A1A] text-white p-5 rounded-b-3xl flex justify-between items-center">
              <button 
                onClick={() => downloadPDFTicket(activeTicket)}
                disabled={isDownloading}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloading ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" /> جاري التوليد...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" /> تحميل التذكرة PDF
                  </>
                )}
              </button>
              <button 
                onClick={() => setActiveTicket(null)}
                className="text-gray-400 hover:text-white text-xs font-bold py-2 px-4 rounded-xl transition-all cursor-pointer"
              >
                إغلاق التذكرة
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
