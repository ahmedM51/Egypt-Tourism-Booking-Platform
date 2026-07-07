import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Users, 
  Sparkles, 
  Check, 
  Eye, 
  Clock, 
  ShieldCheck, 
  ArrowLeft,
  Search,
  X,
  SlidersHorizontal,
  Tag,
  Scale,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw
} from 'lucide-react';
import { Trip, User } from '../types/tourism';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

// Bilingual data dictionary for all seeded trips to ensure 100% Arabic/English support
const tripBilingualData: Record<string, {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  destinationAr: string;
  destinationEn: string;
  durationAr: string;
  durationEn: string;
  startLocationAr: string;
  startLocationEn: string;
  itineraryAr: string[];
  itineraryEn: string[];
}> = {
  'trip-luxor-aswan': {
    titleAr: 'عجائب الفراعنة: الأقصر وأسوان ٤ أيام',
    titleEn: 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey',
    descriptionAr: 'انطلق في رحلة جماعية ساحرة لاستكشاف الكنوز الأثرية في مصر العليا. اختبر المعابد الضخمة، وتجول في وادي الملوك الغامض، وأبحر بالفلوكة النيلية التقليدية، واستكشف التراث النوبي الأصيل.',
    descriptionEn: 'Embark on a magnificent group trip exploring the ancient treasures of Upper Egypt. Experience the colossal temples, walk through the mystical Valley of the Kings, sail on a traditional wooden felucca, and explore Nubian heritage.',
    destinationAr: 'الأقصر وأسوان',
    destinationEn: 'Luxor & Aswan',
    durationAr: '٤ أيام / ٣ ليالٍ',
    durationEn: '4 Days / 3 Nights',
    startLocationAr: 'القاهرة',
    startLocationEn: 'Cairo',
    itineraryAr: [
      'اليوم ١: المغادرة من القاهرة والوصول للأقصر. جولة بالبر الشرقي لمعبدي الأقصر والكرنك.',
      'اليوم ٢: استكشاف البر الغربي: تمثالا ممنون، معبد حتشبسوت، ومقابر وادي الملوك الأثرية.',
      'اليوم ٣: السفر لأسوان وزيارة معبدي كوم أمبو وإدفو. عشاء نوبي فلكلوري تقليدي بالقرية.',
      'اليوم ٤: زيارة معبد فيلة والسد العالي، وجولة اختيارية فجراً لأبو سمبل قبل العودة للقاهرة.'
    ],
    itineraryEn: [
      'Day 1: Departure from Cairo, Arrive in Luxor. Tour Luxor and Karnak Temples on the East Bank.',
      'Day 2: Explore West Bank: Colossi of Memnon, Hatshepsut Temple, and tombs in the Valley of the Kings.',
      'Day 3: Travel to Aswan via Kom Ombo & Edfu Temples. Nubian Village dinner and traditional folklore.',
      'Day 4: Visit Philae Temple, the High Dam, and optional early morning excursion to majestic Abu Simbel. Return journey.'
    ]
  },
  'trip-siwa-oasis': {
    titleAr: 'واحة سيوة: سفاري الصحراء وبحيرات الملح',
    titleEn: 'Siwa Oasis Mystic Desert Safari & Salt Lakes',
    descriptionAr: 'مغامرة ساحرة في واحة سيوة الأسطورية. اسبح في بحيرات الملح فائقة الملوحة لتجربة طفو مذهلة، وتزلج على رمال بحر الرمال الأعظم، وشاهد غروب الشمس الساحر من جزيرة فطناس، واستكشف قلعة شالي الأثرية.',
    descriptionEn: 'An immersive getaway to Siwa Oasis. Swim in the hyper-saline salt pools, sandboard on the Great Sand Sea, watch the sunset from Fatnas Island, and explore the ancient fortress of Shali built of kersheef mud-brick.',
    destinationAr: 'واحة سيوة',
    destinationEn: 'Siwa Oasis',
    durationAr: '٣ أيام / ٢ ليلة',
    durationEn: '3 Days / 2 Nights',
    startLocationAr: 'القاهرة',
    startLocationEn: 'Cairo',
    itineraryAr: [
      'اليوم ١: القيادة عبر الطريق الصحراوي من القاهرة. الاستحمام في عين كليوباترا وغروب الشمس من قلعة شالي.',
      'اليوم ٢: مغامرة سيارات الدفع الرباعي 4x4 في بحر الرمال الأعظم، والعيون الكبريتية الساخنة، والتزلج على الرمال وعشاء كامب فاير بدوي.',
      'اليوم ٣: الطفو ببحيرات الملح الشهيرة، زيارة معبد وحي آمون، وشراء التمور والزيتون قبل العودة.'
    ],
    itineraryEn: [
      'Day 1: Scenic desert highway drive from Cairo. Cleopatra\'s Spring swim and sunset from Shali Fortress.',
      'Day 2: Adventure 4x4 dunes tour in Great Sand Sea, hot springs dipping, sandboarding, and traditional camp fire dinner.',
      'Day 3: Floating in famous Salt Lakes, visit Temple of Oracle of Amun, and local dates & olives shopping before return.'
    ]
  },
  'trip-dahab-sinai': {
    titleAr: 'دهب البوهيمية: البلوهول ومغامرة وادي قني',
    titleEn: 'Bohemian Dahab: Blue Hole & Sinai Canyon Adventure',
    descriptionAr: 'اكتشف الأجواء البوهيمية الهادئة والفريدة في دهب. استمتع بالسنوركلينج في البلوهول والكانوين، وهايكنج المسبح الثلاثي الدافئ، واستمتع بسهرات البدو تحت النجوم بوادي قني، وتجربة صعود جبل موسى.',
    descriptionEn: 'Discover the relaxed bohemian atmosphere of Dahab. Snorkel at the Blue Hole and Canyon, hike the colorful Three Pools, relax at Bedouin mountain campfires, and watch the sun rise from the top of Mount Sinai.',
    destinationAr: 'دهب',
    destinationEn: 'Dahab',
    durationAr: '٣ أيام / ٢ ليلة',
    durationEn: '3 Days / 2 Nights',
    startLocationAr: 'القاهرة',
    startLocationEn: 'Cairo',
    itineraryAr: [
      'اليوم ١: التحرك ليلاً من القاهرة. الوصول لدهب والتسكين، والسنوركلينج بالمسبح الثلاثي وسهرة بدوية بوادي قني.',
      'اليوم ٢: رحلة للبلوهول والبلولاجون الشهيرين عالمياً باللانش السريع والسنوركلينج واستكشاف الشعاب المرجانية.',
      'اليوم ٣: مغامرة اختيارية لقمة جبل موسى فجراً، والاسترخاء بممشى دهب وشراء الهدايا والعودة ظهراً.'
    ],
    itineraryEn: [
      'Day 1: Night drive from Cairo through Sinai. Rest at beach hotel. Snorkeling at Three Pools and cozy Bedouin dinner in Wadi Qnai.',
      'Day 2: Day excursion to world-famous Blue Hole snorkeling/diving, and Blue Lagoon speed boat trip.',
      'Day 3: Optional Mount Sinai sunrise hike. Relaxing in Dahab promenade cafe, souvenir buying, and return afternoon drive.'
    ]
  },
  'trip-fayoum-oasis': {
    titleAr: 'هروب الفيوم البيئي: وادي الريان وقرية تونس',
    titleEn: 'Fayoum Eco-Escape: Wadi El-Rayan & Tunis Village',
    descriptionAr: 'الهروب المثالي لمحبي الفنون والطبيعة والهدوء الريفي. استكشف شلالات وادي الريان الطبيعية، وزر قرية تونس لتعلم الخزف، وقم بزيارة وادي الحيتان الأثري المسجل باليونسكو لحفريات الحيتان الغامضة.',
    descriptionEn: 'The ultimate weekend escape for art and nature lovers. Explore the natural waterfalls of Wadi El Rayan, visit Tunis pottery village, and hike the UNESCO World Heritage Wadi El Hitan fossil site in the desert.',
    destinationAr: 'الفيوم',
    destinationEn: 'Fayoum',
    durationAr: 'رحلة اليوم الواحد',
    durationEn: '1 Day Trip',
    startLocationAr: 'القاهرة',
    startLocationEn: 'Cairo',
    itineraryAr: [
      '٠٧:٠٠ ص: التحرك من القاهرة.',
      '٠٩:٠٠ ص: الوصول للفيوم، جولة ببحيرة قارون وشلالات وادي الريان الساحرة.',
      '١٢:٠٠ م: سفاري سيارات 4x4 للبحيرة السحرية والتزلج على الرمال وعشاء بدوي بالكامب.',
      '٠٣:٣٠ م: جولة بقرية تونس للخزف وورش عمل طينية تفاعلية.',
      '٠٥:٠٠ م: جولة مرشدة بمتحف حفريات وادي الحيتان الأثري. ٠٧:٠٠ م: بدء العودة للقاهرة.'
    ],
    itineraryEn: [
      '07:00 AM: Departure from Cairo.',
      '09:00 AM: Arrival in Fayoum, sightseeing at Lake Qarun and Wadi El-Rayan waterfalls.',
      '12:00 PM: 4x4 desert safari to Magic Lake, sandboarding, and Bedouin lunch camp.',
      '03:30 PM: Walk through Tunis pottery village, optional clay workshop.',
      '05:00 PM: Guided tour of Wadi El Hitan Fossil museum. 07:00 PM: Travel back to Cairo.'
    ]
  },
  'trip-alexandria-royal': {
    titleAr: 'جولة الإسكندرية الملكية والتراث اليوناني الروماني',
    titleEn: 'Alexandria Royal Day Tour & Greco-Roman Legacy',
    descriptionAr: 'رحلة مميزة إلى شواطئ البحر الأبيض المتوسط بالإسكندرية، لاستكشاف إرث الإسكندر الأكبر والتاريخ اليوناني الروماني. زر مقابر كوم الشقافة وعمود السواري، وقلعة قايتباي وحدائق المنتزه الملكية الفاخرة.',
    descriptionEn: 'Travel along the Mediterranean shore to Alexandria, exploring the legacy of Alexander the Great. Visit Roman ruins, the colossal bibliotheca, and stroll through the royal gardens of Montazah Palace overlooking the sea.',
    destinationAr: 'الإسكندرية',
    destinationEn: 'Alexandria',
    durationAr: 'رحلة اليوم الواحد',
    durationEn: '1 Day Trip',
    startLocationAr: 'القاهرة',
    startLocationEn: 'Cairo',
    itineraryAr: [
      '٠٧:٣٠ ص: التحرك من نقاط التجمع بالقاهرة.',
      '١٠:٣٠ ص: جولة بمقابر كوم الشقافة الأثرية وعمود السواري.',
      '١٢:٣٠ م: زيارة قلعة قايتباي المهيبة المطلة على ميناء الإسكندرية القديم.',
      '٠٢:٠٠ م: غداء مأكولات بحرية فاخر على ساحل البحر مباشرة.',
      '٠٣:٣٠ م: جولة بمكتبة الإسكندرية وحدائق قصر المنتزه الملكية الفريدة.',
      '٠٦:٣٠ م: التحرك وبدء العودة للقاهرة.'
    ],
    itineraryEn: [
      '07:30 AM: Pick up from Cairo.',
      '10:30 AM: Tour of Catacombs of Kom El Shoqafa and Pompey Pillar.',
      '12:30 PM: Visit majestic Citadel of Qaitbay overlooking the old harbor.',
      '02:00 PM: Seafood lunch by the Mediterranean Sea.',
      '03:30 PM: Tour of Bibliotheca Alexandrina and Montazah Palace Gardens.',
      '06:30 PM: Head back to Cairo.'
    ]
  }
};

