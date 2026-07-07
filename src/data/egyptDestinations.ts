import { Trip, VehicleType } from '../types/tourism';

export interface CityCoordinate {
  id: string;
  name: string;
  nameAr: string;
  x: number; // percentage width on standard map (0 to 100)
  y: number; // percentage height on standard map (0 to 100)
  description: string;
  descriptionAr: string;
  highlights: string[];
}

// Coordinate mapping of Egypt tourist spots (relative to an Egypt Map container)
export const EGYPT_CITIES: CityCoordinate[] = [
  {
    id: 'cairo',
    name: 'Cairo',
    nameAr: 'القاهرة',
    x: 48,
    y: 35,
    description: 'The historic capital, home of ancient mosques, bustling bazaars, and rich Islamic and Coptic heritage.',
    descriptionAr: 'العاصمة التاريخية، مهد المساجد العريقة، الأسواق الصاخبة، والتراث الإسلامي والقبطي الغني.',
    highlights: ['Khan El Khalili', 'Egyptian Museum', 'Cairo Citadel', 'Al-Azhar Park']
  },
  {
    id: 'giza',
    name: 'Giza',
    nameAr: 'الجيزة',
    x: 46,
    y: 37,
    description: 'The ancient plateau where the iconic Great Pyramids, the Sphinx, and the Grand Egyptian Museum reside.',
    descriptionAr: 'الهضبة الأثرية حيث الأهرامات الثلاثة الخالدة، أبو الهول، والمتحف المصري الكبير الجديد.',
    highlights: ['Great Pyramids', 'The Great Sphinx', 'Saqqara Step Pyramid', 'Grand Egyptian Museum']
  },
  {
    id: 'alexandria',
    name: 'Alexandria',
    nameAr: 'الإسكندرية',
    x: 35,
    y: 18,
    description: 'The Pearl of the Mediterranean, founded by Alexander the Great, known for its Greek-Roman ruins and royal gardens.',
    descriptionAr: 'عروس البحر الأبيض المتوسط، التي أسسها الإسكندر الأكبر، وتشتهر بآثارها الرومانية وحدائق المنتزه.',
    highlights: ['Bibliotheca Alexandrina', 'Qaitbay Citadel', 'Montazah Palace', 'Pompey Pillar']
  },
  {
    id: 'luxor',
    name: 'Luxor',
    nameAr: 'الأقصر',
    x: 62,
    y: 72,
    description: 'The world\'s greatest open-air museum, holding one-third of the world\'s ancient monuments.',
    descriptionAr: 'أكبر متحف مفتوح في العالم، يضم ثلث آثار العالم القديم ومقابر الفراعنة المذهلة.',
    highlights: ['Karnak Temple', 'Valley of the Kings', 'Luxor Temple', 'Hatshepsut Temple']
  },
  {
    id: 'aswan',
    name: 'Aswan',
    nameAr: 'أسوان',
    x: 64,
    y: 86,
    description: 'The peaceful Nubian paradise on the Nile, featuring golden sand dunes, beautiful islands, and temples.',
    descriptionAr: 'جنة النوبة الهادئة على ضفاف النيل، وتتميز بالكثبان الرملية الذهبية، الجزر الخلابة، والمعابد العريقة.',
    highlights: ['Philae Temple', 'High Dam', 'Nubian Village', 'Abu Simbel (Excursion)']
  },
  {
    id: 'hurghada',
    name: 'Hurghada',
    nameAr: 'الغردقة',
    x: 69,
    y: 52,
    description: 'A thriving resort town on the Red Sea coast, famous for crystal clear waters, coral reefs, and water sports.',
    descriptionAr: 'مدينة ساحلية مزدهرة على شاطئ البحر الأحمر، تشتهر بمياهها الكريستالية والشعاب المرجانية والرياضات المائية.',
    highlights: ['Giftun Island', 'Hurghada Marina', 'El Gouna Day Trip', 'Desert Safari']
  },
  {
    id: 'sharm',
    name: 'Sharm El Sheikh',
    nameAr: 'شرم الشيخ',
    x: 68,
    y: 44,
    description: 'The City of Peace, a world-renowned destination for diving, luxury beach resorts, and Sinai desert adventure.',
    descriptionAr: 'مدينة السلام، الوجهة العالمية الشهيرة برياضة الغوص، المنتجعات الفاخرة، ومغامرات صحراء سيناء.',
    highlights: ['Ras Mohammed National Park', 'Naama Bay', 'Soho Square', 'Mount Sinai Sunrise Climb']
  },
  {
    id: 'dahab',
    name: 'Dahab',
    nameAr: 'دهب',
    x: 72,
    y: 39,
    description: 'The bohemian jewel of Sinai, loved by travelers for its laid-back atmosphere, windsurfing, and legendary Blue Hole diving.',
    descriptionAr: 'جوهرة سيناء البوهيمية، يعشقها المسافرون لأجوائها الهادئة، وركوب الأمواج، والغوص في الثقب الأزرق الأسطوري.',
    highlights: ['The Blue Hole', 'Three Pools', 'Laguna Beach', 'Wadi Qnai Bedouin Night']
  },
  {
    id: 'siwa',
    name: 'Siwa Oasis',
    nameAr: 'واحة سيوة',
    x: 12,
    y: 42,
    description: 'An isolated desert sanctuary rich in Amazigh culture, saltwater pools, and historical oracle temples.',
    descriptionAr: 'ملاذ واحة معزول في قلب الصحراء الغربية غني بالثقافة الأمازيغية، بحيرات الملح العلاجية، ومعبد الوحي.',
    highlights: ['Salt Lakes', 'Shali Fortress', 'Cleopatra Spring', 'Mountain of the Dead']
  },
  {
    id: 'fayoum',
    name: 'Fayoum',
    nameAr: 'الفيوم',
    x: 44,
    y: 44,
    description: 'A beautiful oasis close to Cairo, famous for its ancient waterwheels, pottery village, and paleontological valley.',
    descriptionAr: 'واحة طبيعية خلابة بالقرب من القاهرة، تشتهر بسواقي الهدير الأثرية، قرية تونس للخزف، ووادي الحيتان.',
    highlights: ['Wadi El-Rayan Waterfalls', 'Wadi El-Hitan (Whales Valley)', 'Tunis Village', 'Lake Qarun']
  }
];

