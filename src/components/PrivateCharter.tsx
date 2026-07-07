import React, { useState, useEffect } from 'react';
import { 
  Car, 
  MapPin, 
  Calendar, 
  Users, 
  Phone, 
  User, 
  Navigation, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  Info,
  MessageCircle
} from 'lucide-react';
import { EGYPT_CITIES, VEHICLE_CLASSES, getRouteDistance } from '../data/egyptDestinations';
import { User as UserType } from '../types/tourism';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface PrivateCharterProps {
  currentUser: UserType | null;
  onBookPrivate: (bookingData: any) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onShowAuth: () => void;
  initialDestinationId?: string;
}

export default function PrivateCharter({ 
  currentUser, 
  onBookPrivate, 
  showToast, 
  onShowAuth, 
  initialDestinationId 
}: PrivateCharterProps) {
  const { formatPrice } = useCurrency();
  const { language } = useLanguage();
  const isAr = language === 'ar';
  
  // Custom States
  const [customStart, setCustomStart] = useState('cairo');
  const [customEnd, setCustomEnd] = useState(initialDestinationId || 'siwa');
  const [customVehicle, setCustomVehicle] = useState('suv');
  const [customDate, setCustomDate] = useState('2026-07-20');
  const [customSeats, setCustomSeats] = useState(2);
  const [customName, setCustomName] = useState(currentUser?.name || (isAr ? 'سارة محمد' : 'Sara Mohamed'));
  const [customPhone, setCustomPhone] = useState(currentUser?.phone || '+201140921512');

  // Sync initialDestinationId when it shifts
  useEffect(() => {
    if (initialDestinationId) {
      setCustomEnd(initialDestinationId);
    }
  }, [initialDestinationId]);

  // Sync user values if they log in
  useEffect(() => {
    if (currentUser) {
      setCustomName(currentUser.name);
      if (currentUser.phone) {
        setCustomPhone(currentUser.phone);
      }
    }
  }, [currentUser]);

  // Calculations
  const startCity = EGYPT_CITIES.find(c => c.id === customStart);
  const endCity = EGYPT_CITIES.find(c => c.id === customEnd);
  const vehicle = VEHICLE_CLASSES.find(v => v.id === customVehicle) || VEHICLE_CLASSES[1];
  const distanceKm = getRouteDistance(customStart, customEnd);
  
  // Price Formula: basePrice + (distanceKm * pricePerKm)
  const estimatedPrice = vehicle.basePrice + (distanceKm * vehicle.pricePerKm);

  // Vehicle names and descriptions translated dynamically
  const getVehicleTranslation = (vhId: string) => {
    switch (vhId) {
      case 'sedan':
        return {
          name: isAr ? 'سيارة سيدان اقتصادية (تويوتا كورولا / نيسان صني)' : 'Economic Sedan (Toyota Corolla / Nissan Sunny)',
          desc: isAr ? 'مثالية للأزواج أو العائلات الصغيرة الراغبة في رحلة اقتصادية مريحة مع سائق محترف.' : 'Perfect for couples or small families seeking an affordable, private, and comfortable inter-city ride with professional driver.'
        };
      case 'suv':
        return {
          name: isAr ? 'سيارة دفع رباعي فاخرة (كيا سبورتيج / جيب شيروكي)' : 'Premium SUV (Kia Sportage / Jeep Grand Cherokee)',
          desc: isAr ? 'خيار ممتاز للمجموعات الصغيرة التي تريد سعة أكبر للحقائب، وموثوقية عالية على الطرق الصحراوية.' : 'Ideal for small groups or families wanting higher road view, luggage capacity, and premium off-road reliability across Sinai/Desert roads.'
        };
      case 'microbus':
        return {
          name: isAr ? 'ميكروباص سياحي حديث (تويوتا هايس)' : 'Tourist Mini-Van (Toyota HiAce)',
          desc: isAr ? 'المعيار الذهبي لرحلات لم شمل العائلة الكبيرة، مجموعات الأصدقاء، مجهز بتكييف ممتاز مريح.' : 'The gold standard for medium-sized family reunions, tour groups, and corporate groups. Equipped with excellent air-conditioning.'
        };
      case 'coaster':
        return {
          name: isAr ? 'حافلة كوستر فاخرة (تويوتا كوستر)' : 'Luxury Coaster Bus (Toyota Coaster)',
          desc: isAr ? 'حافلة سياحية واسعة عالية السعة، مثالية للرحلات الجماعية الكبيرة والمجموعات السياحية الموجهة.' : 'Spacious high-capacity tourist bus, perfect for large excursions, wedding parties, and professional guided packages.'
        };
      default:
        return { name: vehicle.name, desc: vehicle.description };
    }
  };

  const handleCheckoutPrivate = () => {
    if (!currentUser) {
      onShowAuth();
      showToast(isAr ? 'يرجى تسجيل الدخول لتسجيل الرحلة الخاصة وحفظ تذكرتك' : 'Please log in to book a private charter and save your ticket', 'info');
      return;
    }
    if (customStart === customEnd) {
      showToast(isAr ? 'يرجى اختيار نقطة انطلاق ونقطة وصول مختلفتين لتصميم مسار رحلة صالح' : 'Please select different start and end locations to design a valid route', 'error');
      return;
    }
    if (!customDate) {
      showToast(isAr ? 'يرجى اختيار تاريخ السفر المطلوب بالسيارة الخاصة' : 'Please select a departure date for your private charter', 'error');
      return;
    }
    if (!customPhone.trim()) {
      showToast(isAr ? 'يرجى تزويد رقم الهاتف لتنسيق السائق والسيارة' : 'Please provide a phone number to coordinate with the driver', 'error');
      return;
    }

    const startCityName = isAr ? startCity?.nameAr : startCity?.name;
    const endCityName = isAr ? endCity?.nameAr : endCity?.name;

    const bookingPayload = {
      userId: currentUser.id,
      userName: customName,
      userEmail: currentUser.email,
      userPhone: customPhone,
      tripId: 'custom-private',
      tripTitle: isAr ? `رحلة خاصة: من ${startCity?.nameAr} إلى ${endCity?.nameAr}` : `Private Charter: From ${startCity?.name} to ${endCity?.name}`,
      tripType: 'private',
      travelDate: customDate,
      seatsBooked: customSeats,
      totalPrice: Math.round(estimatedPrice),
      paymentMethod: 'vodafone_cash',
      vehicleType: getVehicleTranslation(vehicle.id).name,
      startLocation: startCityName,
      destination: endCityName,
      routeDistanceKm: distanceKm
    };

    onBookPrivate(bookingPayload);
  };

  // Predefined WhatsApp Link generator for custom request
  const getWhatsAppLink = () => {
    const startName = isAr ? startCity?.nameAr : startCity?.name;
    const endName = isAr ? endCity?.nameAr : endCity?.name;
    const vehicleInfo = getVehicleTranslation(vehicle.id).name;
    
    const text = isAr 
      ? `السلام عليكم، أود حجز رحلة شارتر خاصة مخصصة تماماً عبر نيل باث:\n- نقطة البداية: ${startName}\n- الوجهة: ${endName}\n- فئة السيارة المطلوبة: ${vehicleInfo}\n- تاريخ السفر: ${customDate}\n- عدد الأفراد: ${customSeats} أفراد\n\nأرجو تأكيد السعر وتنسيق الرحلة معي.`
      : `Hello NilePath, I'd like to book/customize a private charter trip:\n- Start Location: ${startName}\n- Destination: ${endName}\n- Vehicle Type: ${vehicleInfo}\n- Travel Date: ${customDate}\n- Group Size: ${customSeats} passengers\n\nPlease confirm availability and details.`;
    
    return `https://wa.me/201140921512?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-8 animate-fade-in" id="private-charter" dir={isAr ? 'rtl' : 'ltr'}>
      
      {/* Intro section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className={`space-y-2 max-w-2xl ${isAr ? 'text-right' : 'text-left'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1A1A1A] text-white rounded-md text-xs font-semibold font-mono">
            <Car className="w-3.5 h-3.5 text-amber-400" />
            {isAr ? 'تأجير سيارات سياحية خاصة مع سائق' : 'Premium Tourist Private Charter with Driver'}
          </div>
          <h2 className="text-2xl md:text-3.5xl font-serif font-bold text-gray-900 leading-tight">
            {isAr ? 'رحلات الشارتر الخاصة الفاخرة' : 'NilePath Premium Private Charters'}
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            {isAr 
              ? 'هل تفضل السفر منفرداً أو بصحبة العائلة بمرونة قصوى؟ صمم الآن رحلتك الخاصة! اختر نقطة البداية والنهاية، نوع السيارة الفاخرة، الموعد المناسب، واحصل على السعر النهائي والدفع الفوري الآمن.' 
              : 'Prefer traveling alone or with your family with absolute flexibility? Design your custom private trip now! Choose your start and end points, vehicle class, date, and get a precise instant estimate.'}
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4 text-amber-950">
          <Sparkles className="w-8 h-8 text-amber-600 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-bold block">{isAr ? 'سائقك المهني والآمن' : 'Your Professional Safe Driver'}</span>
            {isAr 
              ? 'جميع سياراتنا معقمة بالكامل، ومزودة بشبكة واي فاي مجانية وسائقين مرخصين ذوي خبرة بالطرق السياحية بمصر.' 
              : 'All our vehicles are fully sanitized, equipped with free Wi-Fi, and driven by licensed professionals experienced in Egyptian tourist routes.'}
          </div>
        </div>
      </div>

      {/* WhatsApp Banner Option */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-600 text-white p-3 rounded-full">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div className={`text-right ${isAr ? 'text-right' : 'text-left'}`}>
            <h4 className="text-base font-bold text-emerald-950">
              {isAr ? 'هل تود تصميم برنامج مخصص تماماً أو تواصل مباشر؟' : 'Want a completely custom route or direct chat?'}
            </h4>
            <p className="text-xs text-emerald-800">
              {isAr 
                ? 'تواصل معنا مباشرة عبر واتساب لحجز رحلتك الخاصة بالطلب الدقيق مع السائق وتفاصيل محددة.' 
                : 'Chat with us directly on WhatsApp to customize your private trip layout, driver specifications, and specific timings.'}
            </p>
          </div>
        </div>
        <a 
          href={getWhatsAppLink()}
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-extrabold text-xs tracking-wider transition-all shadow-md flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          {isAr ? 'حجز وتفصيل عبر واتساب (01140921512)' : 'Book / Customize via WhatsApp (+201140921512)'}
        </a>
      </div>

      {/* Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Output & Checkout Invoice (5 cols) */}
        <div className="lg:col-span-5 bg-[#1A1A1A] text-white rounded-2xl p-8 flex flex-col justify-between space-y-8 shadow-xl relative overflow-hidden">
          
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div>
                <span className="text-xs text-amber-400 font-bold tracking-widest block font-mono">ESTIMATED QUOTE</span>
                <h4 className="text-lg font-bold text-white">
                  {isAr ? 'تفاصيل الفاتورة الفورية' : 'Instant Estimate Invoice'}
                </h4>
              </div>
              <span className="text-[9px] font-mono text-white/50 border border-white/20 rounded px-2 py-0.5">V1.2</span>
            </div>

            {/* Path details summary */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center text-white/70">
                <span>{isAr ? 'مسار الرحلة الجغرافي' : 'Travel Route Pathway'}</span>
                <span className="font-bold text-white">
                  {isAr ? `من ${startCity?.nameAr} إلى ${endCity?.nameAr}` : `From ${startCity?.name} to ${endCity?.name}`}
                </span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>{isAr ? 'المسافة التقديرية بدقة' : 'Estimated Route Distance'}</span>
                <span className="font-bold text-amber-400 font-mono">{distanceKm} {isAr ? 'كم' : 'km'}</span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>{isAr ? 'الفئة المركبية المختارة' : 'Selected Vehicle Class'}</span>
                <span className="font-bold text-white">{getVehicleTranslation(vehicle.id).name}</span>
              </div>
              <div className="flex justify-between items-center text-white/70">
                <span>{isAr ? 'سعة السيارة القصوى' : 'Maximum Vehicle Capacity'}</span>
                <span className="font-bold text-white">{vehicle.capacity} {isAr ? 'ركاب' : 'passengers'}</span>
              </div>
            </div>

            {/* Price section */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-5 text-center space-y-1">
              <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold font-mono">Total Tour Price</span>
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-3xl font-extrabold text-amber-400 font-mono">{formatPrice(estimatedPrice)}</span>
              </div>
              <p className="text-[10px] text-white/40 leading-relaxed">
                {isAr 
                  ? 'شامل السائق، البنزين، بوابات الرسوم على الطرق، وبدون أي رسوم خفية.' 
                  : 'Includes driver, gasoline, toll gates, and tax. No hidden charges.'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleCheckoutPrivate}
              className="w-full bg-amber-500 hover:bg-amber-600 text-[#1A1A1A] py-3.5 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              {isAr ? 'تأكيد وحجز الرحلة الخاصة الآن' : 'Confirm & Reserve Private Charter'}
            </button>
            
            {/* Added prominent WhatsApp alternative inside invoice container */}
            <a 
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-transparent hover:bg-white/5 border border-emerald-500 text-emerald-400 hover:text-emerald-300 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-emerald-500/10" />
              {isAr ? 'أو احجز وناقش السائق عبر واتساب' : 'Or book & discuss via WhatsApp'}
            </a>

            <p className="text-[10px] text-white/40 text-center">
              {isAr 
                ? '* بمجرد الحجز، سيتم إدراج الرحلة بصفحة "حجوزاتي" وتستطيع تفعيل الدفع بـ فودافون كاش مباشرةً.' 
                : '* Once booked, it will appear in your "My Bookings" tab, allowing you to pay your Vodafone Cash deposit.'}
            </p>
          </div>

        </div>

        {/* Right Column: Interactive Inputs & Vehicle Grid (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-6 flex flex-col justify-between">
          
          {/* Passenger Information Inputs */}
          <div className={`space-y-4 ${isAr ? 'text-right' : 'text-left'}`}>
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-700 font-mono block">
              {isAr ? '1. بيانات التواصل والمسافر' : '1. Traveler & Contact Info'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">{isAr ? 'اسم المسافر بالكامل' : 'Full Name'}</label>
                <div className="relative">
                  <User className={`absolute ${isAr ? 'right-3' : 'left-3'} top-3 w-4 h-4 text-gray-400`} />
                  <input 
                    type="text" 
                    placeholder={isAr ? "سارة محمد الشريف" : "Sara Mohamed"} 
                    className={`w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-xs font-semibold focus:outline-none`}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">{isAr ? 'رقم الهاتف لربط السائق' : 'Phone Number'}</label>
                <div className="relative">
                  <Phone className={`absolute ${isAr ? 'right-3' : 'left-3'} top-3 w-4 h-4 text-gray-400`} />
                  <input 
                    type="text" 
                    placeholder="+201140921512" 
                    className={`w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-xs font-semibold focus:outline-none font-mono`}
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Destination Selector */}
          <div className={`space-y-4 ${isAr ? 'text-right' : 'text-left'}`}>
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-700 font-mono block">
              {isAr ? '2. خط سير الرحلة المخطط' : '2. Scheduled Travel Route'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">{isAr ? 'محطة الانطلاق' : 'Departure Point'}</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                >
                  {EGYPT_CITIES.map(c => (
                    <option key={c.id} value={c.id}>{isAr ? c.nameAr : c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">{isAr ? 'وجهة السفر المقصودة' : 'Destination Point'}</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                >
                  {EGYPT_CITIES.map(c => (
                    <option key={c.id} value={c.id}>{isAr ? c.nameAr : c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500">{isAr ? 'تاريخ السفر' : 'Travel Date'}</label>
                <input 
                  type="date" 
                  className={`w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none ${isAr ? 'text-right' : 'text-left'}`}
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Vehicle Fleet Grid Selection */}
          <div className={`space-y-4 ${isAr ? 'text-right' : 'text-left'}`}>
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-700 font-mono block">
              {isAr ? '3. اختيار المركبة الفاخرة المناسبة' : '3. Choose Luxury Class Vehicle'}
            </span>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {VEHICLE_CLASSES.map((vh) => {
                const isSelected = customVehicle === vh.id;
                const translation = getVehicleTranslation(vh.id);
                return (
                  <div 
                    key={vh.id}
                    onClick={() => setCustomVehicle(vh.id)}
                    className={`border rounded-2xl overflow-hidden p-4 flex flex-col justify-between space-y-3 cursor-pointer transition-all duration-300 ${
                      isSelected 
                        ? 'border-amber-600 bg-amber-50/40 ring-2 ring-amber-500/20' 
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="h-24 rounded-lg overflow-hidden bg-gray-100">
                        <img src={vh.image} alt={translation.name} className="w-full h-full object-cover" />
                      </div>
                      <h5 className="text-xs font-bold text-gray-900 mt-2">{translation.name}</h5>
                      <p className="text-[10px] text-gray-400 leading-normal line-clamp-3">{translation.desc}</p>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-[10px] font-mono">
                      <span className="font-sans text-gray-500">
                        {isAr ? `سعة: ${vh.capacity} ركاب` : `Max: ${vh.capacity} seats`}
                      </span>
                      <span className="font-bold text-amber-600 font-sans">
                        {vh.pricePerKm} {isAr ? 'ج/كم' : 'EGP/km'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