// Localize utility to translate trip objects on-the-fly
const getLocalizedTrip = (trip: Trip, isAr: boolean) => {
  const local = tripBilingualData[trip.id];
  if (!local) return trip;
  return {
    ...trip,
    title: isAr ? local.titleAr : local.titleEn,
    description: isAr ? local.descriptionAr : local.descriptionEn,
    destination: isAr ? local.destinationAr : local.destinationEn,
    duration: isAr ? local.durationAr : local.durationEn,
    startLocation: isAr ? local.startLocationAr : local.startLocationEn,
    itinerary: isAr ? local.itineraryAr : local.itineraryEn
  };
};

// Arabic mapping to support high-fidelity bilingual search on seeded trips
const tripArabicMapping: Record<string, { titleAr: string; destinationAr: string; keywords: string[] }> = {
  'trip-luxor-aswan': {
    titleAr: 'عجائب الفراعنة الأقصر وأسوان رحلة أربعة أيام النيل فرعوني معبد معابد الكرنك وادي الملوك حتشبسوت',
    destinationAr: 'الأقصر أسوان الصعيد جنوب مصر',
    keywords: ['luxor', 'aswan', 'pharaoh', 'الأقصر', 'أسوان', 'الكرنك', 'الملوك', 'فرعون', 'معبد']
  },
  'trip-siwa-oasis': {
    titleAr: 'واحة سيوة سفاري الصحراء الغامضة وبحيرات الملح شالي كليوباترا بحيرة الملح قلعة شالي الفتناس رملي',
    destinationAr: 'واحة سيوة سيوة الصحراء الغربية',
    keywords: ['siwa', 'oasis', 'salt lakes', 'سيوة', 'واحه', 'سيوة', 'ملح', 'بحيرات', 'شالي', 'سفاري']
  },
  'trip-dahab-sinai': {
    titleAr: 'دهب البوهيمية الثقب الأزرق ومغامرة وادي سيناء المسبح الثلاثي جبل موسى كاترين وادي قني بلوهول',
    destinationAr: 'دهب سيناء جنوب سيناء البحر الأحمر',
    keywords: ['dahab', 'sinai', 'blue hole', 'دهب', 'سيناء', 'البحر الاحمر', 'بلو هول', 'الثقب الازرق', 'الغوص']
  },
  'trip-fayoum-oasis': {
    titleAr: 'هروب الفيوم البيئي وادي الريان وقرية تونس شلالات وادي الحيتان بحيرة قارون بحيره',
    destinationAr: 'الفيوم وادي الريان قرية تونس',
    keywords: ['fayoum', 'tunis village', 'whales', 'الفيوم', 'الريان', 'تونس', 'شلالات', 'قارون', 'الحيتان']
  },
  'trip-alexandria-royal': {
    titleAr: 'جولة الإسكندرية الملكية اليومية والإرث اليوناني الروماني مكتبة الإسكندرية قلعة قايتباي المنتزه عمود السواري الكوم الشقافة اسكندرية عروس البحر',
    destinationAr: 'الإسكندرية اسكندرية عروس البحر الابيض المتوسط',
    keywords: ['alexandria', 'alex', 'qaitbay', 'الاسكندرية', 'اسكندرية', 'قايتباي', 'المنتزه', 'مكتبة', 'بحر']
  }
};