// Egypt Distance Matrix (in Kilometers)
export const DISTANCE_MATRIX: Record<string, Record<string, number>> = {
  cairo: {
    cairo: 0, giza: 25, alexandria: 220, luxor: 650, aswan: 850, hurghada: 460, sharm: 510, dahab: 590, siwa: 750, fayoum: 110
  },
  giza: {
    cairo: 25, giza: 0, alexandria: 225, luxor: 645, aswan: 845, hurghada: 465, sharm: 515, dahab: 595, siwa: 745, fayoum: 100
  },
  alexandria: {
    cairo: 220, giza: 225, alexandria: 0, luxor: 870, aswan: 1070, hurghada: 680, sharm: 730, dahab: 810, siwa: 600, fayoum: 310
  },
  luxor: {
    cairo: 650, giza: 645, alexandria: 870, luxor: 0, aswan: 220, hurghada: 300, sharm: 830, dahab: 910, siwa: 1350, fayoum: 550
  },
  aswan: {
    cairo: 850, giza: 845, alexandria: 1070, luxor: 220, aswan: 0, hurghada: 510, sharm: 1040, dahab: 1120, siwa: 1550, fayoum: 750
  },
  hurghada: {
    cairo: 460, giza: 465, alexandria: 680, luxor: 300, aswan: 510, hurghada: 0, sharm: 120, dahab: 200, siwa: 1200, fayoum: 420
  },
  sharm: {
    cairo: 510, giza: 515, alexandria: 730, luxor: 830, aswan: 1040, hurghada: 120, sharm: 0, dahab: 90, siwa: 1250, fayoum: 580
  },
  dahab: {
    cairo: 590, giza: 595, alexandria: 810, luxor: 910, aswan: 1120, hurghada: 200, sharm: 90, dahab: 0, siwa: 1330, fayoum: 660
  },
  siwa: {
    cairo: 750, giza: 745, alexandria: 600, luxor: 1350, aswan: 1550, hurghada: 1200, sharm: 1250, dahab: 1330, siwa: 0, fayoum: 800
  },
  fayoum: {
    cairo: 110, giza: 100, alexandria: 310, luxor: 550, aswan: 750, hurghada: 420, sharm: 580, dahab: 660, siwa: 800, fayoum: 0
  }
};

