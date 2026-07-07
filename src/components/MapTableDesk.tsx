import React, { useState, useEffect } from 'react';
import { 
  Map as MapIcon, 
  Search, 
  MapPin, 
  Compass, 
  Navigation, 
  Car, 
  Sparkles, 
  CheckCircle,
  Eye,
  ArrowLeft,
  Calendar,
  Layers
} from 'lucide-react';
import { EGYPT_CITIES, getRouteDistance } from '../data/egyptDestinations';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const CITY_COORDS: Record<string, [number, number]> = {
  cairo: [30.0444, 31.2357],
  giza: [29.9765, 31.1313],
  alexandria: [31.2001, 29.9187],
  luxor: [25.6872, 32.6396],
  aswan: [24.0889, 32.8998],
  hurghada: [27.2579, 33.8116],
  sharm: [27.9158, 34.3299],
  dahab: [28.5010, 34.5112],
  siwa: [29.2032, 25.5192],
  fayoum: [29.3084, 30.8428]
};

// Map controller to smoothly pan/zoom to selected coordinates
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, {
      duration: 1.5,
      easeLinearity: 0.25
    });
  }, [center, zoom, map]);
  return null;
}

// Custom Leaflet marker with Egyptian-theme premium styles
const createCityIcon = (isSelected: boolean, isCairo: boolean) => {
  return L.divIcon({
    className: 'custom-city-marker-container',
    html: `
      <div class="relative flex items-center justify-center">
        ${isSelected ? '<span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-amber-400 opacity-75"></span>' : ''}
        <span class="relative flex rounded-full h-4.5 w-4.5 border-2 border-white items-center justify-center shadow-lg transition-all duration-300 ${
          isSelected 
            ? 'bg-[#1A1A1A] scale-125' 
            : isCairo 
              ? 'bg-rose-600 scale-110' 
              : 'bg-amber-600'
        }">
          ${isCairo ? '<span class="w-1.5 h-1.5 bg-white rounded-full"></span>' : ''}
        </span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

interface MapTableDeskProps {
  onPlanPrivateTrip: (destinationId: string) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onBookHotel?: (hotelName: string, pricePerNight: number) => void;
  selectedCurrency?: string;
  formatPrice?: (price: number) => string;
  isAr?: boolean;
}

const CITY_HOTELS: Record<string, { name: string; nameAr: string; image: string; highlights: string; priceUSD: number }> = {
  cairo: {
    name: 'Four Seasons Nile Plaza',
    nameAr: 'فور سيزونز نايل بلازا القاهرة',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&q=80&w=400',
    highlights: '🏙️ Skyline Nile Panorama • 5.0 ★',
    priceUSD: 240
  },
  giza: {
    name: 'Marriott Mena House',
    nameAr: 'مينا هاوس الهرم بالجيزة',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=400',
    highlights: '🔺 Pyramids Facing Balcony • 5.0 ★',
    priceUSD: 180
  },
  alexandria: {
    name: 'Four Seasons San Stefano',
    nameAr: 'فور سيزونز سان ستيفانو الإسكندرية',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400',
    highlights: '🌊 Panoramic Sea View • 5.0 ★',
    priceUSD: 200
  },
  luxor: {
    name: 'Winter Palace Luxor',
    nameAr: 'قصر الشتاء التاريخي بالأقصر',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400',
    highlights: '👑 Royal Victorian Suite • 5.0 ★',
    priceUSD: 140
  },
  aswan: {
    name: 'Legend Old Cataract',
    nameAr: 'أولد كاتاراكت الأسطوري بأسوان',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=400',
    highlights: '⛵ Historic Nile View • 5.0 ★',
    priceUSD: 210
  },
  hurghada: {
    name: 'Steigenberger Al Dau Beach',
    nameAr: 'شتيجنبرجر ألدو بيتش الغردقة',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=400',
    highlights: '🏖️ Lazy River & Private Beach • 5.0 ★',
    priceUSD: 150
  },
  sharm: {
    name: 'Four Seasons Resort Sharm',
    nameAr: 'فور سيزونز ريزورت شرم الشيخ',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=400',
    highlights: '🤿 Coral Reef Reef Oasis • 5.0 ★',
    priceUSD: 250
  },
  dahab: {
    name: 'Le Meridien Dahab Resort',
    nameAr: 'لو ميريديان دهب ريزورت',
    image: 'https://images.unsplash.com/photo-1607038110804-cc83b7265db2?auto=format&fit=crop&q=80&w=400',
    highlights: '🌊 Red Sea Lagoon Access • 4.8 ★',
    priceUSD: 120
  },
  siwa: {
    name: 'Adrere Amellal Eco-Lodge',
    nameAr: 'أدرير أملال البيئي بسيوة',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=400',
    highlights: '🕯️ Candlelit Salt Lodge • Unique Luxury',
    priceUSD: 160
  },
  fayoum: {
    name: 'Byoum Lakeside Hotel',
    nameAr: 'بيوم ليك سايد الفيوم',
    image: 'https://images.unsplash.com/photo-1472214222541-d510753a4907?auto=format&fit=crop&q=80&w=400',
    highlights: '🦆 Quiet Lake View Lodge • 4.5 ★',
    priceUSD: 100
  }
};

export default function MapTableDesk({ 
  onPlanPrivateTrip, 
  showToast,
  onBookHotel,
  selectedCurrency = 'EGP',
  formatPrice = (p) => `${p} ج.م`,
  isAr = true
}: MapTableDeskProps) {
  const [selectedCity, setSelectedCity] = useState(EGYPT_CITIES[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [mapType, setMapType] = useState<'live' | 'schematic'>('live');

  // Categorize cities with meta regions for rich filtering
  const getCityRegion = (id: string) => {
    if (['cairo', 'giza', 'fayoum'].includes(id)) return 'historical-capital';
    if (['luxor', 'aswan'].includes(id)) return 'upper-egypt';
    if (['hurghada', 'sharm', 'dahab'].includes(id)) return 'red-sea';
    if (['alexandria'].includes(id)) return 'mediterranean';
    if (['siwa'].includes(id)) return 'desert-oasis';
    return 'other';
  };

  const getRegionLabel = (region: string) => {
    switch(region) {
      case 'historical-capital': return 'القاهرة والفيوم (العاصمة والجوار)';
      case 'upper-egypt': return 'الصعيد والآثار الفرعونية (مصر العليا)';
      case 'red-sea': return 'شواطئ البحر الأحمر والرياضات المائية';
      case 'mediterranean': return 'ساحل البحر المتوسط';
      case 'desert-oasis': return 'الواحات والصحراء الغربية';
      default: return 'أخرى';
    }
  };

  // Filtered Cities
  const filteredCities = EGYPT_CITIES.filter(city => {
    const region = getCityRegion(city.id);
    const matchesRegion = regionFilter === 'all' || region === regionFilter;
    
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = !term || 
      city.name.toLowerCase().includes(term) ||
      city.nameAr.includes(term) ||
      city.descriptionAr.includes(term) ||
      city.highlights.some(h => h.toLowerCase().includes(term));
      
    return matchesRegion && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in" id="map-table-desk">
      
      {/* Header and Introduction */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-xs font-semibold text-amber-700 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            منصة الخرائط والجداول السياحية المترابطة
          </div>
          <h2 className="text-2xl md:text-3.5xl font-serif font-bold text-gray-900 leading-tight">
            Interactive Travel Map & Master Table
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed" dir="rtl">
            نقدم لك دليلاً سياحياً تفاعلياً كاملاً. تصفح جدول المدن السياحية، ابحث بذكاء عن المعالم، واضغط على أي وجهة ليتم إسقاطها ورسم مسار الرحلة الجغرافي مباشرةً على خريطة مصر التفاعلية مع حساب المسافات بدقة.
          </p>
        </div>
        <div className="bg-[#FBFBFA] border border-gray-200 rounded-xl p-4 flex items-center gap-4">
          <div className="p-3 bg-amber-100 rounded-full text-amber-700">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-mono uppercase font-bold">Coordinate System</div>
            <div className="text-sm font-bold text-gray-800">Cairo Standard Datum</div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Map Left/Right, Interactive Table on other side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left/Main Column: Live Leaflet Map & Schematic Map (7 Cols on large screen) */}
        <div className="lg:col-span-7 bg-[#F7F7F3] rounded-2xl border border-gray-200 p-6 relative flex flex-col justify-between min-h-[500px] overflow-hidden shadow-sm">
          
          {/* Compass Rose overlay (hidden or adapted on live map to avoid blocking) */}
          <div className="absolute top-4 left-4 z-10 opacity-60 flex flex-col items-center pointer-events-none">
            <Compass className="w-10 h-10 text-[#C69C6D] mb-1 animate-spin-slow" />
            <span className="text-[9px] font-mono tracking-widest text-[#C69C6D] uppercase font-bold">NilePath Navigation</span>
          </div>

          {/* Map View Mode Selector */}
          <div className="absolute top-4 right-4 z-40 flex items-center bg-white/95 backdrop-blur-md p-1 rounded-xl border border-gray-200 shadow-sm gap-1" dir="rtl">
            <button
              onClick={() => {
                setMapType('live');
                showToast('تم تفعيل الخريطة الجغرافية الحية', 'info');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mapType === 'live' 
                  ? 'bg-[#1A1A1A] text-white shadow-sm' 
                  : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              خريطة حية (GPS)
            </button>
            <button
              onClick={() => {
                setMapType('schematic');
                showToast('تم تفعيل المخطط السياحي التخطيطي', 'info');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                mapType === 'schematic' 
                  ? 'bg-[#1A1A1A] text-white shadow-sm' 
                  : 'bg-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              مخطط بياني
            </button>
          </div>

          {/* Coordinates Legend */}
          <div className="absolute bottom-4 left-4 z-10 bg-white/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-gray-200 text-[10px] font-mono text-gray-500 pointer-events-none">
            <div>LAT: 26.8206° N</div>
            <div>LON: 30.8025° E</div>
          </div>

          {/* Map Area */}
          <div className="relative w-full h-[400px] my-auto flex items-center justify-center rounded-xl overflow-hidden">
            
            {mapType === 'live' ? (
              <div className="w-full h-full rounded-xl overflow-hidden" id="leaflet-map-wrapper">
                <MapContainer 
                  center={CITY_COORDS[selectedCity.id] || CITY_COORDS.cairo} 
                  zoom={6} 
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  />
                  <MapController center={CITY_COORDS[selectedCity.id] || CITY_COORDS.cairo} zoom={selectedCity.id === 'cairo' ? 6 : 7} />
                  
                  {EGYPT_CITIES.map((city) => {
                    const isSelected = selectedCity.id === city.id;
                    const isCairo = city.id === 'cairo';
                    const coords = CITY_COORDS[city.id];
                    if (!coords) return null;
                    
                    return (
                      <Marker
                        key={city.id}
                        position={coords}
                        icon={createCityIcon(isSelected, isCairo)}
                        eventHandlers={{
                          click: () => {
                            setSelectedCity(city);
                            showToast(`تم تحديد ${city.nameAr} على الخريطة الجغرافية`, 'info');
                          }
                        }}
                      >
                        <Popup>
                          <div className="text-right p-1 font-sans" dir="rtl">
                            <h4 className="font-bold text-sm text-[#1A1A1A]">{city.nameAr}</h4>
                            <p className="text-xs text-gray-500 mt-0.5">{city.name}</p>
                            <div className="mt-1.5 flex gap-1 justify-end">
                              {city.highlights.slice(0, 2).map((h, idx) => (
                                <span key={idx} className="bg-amber-50 text-amber-800 text-[9px] font-semibold px-1.5 py-0.5 rounded border border-amber-100">
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}

                  {/* Draw Route Polyline from Cairo to Selected City */}
                  {selectedCity.id !== 'cairo' && CITY_COORDS[selectedCity.id] && (
                    <>
                      <Polyline
                        positions={[CITY_COORDS.cairo, CITY_COORDS[selectedCity.id]]}
                        pathOptions={{
                          color: '#C69C6D',
                          weight: 3,
                          dashArray: '6, 8',
                          lineCap: 'round',
                          lineJoin: 'round'
                        }}
                      />
                      {/* Distance Badge Marker in the middle of the path */}
                      <Marker
                        position={[
                          (CITY_COORDS.cairo[0] + CITY_COORDS[selectedCity.id][0]) / 2,
                          (CITY_COORDS.cairo[1] + CITY_COORDS[selectedCity.id][1]) / 2
                        ]}
                        icon={L.divIcon({
                          className: 'distance-marker',
                          html: `
                            <div class="bg-[#1A1A1A] text-white text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border border-amber-400 shadow-md flex items-center gap-1 whitespace-nowrap">
                              <span>✈️</span>
                              <span>${getRouteDistance('cairo', selectedCity.id)} Km</span>
                            </div>
                          `,
                          iconSize: [80, 24],
                          iconAnchor: [40, 12]
                        })}
                      />
                    </>
                  )}
                </MapContainer>
              </div>
            ) : (
              <>
                {/* SVG Roads, Sea paths & River Nile */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                  {/* Grid background representation */}
                  <defs>
                    <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C69C6D" strokeWidth="0.5" strokeOpacity="0.12" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#mapGrid)" />

                  {/* Mediterranean Sea Line (top) */}
                  <path d="M 0,40 Q 150,55 300,30 T 500,20" fill="none" stroke="#90b8f4" strokeWidth="3" className="opacity-60" />
                  <text x="180" y="25" fill="#4B6E9F" className="text-[10px] font-mono uppercase tracking-widest opacity-40 font-bold">Mediterranean Sea</text>

                  {/* Red Sea Line */}
                  <path d="M 330,120 Q 360,200 370,300 T 400,380" fill="none" stroke="#F87171" strokeWidth="2.5" strokeDasharray="6,4" className="opacity-45" />
                  <text x="350" y="230" fill="#B91C1C" className="text-[9px] uppercase tracking-widest opacity-40 font-mono rotate-45 font-bold">RED SEA</text>

                  {/* River Nile */}
                  <path 
                    d="M 240,140 Q 230,170 240,220 T 260,285 Q 310,290 310,310 T 320,345" 
                    fill="none" 
                    stroke="#60A5FA" 
                    strokeWidth="4" 
                    className="opacity-40"
                  />
                  <text x="215" y="260" fill="#1D4ED8" className="text-[9px] uppercase tracking-widest opacity-40 font-mono -rotate-90 font-bold">THE NILE RIVER</text>

                  {/* Line linking Cairo (Start Point) to Selected City */}
                  {selectedCity && selectedCity.id !== 'cairo' && (
                    <g>
                      {/* Cairo coords on visual map: x=48%, y=35% */}
                      {/* Selected City Coords: x%, y% */}
                      <path 
                        d={`M ${48 * 4.8},${35 * 4.0} L ${selectedCity.x * 4.8},${selectedCity.y * 4.0}`} 
                        fill="none" 
                        stroke="#1A1A1A" 
                        strokeWidth="2" 
                        strokeDasharray="6,6" 
                        className="animate-pulse"
                      />
                      {/* Distance bubble indicator along path */}
                      <circle cx={(48 + selectedCity.x) / 2 * 4.8} cy={(35 + selectedCity.y) / 2 * 4.0} r="14" fill="#1A1A1A" />
                      <text 
                        x={(48 + selectedCity.x) / 2 * 4.8} 
                        y={(35 + selectedCity.y) / 2 * 4.0 + 3} 
                        fill="#FFFFFF" 
                        textAnchor="middle" 
                        className="text-[8px] font-mono font-bold"
                      >
                        {getRouteDistance('cairo', selectedCity.id)}k
                      </text>
                    </g>
                  )}
                </svg>

                {/* City Pins on Map */}
                {EGYPT_CITIES.map((city) => {
                  const isSelected = selectedCity.id === city.id;
                  const isCairo = city.id === 'cairo';
                  
                  return (
                    <button
                      key={city.id}
                      onClick={() => {
                        setSelectedCity(city);
                        showToast(`تم تحديد ${city.nameAr} على الخريطة التخطيطية`, 'info');
                      }}
                      style={{ left: `${city.x}%`, top: `${city.y}%` }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-20 focus:outline-none"
                    >
                      <span className="relative flex h-8 w-8 items-center justify-center">
                        {isSelected && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80"></span>
                        )}
                        
                        {/* Visual custom styled Pin */}
                        <span className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white items-center justify-center shadow-lg transition-all duration-300 ${
                          isSelected 
                            ? 'bg-[#1A1A1A] scale-125' 
                            : isCairo 
                              ? 'bg-rose-600 scale-110' 
                              : 'bg-amber-600 group-hover:bg-[#1A1A1A] group-hover:scale-110'
                        }`}>
                          {isCairo && <span className="w-1.5 h-1.5 bg-white rounded-full"></span>}
                        </span>
                      </span>

                      {/* Clean tooltip style tooltip */}
                      <div className={`absolute top-7 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded border shadow-md flex items-center gap-1 text-[10px] font-bold tracking-tight whitespace-nowrap transition-all duration-200 ${
                        isSelected 
                          ? 'border-[#1A1A1A] text-black ring-1 ring-[#1A1A1A]/20 scale-105 z-30' 
                          : 'border-gray-200 text-gray-500 opacity-85 group-hover:opacity-100 group-hover:scale-105'
                      }`}>
                        {city.nameAr}
                      </div>
                    </button>
                  );
                })}
              </>
            )}

          </div>

          {/* Quick Stats bar at the top of the map block */}
          <div className="bg-white/90 backdrop-blur-md rounded-xl p-3 border border-gray-200 flex justify-between items-center text-xs gap-4 shadow-sm z-10 w-full mt-auto">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rose-600 rounded-full inline-block"></span>
              <span className="text-gray-500 font-mono">Center:</span>
              <span className="font-bold text-[#1A1A1A]">القاهرة (Cairo Hub)</span>
            </div>
            <div className="h-4 w-px bg-gray-300 text-transparent"></div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-amber-600 rounded-full inline-block"></span>
              <span className="text-gray-500 font-mono">Selected:</span>
              <span className="font-bold text-amber-600">{selectedCity.nameAr} ({selectedCity.name})</span>
            </div>
            <div className="h-4 w-px bg-gray-300 text-transparent"></div>
            <div className="flex items-center gap-2">
              <Navigation className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-500 font-mono">Distance:</span>
              <span className="font-bold text-gray-800 font-mono">{getRouteDistance('cairo', selectedCity.id)} Km</span>
            </div>
          </div>

        </div>

        {/* Right Column: Search, Category Filters, and Detailed Tourism Table (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          {/* Controls: Search and Filters */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-sm">
            <div className="relative">
              <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="ابحث عن مدينة، معلم أثري، بحيرة ملح..." 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-4 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-right text-[#1A1A1A]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2 block text-right" dir="rtl">
                فرز وتصفية حسب الطبيعة الجغرافية
              </label>
              <div className="flex flex-wrap gap-1.5" dir="rtl">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'historical-capital', label: 'الآثار والعاصمة' },
                  { id: 'upper-egypt', label: 'مصر العليا والصعيد' },
                  { id: 'red-sea', label: 'البحر الأحمر وشواطئه' },
                  { id: 'desert-oasis', label: 'الصحراء والواحات' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setRegionFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      regionFilter === f.id 
                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm' 
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Master Table of filtered destinations */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center" dir="rtl">
              <span className="text-xs font-bold text-gray-500">الوجهات المكتشفة ({filteredCities.length})</span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-bold">NilePath Registry</span>
            </div>

            <div className="overflow-y-auto max-h-[300px] flex-1 divide-y divide-gray-100">
              {filteredCities.length > 0 ? (
                filteredCities.map((city) => {
                  const isSelected = selectedCity.id === city.id;
                  const region = getCityRegion(city.id);
                  
                  return (
                    <div 
                      key={city.id}
                      onClick={() => setSelectedCity(city)}
                      className={`p-4 flex items-center justify-between cursor-pointer transition-all duration-200 ${
                        isSelected 
                          ? 'bg-amber-50/70 border-r-4 border-amber-600' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="text-left">
                        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">{city.name}</span>
                        <div className="text-xs font-bold text-gray-700 font-mono">
                          {getRouteDistance('cairo', city.id)} Km
                        </div>
                      </div>

                      <div className="text-right flex-1 px-4 space-y-1">
                        <h4 className="text-sm font-bold text-[#1A1A1A]">{city.nameAr}</h4>
                        <div className="flex flex-wrap gap-1 justify-end">
                          {city.highlights.slice(0, 2).map((h, idx) => (
                            <span key={idx} className="bg-gray-100 text-[#1A1A1A] text-[9px] font-semibold px-2 py-0.5 rounded">
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex-none flex items-center">
                        <div className={`w-2.5 h-2.5 rounded-full ${
                          isSelected ? 'bg-amber-600 scale-125' : 'bg-gray-300'
                        }`}></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-gray-400 text-xs" dir="rtl">
                  لا توجد نتائج مطابقة لبحثك الحالي... جرب مصطلحات أخرى.
                </div>
              )}
            </div>

            {/* Selected Destination Highlights Panel (Footer inside Card) */}
            <div className="p-5 bg-amber-50/40 border-t border-gray-100 space-y-4">
              <div className="flex flex-col gap-3">
                <div className="text-right">
                  <div className="inline-block px-2 py-0.5 bg-white border border-amber-100 rounded text-[9px] text-amber-700 font-bold mb-1" dir="rtl">
                    {getRegionLabel(getCityRegion(selectedCity.id))}
                  </div>
                  <h3 className="text-base font-bold text-gray-900">{selectedCity.nameAr} ({selectedCity.name})</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed" dir="rtl">
                    {selectedCity.descriptionAr}
                  </p>
                </div>

                {/* City Landmarks Highlights list */}
                <div className="text-right space-y-1.5" dir="rtl">
                  <span className="text-[10px] uppercase font-bold text-gray-400">🏛️ أهم المعالم والآثار بالمدينة:</span>
                  <div className="flex flex-wrap gap-1.5 justify-start md:justify-end">
                    {selectedCity.highlights.map((h, idx) => (
                      <span key={idx} className="bg-amber-100/60 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-amber-200/50">
                        ✨ {h}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Featured Hotel details */}
                {CITY_HOTELS[selectedCity.id] && (
                  <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center mt-2" dir="rtl">
                    <img 
                      src={CITY_HOTELS[selectedCity.id].image} 
                      alt={CITY_HOTELS[selectedCity.id].nameAr}
                      className="w-full sm:w-24 h-24 rounded-xl object-cover"
                    />
                    <div className="flex-1 text-right space-y-1.5 w-full">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase tracking-wider text-amber-700 font-black">🏨 فندق الجوار الشريك المعتمد</span>
                        <span className="text-xs font-black text-amber-600 font-mono">
                          {formatPrice(selectedCurrency === 'EGP' ? CITY_HOTELS[selectedCity.id].priceUSD * 50 : CITY_HOTELS[selectedCity.id].priceUSD)} / {isAr ? 'ليلة' : 'night'}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-gray-900">{CITY_HOTELS[selectedCity.id].nameAr}</h4>
                      <p className="text-[10px] text-gray-400 font-bold">{CITY_HOTELS[selectedCity.id].highlights}</p>
                      
                      {onBookHotel && (
                        <button
                          onClick={() => {
                            const hotel = CITY_HOTELS[selectedCity.id];
                            const price = selectedCurrency === 'EGP' ? hotel.priceUSD * 50 : hotel.priceUSD;
                            onBookHotel(hotel.name, price);
                          }}
                          className="w-full bg-amber-600 hover:bg-[#1A1A1A] text-white text-[10px] font-black py-2 rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          {isAr ? 'حجز وإرسال طلب غرفتك الآن ➔' : 'Book Room Now ➔'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-150">
                <button 
                  onClick={() => onPlanPrivateTrip(selectedCity.id)}
                  className="flex-1 bg-[#1A1A1A] hover:bg-amber-600 text-white py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm"
                  dir="rtl"
                >
                  <Car className="w-3.5 h-3.5" />
                  صمم رحلة وانتقالاً خاصاً بسيارة حديثة إلى {selectedCity.nameAr}
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