function normalizeArabic(text: string): string {
  return text
    .replace(/[أإآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ئ/g, 'ء')
    .replace(/ؤ/g, 'ء')
    .replace(/[\u064B-\u065F]/g, '') // remove diacritics
    .toLowerCase()
    .trim();
}

interface TripListProps {
  trips: Trip[];
  currentUser: User | null;
  onBookTrip: (trip: Trip, seats: number, date: string) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onShowAuth: () => void;
  initialSearchDestination?: string;
  setInitialSearchDestination?: (val: string) => void;
}

export default function TripList({ 
  trips, 
  currentUser, 
  onBookTrip, 
  showToast, 
  onShowAuth,
  initialSearchDestination,
  setInitialSearchDestination
}: TripListProps) {
  const { formatPrice } = useCurrency();
  const { language, isRtl } = useLanguage();
  const isAr = language === 'ar';

  // Map trips to fully localized trip content based on selected language
  const localizedTrips = trips.map(trip => getLocalizedTrip(trip, isAr));
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [bookingSeats, setBookingSeats] = useState(1);
  const [bookingDate, setBookingDate] = useState('');
  const [searchDestination, setSearchDestination] = useState(initialSearchDestination || '');

  useEffect(() => {
    if (initialSearchDestination !== undefined) {
      setSearchDestination(initialSearchDestination);
    }
  }, [initialSearchDestination]);
  const [durationFilter, setDurationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedDetailedTrip, setSelectedDetailedTrip] = useState<Trip | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [lightboxRotation, setLightboxRotation] = useState(0);

  useEffect(() => {
    setGalleryIndex(0);
    setIsLightboxOpen(false);
    setLightboxScale(1);
    setLightboxRotation(0);
  }, [selectedDetailedTrip]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen || !selectedDetailedTrip) return;
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
        setLightboxScale(1);
        setLightboxRotation(0);
      } else if (e.key === 'ArrowLeft') {
        // RTL gallery navigation
        setGalleryIndex(prev => {
          const imgs = selectedDetailedTrip.images || [];
          if (imgs.length <= 1) return prev;
          return prev === 0 ? imgs.length - 1 : prev - 1;
        });
        setLightboxScale(1);
        setLightboxRotation(0);
      } else if (e.key === 'ArrowRight') {
        setGalleryIndex(prev => {
          const imgs = selectedDetailedTrip.images || [];
          if (imgs.length <= 1) return prev;
          return prev === imgs.length - 1 ? 0 : prev + 1;
        });
        setLightboxScale(1);
        setLightboxRotation(0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, selectedDetailedTrip]);

  const toggleCompareTrip = (tripId: string) => {
    if (selectedCompareIds.includes(tripId)) {
      setSelectedCompareIds(prev => prev.filter(id => id !== tripId));
    } else {
      if (selectedCompareIds.length >= 3) {
        showToast('يمكنك مقارنة ما يصل إلى 3 رحلات فقط', 'info');
        return;
      }
      setSelectedCompareIds(prev => [...prev, tripId]);
    }
  };

  useEffect(() => {
    if (selectedCompareIds.length === 0) {
      setShowCompareModal(false);
    }
  }, [selectedCompareIds]);

  const filteredTrips = localizedTrips.filter(trip => {
    // Duration filter
    let matchesDuration = true;
    if (durationFilter === 'short') {
      matchesDuration = trip.duration.includes('1') || trip.duration.includes('2') || trip.duration.includes('3');
    } else if (durationFilter === 'long') {
      matchesDuration = !trip.duration.includes('1') && !trip.duration.includes('2') && !trip.duration.includes('3');
    }

    // Category filter
    let matchesCategory = true;
    if (categoryFilter !== 'all') {
      matchesCategory = trip.category === categoryFilter;
    }

    // Price filter
    const matchesPrice = trip.pricePerSeat <= maxPrice;

    // Date availability filter
    let matchesDate = true;
    if (selectedDate) {
      matchesDate = !!trip.dates?.includes(selectedDate);
    }

    // Search filter
    const query = searchDestination.trim();
    if (!query) {
      return matchesDuration && matchesCategory && matchesPrice && matchesDate && trip.type === 'public';
    }

    const normalizedQuery = normalizeArabic(query);
    
    // Check English attributes
    const englishMatch = 
      trip.title.toLowerCase().includes(query.toLowerCase()) ||
      trip.destination.toLowerCase().includes(query.toLowerCase()) ||
      trip.description.toLowerCase().includes(query.toLowerCase());

    // Check Arabic mapping
    const mapping = tripArabicMapping[trip.id];
    let arabicMatch = false;
    if (mapping) {
      const normalizedTitleAr = normalizeArabic(mapping.titleAr);
      const normalizedDestAr = normalizeArabic(mapping.destinationAr);
      const normalizedKeywords = mapping.keywords.map(normalizeArabic);
      
      arabicMatch = 
        normalizedTitleAr.includes(normalizedQuery) ||
        normalizedDestAr.includes(normalizedQuery) ||
        normalizedKeywords.some(kw => kw.includes(normalizedQuery));
    }

    const matchesSearch = englishMatch || arabicMatch;

    return matchesSearch && matchesDuration && matchesCategory && matchesPrice && matchesDate && trip.type === 'public';
  });

  const handleOpenBooking = (trip: Trip) => {
    setActiveTrip(trip);
    setBookingSeats(1);
    if (trip.dates && trip.dates.length > 0) {
      setBookingDate(trip.dates[0]);
    } else {
      setBookingDate(new Date().toISOString().split('T')[0]);
    }
  };

  const handleConfirmBooking = () => {
    if (!currentUser) {
      onShowAuth();
      showToast('يرجى تسجيل الدخول أو إنشاء حساب لإتمام الحجز بنجاح', 'info');
      return;
    }
    if (!bookingDate) {
      showToast('يرجى اختيار تاريخ السفر المفضل من المواعيد المتاحة', 'error');
      return;
    }
    if (activeTrip) {
      onBookTrip(activeTrip, bookingSeats, bookingDate);
      setActiveTrip(null);
    }
  };

  const handleBookFromCompare = (trip: Trip) => {
    setShowCompareModal(false);
    handleOpenBooking(trip);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="trips-section" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Search and Advanced Filters panel */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-6 items-stretch md:items-center justify-between border-b border-gray-100 pb-5">
          <div className={`${isAr ? 'text-right' : 'text-left'} w-full md:w-auto`} dir={isRtl ? 'rtl' : 'ltr'}>
            <h3 className={`text-lg font-bold text-gray-900 flex items-center gap-2 ${isAr ? 'justify-end' : 'justify-start'}`}>
              {!isAr && <Compass className="w-5 h-5 text-amber-600 animate-spin-slow" />}
              <span>{isAr ? 'برامجنا السياحية المنظمة' : 'Our Organized Group Tours'}</span>
              {isAr && <Compass className="w-5 h-5 text-amber-600 animate-spin-slow" />}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              {isAr 
                ? 'رحلات جماعية فاخرة شاملة الانتقالات، الفنادق، الإرشاد السياحي، وتذاكر المزارات.' 
                : 'Premium group trips including transport, top-tier hotels, tour guidance, and site tickets.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto" dir={isRtl ? 'rtl' : 'ltr'}>
            {/* Real-time Bilingual Search Input */}
            <div className="relative flex-1 sm:w-80">
              <input 
                type="text" 
                placeholder={isAr ? "ابحث عن رحلة، مدينة، أو معالم..." : "Search for a trip, city, or landmarks..."}
                className={`w-full bg-gray-50 border border-gray-200 hover:border-gray-300 focus:border-[#C69C6D] focus:bg-white text-xs font-semibold ${isAr ? 'pr-10 pl-10 text-right' : 'pl-10 pr-10 text-left'} py-3 rounded-xl focus:outline-none transition-all placeholder:text-gray-400 shadow-inner`}
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
              <div className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}>
                <Search className="w-4 h-4" />
              </div>
              {searchDestination && (
                <button 
                  onClick={() => setSearchDestination('')}
                  className={`absolute ${isAr ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200/50 transition-all`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            
            <button
              onClick={() => {
                setCategoryFilter('all');
                setMaxPrice(6000);
                setSelectedDate('');
                setDurationFilter('all');
                setSearchDestination('');
              }}
              className="px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title={isAr ? "إعادة تعيين الفلاتر" : "Reset Filters"}
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-600" />
              <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" dir={isRtl ? 'rtl' : 'ltr'}>
          {/* Category Filter */}
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider block">
              {isAr ? 'تصنيف البرنامج' : 'Tour Category'}
            </label>
            <div className="relative">
              <select 
                className={`w-full bg-gray-50 border border-gray-200 hover:border-gray-300 text-xs font-bold ${isAr ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} py-3 rounded-xl focus:outline-none transition-all appearance-none cursor-pointer`}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">{isAr ? 'كل التصنيفات' : 'All Categories'}</option>
                <option value="historical">{isAr ? '🏛️ تاريخي وثقافي' : '🏛️ History & Culture'}</option>
                <option value="relaxation">{isAr ? '🏖️ استجمام واسترخاء' : '🏖️ Relaxation & Leisure'}</option>
                <option value="adventure">{isAr ? '🐫 مغامرة وسفاري' : '🐫 Adventure & Safari'}</option>
              </select>
              <div className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none`}>
                <Tag className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Price Range Filter */}
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                {maxPrice} {isAr ? 'ج.م' : 'EGP'}
              </span>
              <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider block">
                {isAr ? 'الحد الأقصى للسعر' : 'Max Budget Price'}
              </label>
            </div>
            <div className="flex items-center gap-3 py-1">
              <span className="text-[10px] text-gray-400 font-mono">500</span>
              <input 
                type="range" 
                min="500" 
                max="6000" 
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-amber-600 focus:outline-none"
              />
              <span className="text-[10px] text-gray-400 font-mono">6000</span>
            </div>
          </div>

          {/* Date Availability Filter */}
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider block">
              {isAr ? 'تاريخ السفر المتاح' : 'Available Travel Date'}
            </label>
            <div className="relative">
              <input 
                type="date" 
                className={`w-full bg-gray-50 border border-gray-200 hover:border-gray-300 text-xs font-bold ${isAr ? 'pr-10 pl-10 text-right' : 'pl-10 pr-10 text-left'} py-2.5 rounded-xl focus:outline-none transition-all cursor-pointer`}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
              <div className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none`}>
                <Calendar className="w-4 h-4" />
              </div>
              {selectedDate && (
                <button 
                  onClick={() => setSelectedDate('')}
                  className={`absolute ${isAr ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-0.5 rounded-full hover:bg-gray-200 transition-all`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Duration Filter */}
          <div className={`space-y-2 ${isAr ? 'text-right' : 'text-left'}`}>
            <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider block">
              {isAr ? 'مدة الرحلة' : 'Trip Duration'}
            </label>
            <div className="relative">
              <select 
                className={`w-full bg-gray-50 border border-gray-200 hover:border-gray-300 text-xs font-bold ${isAr ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} py-3 rounded-xl focus:outline-none transition-all appearance-none cursor-pointer`}
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
              >
                <option value="all">{isAr ? 'كل مدد الإقامة' : 'All Durations'}</option>
                <option value="short">{isAr ? 'قصيرة (1 - 3 أيام)' : 'Short (1 - 3 Days)'}</option>
                <option value="long">{isAr ? 'طويلة (أكثر من 3 أيام)' : 'Long (Over 3 Days)'}</option>
              </select>
              <div className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none`}>
                <Clock className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time search query feedback */}
      {searchDestination.trim() && (
        <div className="text-right text-xs text-gray-500 bg-amber-50/50 border border-amber-100 p-3 rounded-xl flex justify-between items-center" dir="rtl">
          <span>
            نتائج البحث عن: <strong className="text-amber-800">"{searchDestination}"</strong>
          </span>
          <span className="font-bold text-gray-700">
            تم العثور على {filteredTrips.length} {filteredTrips.length === 1 ? 'رحلة' : 'رحلات'}
          </span>
        </div>
      )}

      {/* Grid of trips */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTrips.map((trip, idx) => (
          <motion.div 
            key={trip.id} 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ 
              y: -8, 
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              borderColor: "rgba(198, 156, 109, 0.4)"
            }}
            onClick={() => setSelectedDetailedTrip(trip)}
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col group h-full cursor-pointer transition-all hover:border-amber-500/40"
          >
            {/* Image section with labels */}
            <div className="relative h-56 overflow-hidden bg-gray-100">
              <img 
                src={trip.images?.[0] || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600'} 
                alt={trip.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              
              <div className="absolute top-4 right-4 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm">
                مجموعة عامة
              </div>

              {trip.isFeatured && (
                <div className="absolute top-4 left-4 bg-white/95 text-[#1A1A1A] text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded flex items-center gap-1 shadow-sm">
                  <Sparkles className="w-3 h-3 text-amber-500" /> المميز
                </div>
              )}

              {/* Compare toggle button */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompareTrip(trip.id);
                }}
                className={`absolute z-10 bottom-4 left-4 text-[10px] font-bold tracking-wider px-2.5 py-1.5 rounded-md flex items-center gap-1.5 shadow-md transition-all cursor-pointer ${
                  selectedCompareIds.includes(trip.id)
                    ? 'bg-amber-600 text-white border border-amber-500 font-extrabold'
                    : 'bg-white/90 hover:bg-white text-gray-800 border border-gray-100 hover:border-amber-200'
                }`}
              >
                {selectedCompareIds.includes(trip.id) ? (
                  <>
                    <Check className="w-3 h-3 text-white" />
                    <span>مختار للمقارنة</span>
                  </>
                ) : (
                  <>
                    <Scale className="w-3 h-3 text-amber-600" />
                    <span>قارن</span>
                  </>
                )}
              </button>

              <div className="absolute bottom-4 right-4 text-right">
                <span className="text-[10px] uppercase font-mono tracking-widest text-amber-300 font-bold block">العرض الحالي</span>
                <span className="text-white font-serif font-bold text-lg">{trip.destination}</span>
              </div>
            </div>

            {/* Content section */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                {trip.category && (
                  <div className="text-right" dir="rtl">
                    <span className="text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      {trip.category === 'historical' ? '🏛️ تاريخي وثقافي' : trip.category === 'relaxation' ? '🏖️ استجمام واسترخاء' : '🐫 مغامرة وسفاري'}
                    </span>
                  </div>
                )}
                <h4 className="text-base font-serif font-bold text-gray-900 group-hover:text-amber-600 transition-colors leading-snug text-right mt-1" dir="rtl">
                  {trip.title}
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed text-right line-clamp-2" dir="rtl">
                  {trip.description}
                </p>
                <div className="flex items-center gap-1.5 text-amber-600 text-[10px] font-extrabold mt-1.5 justify-end">
                  <span>عرض التفاصيل والبرنامج الكامل</span>
                  <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Trip spec indicators */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-100 text-center text-[11px] font-mono text-gray-500 font-bold">
                <div className="flex flex-col items-center gap-1 border-r border-gray-100">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>المدة</span>
                  <span className="text-gray-900 font-sans mt-0.5">{trip.duration}</span>
                </div>
                <div className="flex flex-col items-center gap-1 border-r border-gray-100">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>الانطلاق</span>
                  <span className="text-gray-900 font-sans mt-0.5">{trip.startLocation}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-600" />
                  <span>المقاعد</span>
                  <span className="text-gray-900 font-sans mt-0.5">{trip.availableSeats || trip.totalSeats} مقعد</span>
                </div>
              </div>

              {/* Price and Action row */}
              <div className="flex justify-between items-center pt-2">
                <div>
                  <span className="text-xl font-bold text-[#1A1A1A] font-mono">{formatPrice(trip.pricePerSeat)}</span>
                  <span className="text-[10px] text-gray-400 font-bold mr-1">/ فرد</span>
                </div>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenBooking(trip);
                  }}
                  className="bg-[#1A1A1A] hover:bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  احجز مقعدك
                </button>
              </div>
            </div>

          </motion.div>
        ))}

        {filteredTrips.length === 0 && (
          <div className="col-span-1 md:col-span-3 bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500">
            لا توجد رحلات عامة مطابقة لعملية البحث الحالية.
          </div>
        )}
      </div>

      {/* Booking Dialog Modal */}
      {activeTrip && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full overflow-hidden shadow-2xl animate-scale-in">
            
            <div className="relative h-48 bg-gray-100">
              <img 
                src={activeTrip.images?.[0] || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600'} 
                alt={activeTrip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <button 
                onClick={() => setActiveTrip(null)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-all"
              >
                &times;
              </button>
              <div className="absolute bottom-4 left-4 right-4 text-right">
                <span className="text-xs text-amber-300 font-bold uppercase tracking-widest">تأكيد حجز مقعدك</span>
                <h4 className="text-lg font-serif font-bold text-white mt-1">{activeTrip.title}</h4>
              </div>
            </div>

            <div className="p-6 space-y-6" dir="rtl">
              <p className="text-xs text-gray-500 leading-relaxed text-right">
                سعداء بانضمامك لرحلتنا الفاخرة! يرجى اختيار التواريخ وعدد المقاعد المناسبة للبدء في تجهيز تذاكر الركوب الخاصة بك.
              </p>

              {/* Dynamic Inputs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block text-right">
                    عدد المقاعد المطلوبة
                  </label>
                  <select 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                    value={bookingSeats}
                    onChange={(e) => setBookingSeats(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num}>{num} {num === 1 ? 'فرد واحد' : num === 2 ? 'فردين' : 'أفراد'}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 block text-right">
                    تاريخ السفر المفضل
                  </label>
                  <select 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                  >
                    {activeTrip.dates?.map((dt, i) => (
                      <option key={i} value={dt}>{dt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Package Inclusion summary */}
              <div className="bg-[#FBFBFA] border border-gray-200 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-bold text-gray-500 pb-2 border-b border-gray-100">
                  <span>تفاصيل الفاتورة المقدرة</span>
                  <span>المبلغ الكلي</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>سعر التذكرة للفرد الواحد</span>
                  <span className="font-mono">{formatPrice(activeTrip.pricePerSeat)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>عدد الأفراد ({bookingSeats})</span>
                  <span>&times; {bookingSeats}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-dashed border-gray-200 pt-2">
                  <span>إجمالي السعر النهائي</span>
                  <span className="font-mono text-amber-600 font-extrabold">{formatPrice(activeTrip.pricePerSeat * bookingSeats)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={handleConfirmBooking}
                  className="flex-1 bg-[#1A1A1A] hover:bg-amber-600 text-white text-xs font-bold py-3 rounded-xl transition-all duration-200"
                >
                  إرسال طلب الحجز الآن
                </button>
                <button 
                  onClick={() => setActiveTrip(null)}
                  className="px-5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-all duration-200"
                >
                  إلغاء
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {selectedCompareIds.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white shadow-2xl px-6 py-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 z-40 max-w-2xl w-[90%] border border-amber-500/30"
            dir="rtl"
          >
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="bg-amber-500 text-white p-2 rounded-xl">
                <Scale className="w-5 h-5" />
              </div>
              <div className="text-right">
                <h5 className="text-xs font-bold">مقارنة البرامج ({selectedCompareIds.length}/3)</h5>
                <p className="text-[10px] text-gray-300 mt-0.5">
                  {selectedCompareIds.length < 2 
                    ? 'اختر رحلة أخرى لبدء المقارنة الفورية'
                    : 'قارن بين الرحلات المختارة لمعرفة الفروق والمزايا'
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              {/* Thumbnails */}
              <div className="flex gap-2 mr-2">
                {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                  <div key={trip.id} className="relative group w-10 h-10 rounded-lg overflow-hidden border border-white/20 bg-gray-800">
                    <img src={trip.images?.[0]} alt={trip.title} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => toggleCompareTrip(trip.id)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                      title="إزالة"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowCompareModal(true)}
                disabled={selectedCompareIds.length < 2}
                className={`text-[11px] font-extrabold px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
                  selectedCompareIds.length >= 2 
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20' 
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                }`}
              >
                قارن الآن
              </button>

              <button 
                onClick={() => setSelectedCompareIds([])}
                className="text-gray-400 hover:text-white transition-colors text-[10px] font-bold px-2 py-1 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Modal Dialog */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl border border-gray-200 max-w-5xl w-full overflow-hidden shadow-2xl"
            dir="rtl"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="text-right">
                <h4 className="text-lg font-serif font-bold text-gray-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-amber-600" />
                  <span>مقارنة البرامج السياحية</span>
                </h4>
                <p className="text-xs text-gray-400 mt-1">مقارنة تفصيلية للمزايا والأسعار والخدمات لمساعدتك في اتخاذ القرار الأمثل.</p>
              </div>
              <button 
                onClick={() => setShowCompareModal(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 p-2 rounded-full transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content / Comparison Table */}
            <div className="p-6 overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100 bg-[#FBFBFA]">
                    <th className="py-4 px-4 text-xs font-extrabold text-gray-400 tracking-wider w-[180px]">المواصفة / البرنامج</th>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <th key={trip.id} className="py-4 px-6 text-center">
                        <div className="flex flex-col items-center space-y-2">
                          <div className="w-24 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-sm relative group">
                            <img src={trip.images?.[0]} alt={trip.title} className="w-full h-full object-cover" />
                            {trip.isFeatured && (
                              <span className="absolute top-1 left-1 bg-amber-500 text-white text-[7px] px-1 py-0.5 rounded font-black">مميز</span>
                            )}
                            <button
                              onClick={() => toggleCompareTrip(trip.id)}
                              className="absolute top-1 right-1 bg-black/50 hover:bg-red-600 text-white p-1 rounded-full transition-all cursor-pointer opacity-80 hover:opacity-100 shadow-sm"
                              title="إزالة من المقارنة"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </div>
                          <h5 className="text-xs font-bold text-gray-900 line-clamp-1 max-w-[180px]">{trip.title}</h5>
                          <span className="text-[10px] text-gray-400 font-bold block">{trip.destination}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Category */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">تصنيف الرحلة</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center">
                        <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full inline-block">
                          {trip.category === 'historical' ? '🏛️ تاريخي وثقافي' : trip.category === 'relaxation' ? '🏖️ استجمام واسترخاء' : '🐫 مغامرة وسفاري'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Price */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">السعر للفرد الواحد</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center">
                        <span className="text-sm font-bold text-[#1A1A1A] font-mono">{formatPrice(trip.pricePerSeat)}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Duration */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">مدة الرحلة</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center text-xs font-bold text-gray-800">
                        <div className="flex items-center justify-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>{trip.duration}</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Start Location */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">مكان الانطلاق والتجمع</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center text-xs font-bold text-gray-800">
                        <div className="flex items-center justify-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-600" />
                          <span>{trip.startLocation}</span>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Available Seats */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">المقاعد المتاحة حالياً</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center text-xs font-bold">
                        <span className="text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                          {trip.availableSeats || trip.totalSeats} مقعد متاح
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Dates */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">التواريخ المتاحة</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center">
                        <div className="flex flex-wrap gap-1 justify-center max-w-[200px] mx-auto">
                          {trip.dates?.map((dt, idx) => (
                            <span key={idx} className="text-[10px] font-mono font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              {dt}
                            </span>
                          )) || <span className="text-gray-400 text-[10px]">-</span>}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Highlights / Inclusions */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">أبرز معالم البرنامج المشمولة</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-right text-xs text-gray-600 leading-relaxed max-w-[220px]">
                        <ul className="space-y-1 list-disc list-inside">
                          {trip.itinerary.slice(0, 3).map((item, index) => (
                            <li key={index} className="line-clamp-2">{item}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Call to action */}
                  <tr>
                    <td className="py-4 px-4 text-xs font-bold text-gray-500 bg-gray-50/30">حجز المقعد</td>
                    {localizedTrips.filter(t => selectedCompareIds.includes(t.id)).map(trip => (
                      <td key={trip.id} className="py-4 px-6 text-center">
                        <button
                          onClick={() => handleBookFromCompare(trip)}
                          className="bg-[#1A1A1A] hover:bg-amber-600 text-white text-xs font-bold px-5 py-2 rounded-xl transition-all duration-200 cursor-pointer shadow-sm w-full max-w-[150px]"
                        >
                          احجز الآن
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedCompareIds([])}
                className="text-xs text-red-600 hover:bg-red-50 font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                مسح جميع الرحلات المختارة
              </button>
              <button
                onClick={() => setShowCompareModal(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold px-5 py-2 rounded-xl transition-all cursor-pointer"
              >
                إغلاق المقارنة
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Selected Trip Details Modal */}
      {selectedDetailedTrip && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-3xl border border-gray-200 max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            dir="rtl"
          >
            {/* Gallery Column */}
            <div className="w-full md:w-1/2 bg-gray-950 flex flex-col justify-between relative min-h-[260px] md:min-h-[480px]">
              {/* Close Button on Mobile over image */}
              <button 
                onClick={() => setSelectedDetailedTrip(null)}
                className="absolute top-4 right-4 z-20 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-all cursor-pointer block md:hidden"
                title="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Lightbox Trigger overlay button */}
              <button 
                onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); setLightboxScale(1); setLightboxRotation(0); }}
                className="absolute top-4 left-4 z-20 bg-amber-600 hover:bg-amber-500 text-white p-2.5 rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-1.5 text-xs font-bold"
                title="تنشيط التكبير التفاعلي"
              >
                <ZoomIn className="w-4 h-4 text-white" />
                <span>تكبير الصورة</span>
              </button>

              {/* Main Image View */}
              <div 
                onClick={() => { setIsLightboxOpen(true); setLightboxScale(1); setLightboxRotation(0); }}
                className="relative flex-1 w-full overflow-hidden flex items-center justify-center bg-gray-900 group cursor-zoom-in"
                title="اضغط لتكبير الصورة وتفاصيل المعلم بدقة عالية"
              >
                <img 
                  src={selectedDetailedTrip.images?.[galleryIndex] || selectedDetailedTrip.images?.[0] || 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600'} 
                  alt={selectedDetailedTrip.title}
                  className="w-full h-full object-cover transition-all duration-500 max-h-[300px] md:max-h-full group-hover:scale-105"
                />

                {/* Interactive Overlay on hover */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 border border-white/10">
                    <Maximize2 className="w-4 h-4 text-amber-500" />
                    <span>تصفح بملء الشاشة مع التكبير المجهري</span>
                  </div>
                </div>
                
                {/* Image Navigation Arrows */}
                {selectedDetailedTrip.images && selectedDetailedTrip.images.length > 1 && (
                  <>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setGalleryIndex(prev => (prev === 0 ? selectedDetailedTrip.images.length - 1 : prev - 1)); }}
                      className="absolute left-3 bg-black/40 hover:bg-amber-600 text-white p-2 rounded-full transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setGalleryIndex(prev => (prev === selectedDetailedTrip.images.length - 1 ? 0 : prev + 1)); }}
                      className="absolute right-3 bg-black/40 hover:bg-amber-600 text-white p-2 rounded-full transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-md">
                  صورة {galleryIndex + 1} من {selectedDetailedTrip.images?.length || 1}
                </div>
              </div>

              {/* Thumbnails Row */}
              {selectedDetailedTrip.images && selectedDetailedTrip.images.length > 1 && (
                <div className="bg-black/80 p-3 flex gap-2 overflow-x-auto justify-center border-t border-white/10 scrollbar-none">
                  {selectedDetailedTrip.images.map((img, i) => (
                    <button 
                      key={i}
                      onClick={() => setGalleryIndex(i)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${galleryIndex === i ? 'border-amber-500 scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                      <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details and Description Column */}
            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-full">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div className="text-right">
                    {selectedDetailedTrip.category && (
                      <span className="text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md uppercase tracking-wider inline-block">
                        {selectedDetailedTrip.category === 'historical' ? '🏛️ تاريخي وثقافي' : selectedDetailedTrip.category === 'relaxation' ? '🏖️ استجمام واسترخاء' : '🐫 مغامرة وسفاري'}
                      </span>
                    )}
                    <h3 className="text-lg md:text-xl font-serif font-bold text-gray-900 mt-2">{selectedDetailedTrip.title}</h3>
                    <p className="text-xs text-gray-400 font-bold mt-1 flex items-center gap-1 text-right" dir="rtl">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" />
                      <span>{selectedDetailedTrip.destination} (الانطلاق من {selectedDetailedTrip.startLocation})</span>
                    </p>
                  </div>
                  
                  {/* Close button for desktop */}
                  <button 
                    onClick={() => setSelectedDetailedTrip(null)}
                    className="hidden md:block text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-all cursor-pointer"
                    title="إغلاق"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Specs badges */}
                <div className="border-y border-gray-100 py-3 grid grid-cols-2 gap-4 text-center text-xs">
                  <div className="flex flex-col items-center p-2.5 bg-gray-50/60 rounded-xl border border-gray-100/50">
                    <Clock className="w-4 h-4 text-amber-600 mb-1" />
                    <span className="text-gray-400 font-bold text-[10px]">مدة البرنامج</span>
                    <span className="text-gray-950 font-extrabold mt-0.5">{selectedDetailedTrip.duration}</span>
                  </div>
                  <div className="flex flex-col items-center p-2.5 bg-gray-50/60 rounded-xl border border-gray-100/50">
                    <Users className="w-4 h-4 text-amber-600 mb-1" />
                    <span className="text-gray-400 font-bold text-[10px]">المقاعد الشاغرة</span>
                    <span className="text-gray-950 font-extrabold mt-0.5">{selectedDetailedTrip.availableSeats || selectedDetailedTrip.totalSeats} مقعد</span>
                  </div>
                </div>

                {/* Visual Seat Progress & Urgency Indicator */}
                {(() => {
                  const totalSeats = selectedDetailedTrip.totalSeats || 30;
                  const availableSeats = selectedDetailedTrip.availableSeats !== undefined ? selectedDetailedTrip.availableSeats : totalSeats;
                  const bookedSeats = totalSeats - availableSeats;
                  const percentBooked = Math.round((bookedSeats / totalSeats) * 100);
                  const isLowSeats = availableSeats <= 5;
                  const isMediumSeats = availableSeats > 5 && availableSeats <= 10;

                  return (
                    <div className="bg-amber-50/20 border border-amber-100/60 rounded-2xl p-4 space-y-3" dir="rtl">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <div className="flex items-center gap-1.5 text-gray-800">
                          <Users className="w-4 h-4 text-amber-600" />
                          <span>توفر مقاعد الرحلة والطلب المباشر</span>
                        </div>
                        {isLowSeats ? (
                          <span className="bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full text-[10px] font-black animate-pulse flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                            سارع! متبقي {availableSeats} مقاعد فقط 🚨
                          </span>
                        ) : isMediumSeats ? (
                          <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                            إقبال مرتفع! حجز {percentBooked}% 🔥
                          </span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                            تأكيد فوري متاح ✨
                          </span>
                        )}
                      </div>

                      {/* Progress Bar Container */}
                      <div className="space-y-1.5">
                        <div className="w-full bg-gray-100 h-3.5 rounded-full overflow-hidden relative border border-gray-200/40 shadow-inner">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentBooked}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full transition-all ${
                              isLowSeats 
                                ? 'bg-gradient-to-l from-rose-500 to-rose-600' 
                                : isMediumSeats 
                                  ? 'bg-gradient-to-l from-amber-500 to-amber-600' 
                                  : 'bg-gradient-to-l from-[#C69C6D] to-amber-500'
                            }`}
                          />
                        </div>
                        
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold">
                          <span className="text-right">تم حجز {bookedSeats} مقاعد (سعة الرحلة: {totalSeats})</span>
                          <span className="text-left text-amber-800">{availableSeats} مقاعد شاغرة</span>
                        </div>
                      </div>

                      {/* Urgency text footer */}
                      <p className="text-[11px] text-gray-500 font-medium leading-relaxed text-right">
                        {isLowSeats ? (
                          "يتسابق المسافرون حالياً على حجز هذه الرحلة. لإكمال الإجراءات وتجنب فوات الفرصة، يرجى تقديم طلب حجزك وتأكيده فوراً بدفع عربون الجدية."
                        ) : isMediumSeats ? (
                          "تُعد هذه الوجهة من أكثر الوجهات طلباً هذا الموسم. نوصي بالتخطيط المبكر وسداد العربون لضمان أفضل المقاعد لك ولعائلتك."
                        ) : (
                          "المقاعد ميسرة حالياً لجميع المجموعات والأفراد. يمكنك المضي قدماً في الحجز وتأكيد التفاصيل مع ممثلي خدمة العملاء."
                        )}
                      </p>
                    </div>
                  );
                })()}

                {/* Detailed Description */}
                <div className="space-y-1.5 text-right">
                  <h5 className="text-xs font-black text-gray-800 uppercase tracking-wider">نبذة عن البرنامج</h5>
                  <p className="text-xs text-gray-500 leading-relaxed text-right">
                    {selectedDetailedTrip.description}
                  </p>
                </div>

                {/* Full Itinerary Steps */}
                <div className="space-y-3 text-right">
                  <h5 className="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center gap-1.5 justify-start">
                    <Compass className="w-4 h-4 text-amber-600" />
                    <span>خطة خط السير المفصلة</span>
                  </h5>
                  <div className="relative border-r-2 border-amber-200 pr-4 space-y-4 mr-1">
                    {selectedDetailedTrip.itinerary?.map((item, index) => (
                      <div key={index} className="relative">
                        {/* Dot indicator */}
                        <div className="absolute -right-[21px] top-1 bg-amber-500 border-2 border-white w-2.5 h-2.5 rounded-full shadow-sm"></div>
                        <div className="text-xs font-extrabold text-amber-700">اليوم {index + 1}</div>
                        <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inclusions / Exclusions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 text-right">
                    <h6 className="text-xs font-bold text-emerald-800 mb-2">مشمول بالبرنامج 🟢</h6>
                    <ul className="text-[10px] text-emerald-700 space-y-1.5 list-disc list-inside font-semibold leading-relaxed">
                      <li>انتقالات مكيفة فاخرة</li>
                      <li>تذاكر مزارات واردة بالبرنامج</li>
                      <li>وجبات ضيافة ومشروبات يومية</li>
                      <li>مرشد سياحي مؤهل ومرافق</li>
                    </ul>
                  </div>
                  <div className="bg-rose-50/40 border border-rose-100 rounded-2xl p-4 text-right">
                    <h6 className="text-xs font-bold text-rose-800 mb-2">غير مشمول بالبرنامج 🔴</h6>
                    <ul className="text-[10px] text-rose-700 space-y-1.5 list-disc list-inside font-semibold leading-relaxed">
                      <li>المصروفات والطلبات الشخصية</li>
                      <li>الوجبات الإضافية غير المحددة</li>
                      <li>الأنشطة والرحلات الاختيارية</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Price and CTA booking block */}
              <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div className="text-right">
                  <span className="text-xl font-bold text-[#1A1A1A] font-mono">{formatPrice(selectedDetailedTrip.pricePerSeat)}</span>
                  <span className="text-[10px] text-gray-400 font-bold mr-1">/ فرد</span>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const trip = selectedDetailedTrip;
                      setSelectedDetailedTrip(null);
                      handleOpenBooking(trip);
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold px-5 py-3 rounded-xl transition-all duration-200 shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <span>احجز مقعدك الآن</span>
                  </button>
                  <button 
                    onClick={() => setSelectedDetailedTrip(null)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold px-4 py-3 rounded-xl transition-all cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Lightbox / Zoom-enabled Photo Gallery */}
      <AnimatePresence>
        {isLightboxOpen && selectedDetailedTrip && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex flex-col justify-between p-4 md:p-6 select-none"
            dir="rtl"
          >
            {/* Top Bar / Controls Header */}
            <div className="flex flex-row justify-between items-center bg-black/40 backdrop-blur-md rounded-2xl p-3 border border-white/10 w-full max-w-5xl mx-auto gap-4">
              {/* Trip Title & Photo Counter */}
              <div className="text-right flex flex-col">
                <span className="text-white font-serif font-bold text-xs sm:text-sm md:text-base flex items-center gap-2">
                  <span className="text-amber-500 font-extrabold">✦</span>
                  {selectedDetailedTrip.title}
                </span>
                <span className="text-[10px] md:text-xs text-white/50 font-bold mt-0.5">
                  معاينة مجهرية • صورة {galleryIndex + 1} من {selectedDetailedTrip.images?.length || 1}
                </span>
              </div>

              {/* Zoom & Rotation controls */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setLightboxScale(prev => Math.max(0.5, prev - 0.25))}
                  className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl transition-all cursor-pointer"
                  title="تصغير (Zoom Out)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <div className="bg-white/5 border border-white/10 px-2 sm:px-3 py-1.5 rounded-xl text-white font-mono text-[10px] sm:text-xs font-extrabold min-w-[45px] sm:min-w-[50px] text-center">
                  {Math.round(lightboxScale * 100)}%
                </div>
                <button 
                  onClick={() => setLightboxScale(prev => Math.min(3, prev + 0.25))}
                  className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl transition-all cursor-pointer"
                  title="تكبير (Zoom In)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <div className="h-6 w-px bg-white/10 mx-1" />
                <button 
                  onClick={() => setLightboxRotation(prev => (prev + 90) % 360)}
                  className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl transition-all cursor-pointer"
                  title="تدوير 90 درجة"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => { setLightboxScale(1); setLightboxRotation(0); }}
                  className="bg-white/10 hover:bg-white/20 text-white px-2.5 sm:px-3 py-2 rounded-xl transition-all text-[9px] sm:text-[10px] font-bold cursor-pointer"
                  title="إعادة ضبط القياس"
                >
                  إعادة ضبط
                </button>
              </div>

              {/* Close button */}
              <button 
                onClick={() => { setIsLightboxOpen(false); setLightboxScale(1); setLightboxRotation(0); }}
                className="bg-amber-600 hover:bg-amber-500 text-white p-2 sm:p-2.5 rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-1 text-xs font-bold"
                title="إغلاق المعاينة"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">إغلاق</span>
              </button>
            </div>

            {/* Main Interactive Stage */}
            <div 
              className="flex-1 w-full flex items-center justify-center relative overflow-hidden my-4"
              onWheel={(e) => {
                if (e.deltaY < 0) {
                  setLightboxScale(prev => Math.min(3, prev + 0.1));
                } else {
                  setLightboxScale(prev => Math.max(0.5, prev - 0.1));
                }
              }}
            >
              {/* Prev Arrow */}
              {selectedDetailedTrip.images && selectedDetailedTrip.images.length > 1 && (
                <button 
                  onClick={() => {
                    setGalleryIndex(prev => (prev === 0 ? selectedDetailedTrip.images.length - 1 : prev - 1));
                    setLightboxScale(1);
                    setLightboxRotation(0);
                  }}
                  className="absolute left-2 sm:left-4 md:left-8 z-30 bg-white/10 hover:bg-amber-600 hover:scale-105 text-white p-2.5 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer border border-white/5"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}

              {/* Interactive Zoomable Image container with drag support */}
              <div className="w-full h-full max-w-4xl max-h-[60vh] md:max-h-[70vh] flex items-center justify-center relative overflow-hidden">
                <motion.div
                  drag={lightboxScale > 1}
                  dragElastic={0.1}
                  dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
                  animate={{ 
                    scale: lightboxScale,
                    rotate: lightboxRotation,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <motion.img
                    key={galleryIndex}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    src={selectedDetailedTrip.images?.[galleryIndex] || selectedDetailedTrip.images?.[0]}
                    alt={selectedDetailedTrip.title}
                    className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl select-none"
                    draggable={false}
                  />
                </motion.div>
              </div>

              {/* Next Arrow */}
              {selectedDetailedTrip.images && selectedDetailedTrip.images.length > 1 && (
                <button 
                  onClick={() => {
                    setGalleryIndex(prev => (prev === selectedDetailedTrip.images.length - 1 ? 0 : prev + 1));
                    setLightboxScale(1);
                    setLightboxRotation(0);
                  }}
                  className="absolute right-2 sm:right-4 md:right-8 z-30 bg-white/10 hover:bg-amber-600 hover:scale-105 text-white p-2.5 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer border border-white/5"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}
              
              {/* Swipe / Scale Instructions */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/5 border border-white/10 backdrop-blur-md text-white/60 text-[9px] md:text-[10px] px-3 py-1 rounded-full font-bold">
                💡 {lightboxScale > 1 ? 'انقر واسحب الصورة لاستعراض التفاصيل المجهرية' : 'اضغط على أزرار التكبير بأعلى أو استخدم بكرة الماوس للتكبير'}
              </div>
            </div>

            {/* Bottom Strip / Thumbnails & Previews */}
            {selectedDetailedTrip.images && selectedDetailedTrip.images.length > 1 && (
              <div className="w-full max-w-3xl mx-auto bg-black/40 backdrop-blur-md rounded-2xl p-3 border border-white/10">
                <div className="flex gap-3 overflow-x-auto justify-center items-center scrollbar-none py-1">
                  {selectedDetailedTrip.images.map((img, i) => (
                    <button 
                      key={i}
                      onClick={() => {
                        setGalleryIndex(i);
                        setLightboxScale(1);
                        setLightboxRotation(0);
                      }}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${galleryIndex === i ? 'border-amber-500 scale-110 shadow-[0_0_15px_rgba(245,158,11,0.5)] opacity-100' : 'border-transparent opacity-40 hover:opacity-100'}`}
                    >
                      <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                      {galleryIndex === i && (
                        <div className="absolute inset-0 bg-amber-500/10 animate-pulse" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