export const getRouteDistance = (start: string, end: string): number => {
  const s = start.toLowerCase();
  const e = end.toLowerCase();
  
  if (DISTANCE_MATRIX[s] && DISTANCE_MATRIX[s][e] !== undefined) {
    return DISTANCE_MATRIX[s][e];
  }
  
  // Fallback rough distance estimate based on virtual grid calculation
  const cStart = EGYPT_CITIES.find(c => c.id === s);
  const cEnd = EGYPT_CITIES.find(c => c.id === e);
  if (cStart && cEnd) {
    const dx = cStart.x - cEnd.x;
    const dy = cStart.y - cEnd.y;
    // Scale virtual map coordinates to rough Egypt kilometers (approx width: 1000km)
    return Math.round(Math.sqrt(dx*dx + dy*dy) * 10);
  }
  
  return 350; // default average distance
};

// Vehicles pricing and configuration
export const VEHICLE_CLASSES: VehicleType[] = [
  {
    id: 'sedan',
    name: 'Economic Sedan (Toyota Corolla / Nissan Sunny)',
    capacity: 3,
    pricePerKm: 6.5, // 6.5 EGP per Kilometer
    basePrice: 350,  // Base starting price
    description: 'Perfect for couples or small families seeking an affordable, private, and comfortable inter-city ride with professional driver.',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'suv',
    name: 'Premium SUV (Kia Sportage / Jeep Grand Cherokee)',
    capacity: 4,
    pricePerKm: 9.5, // 9.5 EGP per Kilometer
    basePrice: 600,
    description: 'Ideal for small groups or families wanting higher road view, luggage capacity, and premium off-road reliability across Sinai/Desert roads.',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'microbus',
    name: 'Tourist Mini-Van (Toyota HiAce)',
    capacity: 14,
    pricePerKm: 14.0, // 14.0 EGP per Kilometer
    basePrice: 1200,
    description: 'The gold standard for medium-sized family reunions, friendly tour groups, and corporate groups. Equipped with excellent air-conditioning.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'coaster',
    name: 'Luxury Coaster Bus (Toyota Coaster)',
    capacity: 28,
    pricePerKm: 24.0, // 24.0 EGP per Kilometer
    basePrice: 2200,
    description: 'Spacious high-capacity tourist bus, perfect for large excursions, wedding parties, and professional guided packages with custom itineraries.',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=400'
  }
];

// Seed public pre-scheduled tourist trips in Egypt
export const SEED_TRIPS: Trip[] = [
  {
    id: 'trip-luxor-aswan',
    title: 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey',
    type: 'public',
    description: 'Embark on a magnificent group trip exploring the ancient treasures of Upper Egypt. Experience the colossal temples, walk through the mystical Valley of the Kings, sail on a traditional wooden felucca, and explore Nubian heritage.',
    startLocation: 'Cairo',
    destination: 'Luxor',
    duration: '4 Days / 3 Nights',
    pricePerSeat: 4200,
    totalSeats: 30,
    availableSeats: 12,
    images: [
      'https://images.unsplash.com/photo-1600577916048-804c9191e36c?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1568322422390-0ec4fc3212a4?auto=format&fit=crop&q=80&w=600'
    ],
    itinerary: [
      'Day 1: Departure from Cairo, Arrive in Luxor. Tour Luxor and Karnak Temples on the East Bank.',
      'Day 2: Explore West Bank: Colossi of Memnon, Hatshepsut Temple, and tombs in the Valley of the Kings.',
      'Day 3: Travel to Aswan via Kom Ombo & Edfu Temples. Nubian Village dinner and traditional folklore.',
      'Day 4: Visit Philae Temple, the High Dam, and optional early morning excursion to majestic Abu Simbel. Return journey.'
    ],
    dates: ['2026-07-10', '2026-07-24', '2026-08-07'],
    isFeatured: true,
    category: 'historical'
  },
  {
    id: 'trip-siwa-oasis',
    title: 'Siwa Oasis Mystic Desert Safari & Salt Lakes',
    type: 'public',
    description: 'An immersive getaway to Siwa Oasis. Swim in the hyper-saline salt pools, sandboard on the Great Sand Sea, watch the sunset from Fatnas Island, and explore the ancient fortress of Shali built of kersheef mud-brick.',
    startLocation: 'Cairo',
    destination: 'Siwa Oasis',
    duration: '3 Days / 2 Nights',
    pricePerSeat: 2900,
    totalSeats: 15,
    availableSeats: 7,
    images: [
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=600'
    ],
    itinerary: [
      'Day 1: Scenic desert highway drive from Cairo. Cleopatra\'s Spring swim and sunset from Shali Fortress.',
      'Day 2: Adventure 4x4 dunes tour in Great Sand Sea, hot springs dipping, sandboarding, and traditional camp fire dinner.',
      'Day 3: Floating in famous Salt Lakes, visit Temple of Oracle of Amun, and local dates & olives shopping before return.'
    ],
    dates: ['2026-07-15', '2026-07-29', '2026-08-12'],
    isFeatured: true,
    category: 'adventure'
  },
  {
    id: 'trip-dahab-sinai',
    title: 'Bohemian Dahab: Blue Hole & Sinai Canyon Adventure',
    type: 'public',
    description: 'Discover the relaxed bohemian atmosphere of Dahab. Snorkel at the Blue Hole and Canyon, hike the colorful Three Pools, relax at Bedouin mountain campfires, and watch the sun rise from the top of Mount Sinai.',
    startLocation: 'Cairo',
    destination: 'Dahab',
    duration: '3 Days / 2 Nights',
    pricePerSeat: 2100,
    totalSeats: 25,
    availableSeats: 14,
    images: [
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1607038110804-cc83b7265db2?auto=format&fit=crop&q=80&w=600'
    ],
    itinerary: [
      'Day 1: Night drive from Cairo through Sinai. Rest at beach hotel. Snorkeling at Three Pools and cozy Bedouin dinner in Wadi Qnai.',
      'Day 2: Day excursion to world-famous Blue Hole snorkeling/diving, and Blue Lagoon speed boat trip.',
      'Day 3: Optional Mount Sinai sunrise hike. Relaxing in Dahab promenade cafe, souvenir buying, and return afternoon drive.'
    ],
    dates: ['2026-07-18', '2026-08-01', '2026-08-15'],
    isFeatured: true,
    category: 'relaxation'
  },
  {
    id: 'trip-fayoum-oasis',
    title: 'Fayoum Eco-Escape: Wadi El-Rayan & Tunis Village',
    type: 'public',
    description: 'The ultimate weekend escape for art and nature lovers. Explore the natural waterfalls of Wadi El Rayan, visit Tunis pottery village, and hike the UNESCO World Heritage Wadi El Hitan fossil site in the desert.',
    startLocation: 'Cairo',
    destination: 'Fayoum',
    duration: '1 Day Trip',
    pricePerSeat: 950,
    totalSeats: 20,
    availableSeats: 11,
    images: [
      'https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=600'
    ],
    itinerary: [
      '07:00 AM: Departure from Cairo.',
      '09:00 AM: Arrival in Fayoum, sightseeing at Lake Qarun and Wadi El-Rayan waterfalls.',
      '12:00 PM: 4x4 desert safari to Magic Lake, sandboarding, and Bedouin lunch camp.',
      '03:30 PM: Walk through Tunis pottery village, optional clay workshop.',
      '05:00 PM: Guided tour of Wadi El Hitan Fossil museum. 07:00 PM: Travel back to Cairo.'
    ],
    dates: ['2026-07-03', '2026-07-10', '2026-07-17', '2026-07-24'],
    isFeatured: false,
    category: 'adventure'
  },
  {
    id: 'trip-alexandria-royal',
    title: 'Alexandria Royal Day Tour & Greco-Roman Legacy',
    type: 'public',
    description: 'Travel along the Mediterranean shore to Alexandria, exploring the legacy of Alexander the Great. Visit Roman ruins, the colossal bibliotheca, and stroll through the royal gardens of Montazah Palace overlooking the sea.',
    startLocation: 'Cairo',
    destination: 'Alexandria',
    duration: '1 Day Trip',
    pricePerSeat: 1100,
    totalSeats: 20,
    availableSeats: 16,
    images: [
      'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&q=80&w=600'
    ],
    itinerary: [
      '07:30 AM: Pick up from Cairo.',
      '10:30 AM: Tour of Catacombs of Kom El Shoqafa and Pompey Pillar.',
      '12:30 PM: Visit majestic Citadel of Qaitbay overlooking the old harbor.',
      '02:00 PM: Seafood lunch by the Mediterranean Sea.',
      '03:30 PM: Tour of Bibliotheca Alexandrina and Montazah Palace Gardens.',
      '06:30 PM: Head back to Cairo.'
    ],
    dates: ['2026-07-04', '2026-07-11', '2026-07-18', '2026-07-25'],
    isFeatured: false,
    category: 'historical'
  }
];
