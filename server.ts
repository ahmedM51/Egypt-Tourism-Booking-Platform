import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log('Gemini client initialized successfully.');
} else {
  console.warn('GEMINI_API_KEY is not defined. AI features will run on local mock handlers.');
}

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

let supabase: any = null;
let useSupabase = false;

if (supabaseUrl && supabaseServiceKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseServiceKey);
    console.log('Supabase client initialized successfully with URL:', supabaseUrl);
  } catch (err: any) {
    console.error('Failed to initialize Supabase client:', err.message);
  }
} else {
  console.warn('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set. Falling back to local JSON database.');
}

// Test Supabase connection and tables existence
async function checkSupabaseConnection() {
  if (!supabase) {
    console.log('Supabase client is not configured. Using local JSON database.');
    return;
  }
  try {
    const requiredTables = ['users', 'trips', 'bookings', 'reviews', 'notifications'];
    let allTablesExist = true;
    let missingTable = '';
    
    for (const table of requiredTables) {
      const { error } = await supabase.from(table).select('id').limit(1);
      if (error) {
        allTablesExist = false;
        missingTable = table;
        break;
      }
    }

    if (!allTablesExist) {
      console.warn(`Supabase connected but table "${missingTable}" was not found or query failed.`);
      console.warn('Please execute the provided schema.sql in your Supabase SQL Editor to create all tables!');
      console.log('Falling back to local JSON database for now.');
      useSupabase = false;
    } else {
      console.log('🎉 Supabase connected successfully! All tables verified. Now running completely on Supabase database.');
      useSupabase = true;
      await seedDataToSupabase();
    }
  } catch (err: any) {
    console.error('Error connecting to Supabase:', err.message || err);
    console.log('Falling back to local JSON database.');
    useSupabase = false;
  }
}

// Seed data from db.json into Supabase if missing
async function seedDataToSupabase() {
  if (!supabase) return;
  console.log('Checking and seeding data from db.json to Supabase...');
  try {
    if (!fs.existsSync(dbPath)) {
      console.log('db.json not found, skipping seeding.');
      return;
    }
    const localDB = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

    // 1. Seed Users
    if (localDB.users && Array.isArray(localDB.users)) {
      for (const u of localDB.users) {
        try {
          const { data: existingUser } = await supabase.from('users').select('id').eq('id', u.id).maybeSingle();
          if (!existingUser) {
            console.log(`Seeding user: ${u.email}`);
            await supabase.from('users').insert({
              id: u.id,
              name: u.name,
              email: u.email,
              password: u.password,
              role: u.role,
              phone: u.phone
            });
          }
        } catch (err: any) {
          console.error(`Error seeding user ${u.id}:`, err.message);
        }
      }
    }

    // 2. Seed Trips
    if (localDB.trips && Array.isArray(localDB.trips)) {
      for (const t of localDB.trips) {
        try {
          const { data: existingTrip } = await supabase.from('trips').select('id').eq('id', t.id).maybeSingle();
          if (!existingTrip) {
            console.log(`Seeding trip: ${t.title || t.titleEn}`);
            const dbTrip = mapTripToDB(t);
            if (dbTrip) {
              if (t.id === 'trip-luxor-aswan') {
                dbTrip.title = 'عجائب الفراعنة: رحلة الأقصر وأسوان الساحرة 4 أيام';
                dbTrip.title_en = 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey';
                dbTrip.description = 'انضم إلينا في جولة ملحمية لزيارة ثلث آثار العالم في الأقصر وأسوان. تشمل الإبحار في فلوكة نيلية، وزيارة معبد الكرنك، ووادي الملوك والملكات، ومعبد فيلة الرائع في أسوان.';
                dbTrip.description_en = t.description;
              } else if (t.id === 'trip-siwa-oasis') {
                dbTrip.title = 'سحر سيوة: رحلة واحة سيوة الغامضة وبحيرات الملح';
                dbTrip.title_en = 'Siwa Oasis Mystic Desert Safari & Salt Lakes';
                dbTrip.description = 'استكشف واحة سيوة الأسطورية وجمال بحيرات الملح العلاجية المدهشة. يشمل رحلة سفاري بسيارات الدفع الرباعي في بحر الرمال الأعظم، التخييم تحت النجوم، قلعة شالي، وعين كليوباترا.';
                dbTrip.description_en = t.description;
              } else if (t.id === 'trip-dahab-sinai') {
                dbTrip.title = 'دهب البوهيمية: مغامرة البلوهول والوديان الملونة';
                dbTrip.title_en = 'Bohemian Dahab: Blue Hole & Sinai Canyon Adventure';
                dbTrip.description = 'اكتشف الأجواء البوهيمية الهادئة والمميزة لمدينة دهب. تشمل السباحة في البلوهول الساحر والوديان الملونة، سهرات جبلية بدوية مميزة، ومشاهدة شروق الشمس من قمة جبل موسى.';
                dbTrip.description_en = t.description;
              } else if (t.id === 'trip-fayoum-oasis') {
                dbTrip.title = 'الهروب البيئي إلى الفيوم: وادي الريان وقرية تونس';
                dbTrip.title_en = 'Fayoum Eco-Escape: Wadi El-Rayan & Tunis Village';
                dbTrip.description = 'الملاذ المثالي لعشاق الطبيعة والفن. استكشف شلالات وادي الريان الطبيعية، وزر قرية تونس لصناعة الخزف، وقم بزيارة موقع وادي الحيتان الأثري المسجل في قائمة اليونسكو.';
                dbTrip.description_en = t.description;
              } else if (t.id === 'trip-alexandria-royal') {
                dbTrip.title = 'جولة الإسكندرية الملكية والتراث الروماني اليوناني';
                dbTrip.title_en = 'Alexandria Royal Day Tour & Greco-Roman Legacy';
                dbTrip.description = 'سافر على طول شاطئ البحر الأبيض المتوسط إلى عروس البحر الإسكندرية، مستكشفاً تراث الإسكندر الأكبر. قم بزيارة الآثار الرومانية، ومكتبة الإسكندرية، وحدائق المنتزه.';
                dbTrip.description_en = t.description;
              }
              await supabase.from('trips').insert([dbTrip]);
            }
          }
        } catch (err: any) {
          console.error(`Error seeding trip ${t.id}:`, err.message);
        }
      }
    }

    // 3. Seed Bookings
    if (localDB.bookings && Array.isArray(localDB.bookings)) {
      for (const b of localDB.bookings) {
        try {
          const { data: existingBooking } = await supabase.from('bookings').select('id').eq('id', b.id).maybeSingle();
          if (!existingBooking) {
            console.log(`Seeding booking: ${b.id}`);
            const dbBooking = mapBookingToDB(b);
            if (dbBooking) {
              await supabase.from('bookings').insert([dbBooking]);
            }
          }
        } catch (err: any) {
          console.error(`Error seeding booking ${b.id}:`, err.message);
        }
      }
    }

    // 4. Seed Reviews
    if (localDB.reviews && Array.isArray(localDB.reviews)) {
      for (const r of localDB.reviews) {
        try {
          const { data: existingReview } = await supabase.from('reviews').select('id').eq('id', r.id).maybeSingle();
          if (!existingReview) {
            console.log(`Seeding review: ${r.id}`);
            const dbReview = mapReviewToDB(r);
            if (dbReview) {
              await supabase.from('reviews').insert([dbReview]);
            }
          }
        } catch (err: any) {
          console.error(`Error seeding review ${r.id}:`, err.message);
        }
      }
    }

    console.log('🎉 Seeding completed successfully!');
  } catch (err: any) {
    console.error('Failed to seed data from db.json into Supabase:', err.message);
  }
}


// Helper to map DB Trip to frontend Trip object
const mapTripToFrontend = (t: any) => {
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    titleEn: t.title_en || '',
    type: t.type || 'public',
    description: t.description || '',
    descriptionEn: t.description_en || '',
    startLocation: t.start_location || '',
    startLocationEn: t.start_location_en || '',
    destination: t.destination || '',
    destinationEn: t.destination_en || '',
    duration: t.duration || '',
    durationEn: t.duration_en || '',
    pricePerSeat: Number(t.price_per_seat) || 0,
    totalSeats: Number(t.total_seats) || 20,
    availableSeats: Number(t.available_seats) || 20,
    images: t.images || [],
    itinerary: t.itinerary || [],
    itineraryEn: t.itinerary_en || [],
    dates: t.available_dates || []
  };
};

const mapTripToDB = (t: any) => {
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    title_en: t.titleEn || t.title,
    type: t.type || 'public',
    description: t.description,
    description_en: t.descriptionEn || t.description,
    start_location: t.startLocation,
    start_location_en: t.startLocationEn || t.startLocation,
    destination: t.destination,
    destination_en: t.destinationEn || t.destination,
    duration: t.duration,
    duration_en: t.durationEn || t.duration,
    price_per_seat: Number(t.pricePerSeat) || 0,
    total_seats: Number(t.totalSeats) || 20,
    available_seats: Number(t.availableSeats) !== undefined ? Number(t.availableSeats) : Number(t.totalSeats) || 20,
    images: t.images || [],
    itinerary: t.itinerary || [],
    itinerary_en: t.itineraryEn || [],
    available_dates: t.dates || []
  };
};

// Helper to map DB Booking to frontend Booking
const mapBookingToFrontend = (b: any) => {
  if (!b) return null;
  return {
    id: b.id,
    userId: b.user_id,
    userName: b.user_name || '',
    userEmail: b.user_email || '',
    userPhone: b.user_phone || '',
    tripId: b.trip_id,
    tripTitle: b.trip_title,
    tripType: b.trip_type || 'public',
    bookingDate: b.booking_date,
    travelDate: b.travel_date,
    seatsBooked: Number(b.seats_booked) || 1,
    totalPrice: Number(b.total_price) || 0,
    status: b.status,
    paymentMethod: b.payment_method || 'vodafone_cash',
    paymentReceiptUrl: b.payment_receipt_url,
    paymentReceiptUploadedAt: b.payment_receipt_uploaded_at,
    vehicleType: b.vehicle_type,
    startLocation: b.start_location,
    destination: b.destination,
    routeDistanceKm: b.route_distance_km ? Number(b.route_distance_km) : undefined
  };
};

const mapBookingToDB = (b: any) => {
  if (!b) return null;
  return {
    id: b.id,
    user_id: b.userId,
    trip_id: b.tripId || null,
    trip_title: b.tripTitle,
    trip_type: b.tripType || 'public',
    booking_date: b.bookingDate || new Date().toISOString(),
    travel_date: b.travelDate,
    seats_booked: Number(b.seatsBooked) || 1,
    total_price: Number(b.totalPrice) || 0,
    status: b.status || 'pending',
    payment_method: b.paymentMethod || 'vodafone_cash',
    payment_receipt_url: b.paymentReceiptUrl || null,
    payment_receipt_uploaded_at: b.paymentReceiptUploadedAt || null,
    vehicle_type: b.vehicleType || null,
    start_location: b.startLocation || null,
    destination: b.destination || null,
    route_distance_km: b.routeDistanceKm || null
  };
};

// Helper to map DB Review to frontend
const mapReviewToFrontend = (r: any) => {
  if (!r) return null;
  return {
    id: r.id,
    userId: r.user_id,
    userName: r.user_name || '',
    tripId: r.trip_id,
    tripTitle: r.trip_title,
    rating: Number(r.rating) || 5,
    comment: r.comment || '',
    sentiment: r.sentiment || 'neutral',
    tags: r.tags || [],
    date: r.created_date ? new Date(r.created_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  };
};

const mapReviewToDB = (r: any) => {
  if (!r) return null;
  return {
    id: r.id,
    user_id: r.userId,
    user_name: r.userName || '',
    trip_id: r.tripId,
    trip_title: r.tripTitle,
    rating: Number(r.rating) || 5,
    comment: r.comment,
    sentiment: r.sentiment || 'neutral',
    tags: r.tags || [],
    created_date: r.date || new Date().toISOString().split('T')[0]
  };
};

// Helper to map DB Notification to frontend
const mapNotificationToFrontend = (n: any) => {
  if (!n) return null;
  return {
    id: n.id,
    userId: n.user_id,
    title: n.title,
    titleEn: n.title_en || '',
    message: n.message,
    messageEn: n.message_en || '',
    bookingId: n.booking_id,
    tripTitle: n.trip_title,
    newStatus: n.new_status,
    read: n.is_read || false,
    createdAt: n.created_at
  };
};

const mapNotificationToDB = (n: any) => {
  if (!n) return null;
  return {
    id: n.id,
    user_id: n.userId,
    title: n.title,
    title_en: n.titleEn || n.title,
    message: n.message,
    message_en: n.messageEn || n.message,
    booking_id: n.bookingId || null,
    trip_title: n.tripTitle || null,
    new_status: n.newStatus || null,
    is_read: n.read || false,
    created_at: n.createdAt || new Date().toISOString()
  };
};


// Ensure database directory and file exist
const dbPath = path.join(process.cwd(), 'data', 'db.json');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Helper to load static seed data
import { SEED_TRIPS } from './src/data/egyptDestinations.js';

const defaultDb = {
  users: [
    { id: 'u-admin', name: 'أحمد مدير المنصة', email: 'admin@egypt.com', password: 'admin123', role: 'admin', phone: '+201012345678' },
    { id: 'u-customer1', name: 'سارة محمد', email: 'customer@egypt.com', password: 'customer123', role: 'customer', phone: '+201198765432' }
  ],
  trips: SEED_TRIPS,
  bookings: [
    {
      id: 'b-mock-1',
      userId: 'u-customer1',
      userName: 'سارة محمد',
      userEmail: 'customer@egypt.com',
      userPhone: '+201198765432',
      tripId: 'trip-luxor-aswan',
      tripTitle: 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey',
      tripType: 'public',
      bookingDate: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      travelDate: '2026-07-10',
      seatsBooked: 2,
      totalPrice: 8400,
      status: 'confirmed',
      paymentMethod: 'vodafone_cash',
      paymentReceiptUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
      paymentReceiptUploadedAt: new Date(Date.now() - 46 * 3600 * 1000).toISOString()
    },
    {
      id: 'b-mock-2',
      userId: 'u-customer1',
      userName: 'سارة محمد',
      userEmail: 'customer@egypt.com',
      userPhone: '+201198765432',
      tripId: 'trip-siwa-oasis',
      tripTitle: 'Siwa Oasis Mystic Desert Safari & Salt Lakes',
      tripType: 'public',
      bookingDate: new Date().toISOString(),
      travelDate: '2026-07-15',
      seatsBooked: 1,
      totalPrice: 2900,
      status: 'pending',
      paymentMethod: 'vodafone_cash'
    }
  ],
  reviews: [
    {
      id: 'r-mock-1',
      userId: 'u-customer1',
      userName: 'سارة محمد',
      tripId: 'trip-luxor-aswan',
      tripTitle: 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey',
      rating: 5,
      comment: 'كانت رحلة مذهلة بكل المقاييس! التنظيم دقيق، والمرشد السياحي كان غزيراً بالمعلومات والود. الفندق والنيل رائعين، أنصح الجميع بزيارتها.',
      sentiment: 'positive',
      tags: ['Culture', 'Must See', 'Friendly Guide'],
      date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0]
    },
    {
      id: 'r-mock-2',
      userId: 'u-customer1',
      userName: 'سارة محمد',
      tripId: 'trip-siwa-oasis',
      tripTitle: 'Siwa Oasis Mystic Desert Safari & Salt Lakes',
      rating: 4,
      comment: 'سيوة جميلة جداً ومريحة للأعصاب. بحيرات الملح خيالية والسباحة فيها تجربة لا تُنسى. الطريق كان طويلاً ومتعباً قليلاً لكن الواحة تستحق العناء.',
      sentiment: 'positive',
      tags: ['Nature', 'Scenic', 'Relaxing'],
      date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0]
    }
  ],
  notifications: []
};

if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2), 'utf-8');
  console.log('Database initialized with default seed data.');
}

// Database reading/writing utility
const readDB = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf-8');
    const db = JSON.parse(data);
    if (!db.notifications) {
      db.notifications = [];
    }
    return db;
  } catch (err) {
    console.error('Error reading DB:', err);
    const dbWithNotifications = { ...defaultDb };
    if (!dbWithNotifications.notifications) {
      dbWithNotifications.notifications = [];
    }
    return dbWithNotifications;
  }
};

const writeDB = (data: any) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB:', err);
  }
};

// --- AUTH API ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (useSupabase && supabase) {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .maybeSingle();
        
      if (error) throw error;
      if (!user) {
        return res.status(401).json({ message: 'Email or password incorrect' });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      return res.json({
        token: `mock-jwt-token-${user.id}-${Date.now()}`,
        user: userWithoutPassword
      });
    } catch (err: any) {
      console.error('Login error in Supabase:', err.message);
      return res.status(500).json({ message: 'Internal server error during login' });
    }
  }

  // Local fallback
  const db = readDB();
  const user = db.users.find((u: any) => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ message: 'Email or password incorrect' });
  }
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({
    token: `mock-jwt-token-${user.id}-${Date.now()}`,
    user: userWithoutPassword
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone, role = 'customer' } = req.body;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
        
      if (checkError) throw checkError;
      if (existing) {
        return res.status(400).json({ message: 'Email already registered' });
      }
      
      const newUser = {
        id: `u-${Date.now()}`,
        name,
        email,
        password,
        phone: phone || '',
        role
      };
      
      const { error: insertError } = await supabase
        .from('users')
        .insert([newUser]);
        
      if (insertError) throw insertError;
      
      const { password: _, ...userWithoutPassword } = newUser;
      return res.status(201).json({
        token: `mock-jwt-token-${newUser.id}-${Date.now()}`,
        user: userWithoutPassword
      });
    } catch (err: any) {
      console.error('Register error in Supabase:', err.message);
      return res.status(500).json({ message: 'Internal server error during registration' });
    }
  }

  // Local fallback
  const db = readDB();
  
  if (db.users.some((u: any) => u.email === email)) {
    return res.status(400).json({ message: 'Email already registered' });
  }
  
  const newUser = {
    id: `u-${Date.now()}`,
    name,
    email,
    password,
    phone,
    role
  };
  
  db.users.push(newUser);
  writeDB(db);
  
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json({
    token: `mock-jwt-token-${newUser.id}-${Date.now()}`,
    user: userWithoutPassword
  });
});

// --- TRIPS API ---
app.get('/api/trips', async (req, res) => {
  if (useSupabase && supabase) {
    try {
      const { data: trips, error } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      const formattedTrips = trips.map(mapTripToFrontend);
      return res.json(formattedTrips);
    } catch (err: any) {
      console.error('Fetch trips error in Supabase:', err.message);
      // Local fallback
      const db = readDB();
      return res.json(db.trips);
    }
  }

  const db = readDB();
  res.json(db.trips);
});

app.post('/api/trips', async (req, res) => {
  const { title, type, description, startLocation, destination, duration, pricePerSeat, totalSeats, images, itinerary, dates } = req.body;
  
  const newTrip = {
    id: `trip-${Date.now()}`,
    title,
    type,
    description,
    startLocation,
    destination,
    duration,
    pricePerSeat: Number(pricePerSeat) || 0,
    totalSeats: Number(totalSeats) || 20,
    availableSeats: Number(totalSeats) || 20,
    images: images || ['https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=400'],
    itinerary: itinerary || [],
    dates: dates || [new Date().toISOString().split('T')[0]]
  };
  
  if (useSupabase && supabase) {
    try {
      const dbTrip = mapTripToDB(newTrip);
      const { error } = await supabase
        .from('trips')
        .insert([dbTrip]);
        
      if (error) throw error;
      return res.status(201).json(newTrip);
    } catch (err: any) {
      console.error('Create trip error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to create trip' });
    }
  }

  const db = readDB();
  db.trips.unshift(newTrip);
  writeDB(db);
  res.status(201).json(newTrip);
});

app.put('/api/trips/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('trips')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'Trip not found' });
      }
      
      const updatedFrontend = {
        ...mapTripToFrontend(existing),
        ...req.body
      };
      
      const dbTrip = mapTripToDB(updatedFrontend);
      const { error: updateError } = await supabase
        .from('trips')
        .update(dbTrip)
        .eq('id', id);
        
      if (updateError) throw updateError;
      return res.json(updatedFrontend);
    } catch (err: any) {
      console.error('Update trip error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to update trip' });
    }
  }

  const db = readDB();
  const index = db.trips.findIndex((t: any) => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Trip not found' });
  }
  
  db.trips[index] = {
    ...db.trips[index],
    ...req.body
  };
  
  writeDB(db);
  res.json(db.trips[index]);
});

app.delete('/api/trips/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      return res.json({ message: 'Trip deleted successfully' });
    } catch (err: any) {
      console.error('Delete trip error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to delete trip' });
    }
  }

  const db = readDB();
  const index = db.trips.findIndex((t: any) => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Trip not found' });
  }
  
  db.trips.splice(index, 1);
  writeDB(db);
  res.json({ message: 'Trip deleted successfully' });
});

// --- BOOKINGS API ---
app.get('/api/bookings', async (req, res) => {
  const { userId } = req.query;
  
  if (useSupabase && supabase) {
    try {
      let query = supabase.from('bookings').select('*, users!inner(name, email, phone)').order('booking_date', { ascending: false });
      if (userId) {
        query = query.eq('user_id', userId);
      }
      
      const { data: bookings, error } = await query;
      if (error) throw error;
      
      const formattedBookings = bookings.map((b: any) => {
        const front = mapBookingToFrontend(b);
        if (b.users && front) {
          front.userName = b.users.name || '';
          front.userEmail = b.users.email || '';
          front.userPhone = b.users.phone || '';
        }
        return front;
      });
      
      return res.json(formattedBookings);
    } catch (err: any) {
      console.error('Fetch bookings error in Supabase:', err.message);
      try {
        let fallbackQuery = supabase.from('bookings').select('*').order('booking_date', { ascending: false });
        if (userId) {
          fallbackQuery = fallbackQuery.eq('user_id', userId);
        }
        const { data: bRaw, error: errRaw } = await fallbackQuery;
        if (errRaw) throw errRaw;
        return res.json(bRaw.map(mapBookingToFrontend));
      } catch (fallbackErr: any) {
        console.error('Fallback fetch bookings error:', fallbackErr.message);
        // Fallback to local JSON database!
        const db = readDB();
        if (userId) {
          const userBookings = db.bookings.filter((b: any) => b.userId === userId);
          return res.json(userBookings);
        }
        return res.json(db.bookings);
      }
    }
  }

  const db = readDB();
  if (userId) {
    const userBookings = db.bookings.filter((b: any) => b.userId === userId);
    return res.json(userBookings);
  }
  res.json(db.bookings);
});

app.post('/api/bookings', async (req, res) => {
  const {
    userId, userName, userEmail, userPhone,
    tripId, tripTitle, tripType, travelDate,
    seatsBooked, totalPrice, paymentMethod,
    vehicleType, startLocation, destination, routeDistanceKm
  } = req.body;
  
  const newBooking = {
    id: `b-${Date.now()}`,
    userId,
    userName,
    userEmail,
    userPhone,
    tripId,
    tripTitle,
    tripType,
    bookingDate: new Date().toISOString(),
    travelDate,
    seatsBooked: Number(seatsBooked) || 1,
    totalPrice: Number(totalPrice),
    status: 'pending',
    paymentMethod,
    vehicleType,
    startLocation,
    destination,
    routeDistanceKm
  };

  if (useSupabase && supabase) {
    try {
      if (tripType === 'public' && tripId) {
        const { data: trip, error: tripError } = await supabase
          .from('trips')
          .select('available_seats')
          .eq('id', tripId)
          .maybeSingle();
          
        if (tripError) throw tripError;
        if (trip && trip.available_seats !== undefined) {
          if (trip.available_seats < seatsBooked) {
            return res.status(400).json({ message: 'Sorry, not enough seats available.' });
          }
        }
      }
      
      const dbBooking = mapBookingToDB(newBooking);
      const { error: insertError } = await supabase
        .from('bookings')
        .insert([dbBooking]);
        
      if (insertError) throw insertError;
      return res.status(201).json(newBooking);
    } catch (err: any) {
      console.error('Create booking error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to create booking' });
    }
  }

  const db = readDB();
  
  if (tripType === 'public') {
    const trip = db.trips.find((t: any) => t.id === tripId);
    if (trip && trip.availableSeats !== undefined) {
      if (trip.availableSeats < seatsBooked) {
        return res.status(400).json({ message: 'Sorry, not enough seats available.' });
      }
    }
  }
  
  db.bookings.unshift(newBooking);
  writeDB(db);
  res.status(201).json(newBooking);
});

// Upload Vodafone Cash payment receipt
app.post('/api/bookings/:id/receipt', async (req, res) => {
  const { id } = req.params;
  const { receiptUrl } = req.body;
  const urlToUse = receiptUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400';
  const uploadedAt = new Date().toISOString();
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          payment_receipt_url: urlToUse,
          payment_receipt_uploaded_at: uploadedAt
        })
        .eq('id', id);
        
      if (updateError) throw updateError;
      
      const updatedBooking = mapBookingToFrontend({
        ...existing,
        payment_receipt_url: urlToUse,
        payment_receipt_uploaded_at: uploadedAt
      });
      return res.json(updatedBooking);
    } catch (err: any) {
      console.error('Upload receipt error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to update receipt' });
    }
  }

  const db = readDB();
  const index = db.bookings.findIndex((b: any) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  
  db.bookings[index].paymentReceiptUrl = urlToUse;
  db.bookings[index].paymentReceiptUploadedAt = uploadedAt;
  
  writeDB(db);
  res.json(db.bookings[index]);
});

// Admin approves/rejects Vodafone Cash booking
app.post('/api/bookings/:id/verify', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'confirmed' or 'cancelled'
  
  if (useSupabase && supabase) {
    try {
      const { data: booking, error: fetchError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      const oldStatus = booking.status;
      
      if (status !== oldStatus) {
        if (status === 'confirmed' && oldStatus !== 'confirmed') {
          if (booking.trip_type === 'public' && booking.trip_id) {
            const { data: trip, error: tripError } = await supabase
              .from('trips')
              .select('available_seats')
              .eq('id', booking.trip_id)
              .maybeSingle();
              
            if (!tripError && trip) {
              let newSeats = (trip.available_seats || 0) - (booking.seats_booked || 1);
              if (newSeats < 0) newSeats = 0;
              await supabase
                .from('trips')
                .update({ available_seats: newSeats })
                .eq('id', booking.trip_id);
            }
          }
        } else if (status === 'cancelled' && oldStatus === 'confirmed') {
          if (booking.trip_type === 'public' && booking.trip_id) {
            const { data: trip, error: tripError } = await supabase
              .from('trips')
              .select('available_seats')
              .eq('id', booking.trip_id)
              .maybeSingle();
              
            if (!tripError && trip) {
              let newSeats = (trip.available_seats || 0) + (booking.seats_booked || 1);
              await supabase
                .from('trips')
                .update({ available_seats: newSeats })
                .eq('id', booking.trip_id);
            }
          }
        }
        
        const { error: updateError } = await supabase
          .from('bookings')
          .update({ status })
          .eq('id', id);
          
        if (updateError) throw updateError;
        
        const notificationId = `n-${Date.now()}`;
        const notificationTitle = status === 'confirmed' ? 'تم تأكيد حجزك بنجاح! 🎉' : 'تم إلغاء حجزك ⚠️';
        const notificationTitleEn = status === 'confirmed' ? 'Booking Confirmed Successfully! 🎉' : 'Booking Cancelled ⚠️';
        const notificationMsg = status === 'confirmed' 
          ? `يسعدنا إبلاغك بأنه تم تأكيد حجزك لرحلة "${booking.trip_title}" بنجاح. نتمنى لك رحلة سعيدة!`
          : `نأسف لإبلاغك بأنه قد تم إلغاء حجزك لرحلة "${booking.trip_title}". لمزيد من التفاصيل يرجى التواصل معنا.`;
        const notificationMsgEn = status === 'confirmed'
          ? `We are happy to inform you that your booking for the trip "${booking.trip_title}" has been confirmed. Have a wonderful journey!`
          : `We regret to inform you that your booking for the trip "${booking.trip_title}" has been cancelled. Please contact support for details.`;
          
        const newNotification = {
          id: notificationId,
          user_id: booking.user_id,
          title: notificationTitle,
          title_en: notificationTitleEn,
          message: notificationMsg,
          message_en: notificationMsgEn,
          booking_id: booking.id,
          trip_title: booking.trip_title,
          new_status: status,
          is_read: false,
          created_at: new Date().toISOString()
        };
        
        await supabase.from('notifications').insert([newNotification]);
      }
      
      const { data: updatedBooking, error: fetchUpdatedError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchUpdatedError) throw fetchUpdatedError;
      return res.json(mapBookingToFrontend(updatedBooking));
    } catch (err: any) {
      console.error('Verify booking error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to verify booking' });
    }
  }

  const db = readDB();
  const bookingIndex = db.bookings.findIndex((b: any) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  
  const booking = db.bookings[bookingIndex];
  const oldStatus = booking.status;
  
  if (status === 'confirmed' && oldStatus !== 'confirmed') {
    if (booking.tripType === 'public') {
      const tripIndex = db.trips.findIndex((t: any) => t.id === booking.tripId);
      if (tripIndex !== -1 && db.trips[tripIndex].availableSeats !== undefined) {
        db.trips[tripIndex].availableSeats -= booking.seatsBooked;
        if (db.trips[tripIndex].availableSeats < 0) {
          db.trips[tripIndex].availableSeats = 0;
        }
      }
    }
  } else if (status === 'cancelled' && oldStatus === 'confirmed') {
    if (booking.tripType === 'public') {
      const tripIndex = db.trips.findIndex((t: any) => t.id === booking.tripId);
      if (tripIndex !== -1 && db.trips[tripIndex].availableSeats !== undefined) {
        db.trips[tripIndex].availableSeats += booking.seatsBooked;
      }
    }
  }
  
  db.bookings[bookingIndex].status = status;

  if (status !== oldStatus) {
    const notificationId = `n-${Date.now()}`;
    const notificationTitle = status === 'confirmed' ? 'تم تأكيد حجزك بنجاح! 🎉' : 'تم إلغاء حجزك ⚠️';
    const notificationMsg = status === 'confirmed' 
      ? `يسعدنا إبلاغك بأنه تم تأكيد حجزك لرحلة "${booking.tripTitle}" بنجاح. نتمنى لك رحلة سعيدة!`
      : `نأسف لإبلاغك بأنه قد تم إلغاء حجزك لرحلة "${booking.tripTitle}". لمزيد من التفاصيل يرجى التواصل معنا.`;

    const newNotification = {
      id: notificationId,
      userId: booking.userId,
      title: notificationTitle,
      message: notificationMsg,
      bookingId: booking.id,
      tripTitle: booking.tripTitle,
      newStatus: status,
      read: false,
      createdAt: new Date().toISOString()
    };

    if (!db.notifications) {
      db.notifications = [];
    }
    db.notifications.unshift(newNotification);
  }

  writeDB(db);
  res.json(db.bookings[bookingIndex]);
});

// --- NOTIFICATIONS API ---
app.get('/api/notifications', async (req, res) => {
  const { userId } = req.query;
  
  if (useSupabase && supabase) {
    try {
      let query = supabase.from('notifications').select('*').order('created_at', { ascending: false });
      if (userId) {
        query = query.eq('user_id', userId);
      }
      const { data: notifications, error } = await query;
      if (error) throw error;
      return res.json(notifications.map(mapNotificationToFrontend));
    } catch (err: any) {
      console.error('Fetch notifications error in Supabase:', err.message);
      // Fallback to local JSON database!
      const db = readDB();
      if (userId) {
        const userNotifications = (db.notifications || []).filter((n: any) => n.userId === userId);
        return res.json(userNotifications);
      }
      return res.json(db.notifications || []);
    }
  }

  const db = readDB();
  if (userId) {
    const userNotifications = (db.notifications || []).filter((n: any) => n.userId === userId);
    return res.json(userNotifications);
  }
  
  res.json(db.notifications || []);
});

app.post('/api/notifications/:id/read', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('notifications')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'Notification not found' });
      }
      
      const { error: updateError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);
        
      if (updateError) throw updateError;
      
      const updated = mapNotificationToFrontend({ ...existing, is_read: true });
      return res.json(updated);
    } catch (err: any) {
      console.error('Read notification error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to mark notification as read' });
    }
  }

  const db = readDB();
  if (!db.notifications) {
    db.notifications = [];
  }
  
  const index = db.notifications.findIndex((n: any) => n.id === id);
  if (index !== -1) {
    db.notifications[index].read = true;
    writeDB(db);
    return res.json(db.notifications[index]);
  }
  
  res.status(404).json({ message: 'Notification not found' });
});

app.post('/api/notifications/read-all', async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ message: 'userId is required' });
  }
  
  if (useSupabase && supabase) {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId);
        
      if (error) throw error;
      return res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err: any) {
      console.error('Read all notifications error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to mark notifications as read' });
    }
  }

  const db = readDB();
  if (!db.notifications) {
    db.notifications = [];
  }
  
  db.notifications.forEach((n: any) => {
    if (n.userId === userId) {
      n.read = true;
    }
  });
  
  writeDB(db);
  res.json({ success: true, message: 'All notifications marked as read' });
});

// --- REVIEWS API ---
app.get('/api/reviews', async (req, res) => {
  if (useSupabase && supabase) {
    try {
      const { data: reviews, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_date', { ascending: false });
        
      if (error) throw error;
      return res.json(reviews.map(mapReviewToFrontend));
    } catch (err: any) {
      console.error('Fetch reviews error in Supabase:', err.message);
      // Fallback to local JSON database!
      const db = readDB();
      return res.json(db.reviews);
    }
  }

  const db = readDB();
  res.json(db.reviews);
});

app.post('/api/reviews', async (req, res) => {
  const { userId, userName, tripId, tripTitle, rating, comment, sentiment, tags } = req.body;
  
  const newReview = {
    id: `r-${Date.now()}`,
    userId,
    userName,
    tripId,
    tripTitle,
    rating: Number(rating),
    comment,
    sentiment: sentiment || 'neutral',
    tags: tags || [],
    date: new Date().toISOString().split('T')[0]
  };

  if (useSupabase && supabase) {
    try {
      const dbReview = mapReviewToDB(newReview);
      const { error } = await supabase
        .from('reviews')
        .insert([dbReview]);
        
      if (error) throw error;
      return res.status(201).json(newReview);
    } catch (err: any) {
      console.error('Create review error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to submit review' });
    }
  }

  const db = readDB();
  db.reviews.unshift(newReview);
  writeDB(db);
  res.status(201).json(newReview);
});

// Smart Review Analyzer via Gemini AI
app.post('/api/reviews/analyze', async (req, res) => {
  const { comment } = req.body;
  
  if (!comment) {
    return res.status(400).json({ error: 'Comment is required for analysis' });
  }
  
  if (!ai) {
    // Local fallback sentiment analysis
    const word = comment.toLowerCase();
    const isPositive = word.includes('جيد') || word.includes('جميل') || word.includes('رائع') || word.includes('ممتاز') || word.includes('تحفة') || word.includes('أعجبني') || word.includes('amazing') || word.includes('great') || word.includes('excellent') || word.includes('nice') || word.includes('beautiful');
    const isNegative = word.includes('سيء') || word.includes('متعب') || word.includes('غالي') || word.includes('سئ') || word.includes('تأخير') || word.includes('bad') || word.includes('terrible') || word.includes('wasted') || word.includes('expensive');
    
    const sentiment = isPositive ? 'positive' : isNegative ? 'negative' : 'neutral';
    const tags = [];
    if (word.includes('مرشد') || word.includes('guide')) tags.push('Friendly Guide');
    if (word.includes('طعام') || word.includes('أكل') || word.includes('food')) tags.push('Great Food');
    if (word.includes('بحر') || word.includes('سيوة') || word.includes('nature') || word.includes('relax')) tags.push('Scenic');
    if (word.includes('تاريخ') || word.includes('معبد') || word.includes('آثار') || word.includes('history')) tags.push('Culture');
    
    if (tags.length === 0) tags.push(isPositive ? 'Satisfied' : 'General Feedback');
    
    return res.json({ sentiment, tags });
  }
  
  try {
    const prompt = `Analyze this traveler review in Egypt. Give its sentiment (either 'positive', 'neutral', or 'negative') and assign 2 to 3 visual English keywords tags representing categories (e.g. 'Culture', 'Beach', 'Scenic', 'Friendly Guide', 'Great Value', 'Relaxing', 'Adventure'). Keep the output in standard JSON.
    Review: "${comment}"
    Return JSON format only: { "sentiment": "...", "tags": ["tag1", "tag2"] }`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });
    
    const analysis = JSON.parse(response.text.trim());
    res.json(analysis);
  } catch (error) {
    console.error('Error in review analysis:', error);
    res.json({ sentiment: 'neutral', tags: ['Traveler Review'] });
  }
});

// --- CHAT WITH AI TOUR GUIDE ---
app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body; // Array of ChatMessages
  
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: 'Messages are required for chat' });
  }
  
  if (!ai) {
    const lastMsg = messages[messages.length - 1].text;
    let fallbackReply = `أهلاً بك! أنا مرشدك السياحي المحلي في مصر. عذراً، ميزة الذكاء الاصطناعي النشطة تواجه صعوبة في الاتصال بمفاتيح التشغيل. لكن يسعدني إخبارك أن رحلاتنا إلى الأقصر وأسوان، سيوة، ودهب متوفرة للحجز بأسعار تبدأ من 2100 جنيه! هل تود تصميم رحلة خاصة أم تفضل الانضمام لرحلة جماعية؟`;
    
    if (lastMsg.toLowerCase().includes('سيوة') || lastMsg.includes('siwa')) {
      fallbackReply = `واحة سيوة هي لؤلؤة الصحراء الغربية بمصر! أنصحك بزيارة بحيرات الملح العلاجية حيث يمكنك العوم والطفو بسهولة، وقلعة شالي القديمة، وعين كليوباترا، والقيام برحلة سفاري بالدفع الرباعي في بحر الرمال الأعظم. هل تود حجز رحلتنا الجماعية القادمة إلى سيوة؟`;
    } else if (lastMsg.toLowerCase().includes('أقصر') || lastMsg.toLowerCase().includes('luxor')) {
      fallbackReply = `الأقصر تضم ثلث آثار العالم القديم! أنصحك بشدة بزيارة معبد الكرنك الرائع، ووادي الملوك حيث مقبرة توت عنخ آمون، ومعبد حتشبسوت المنحوت في الصخر. هل تود السفر برحلة عامة أم سيارة خاصة؟`;
    }
    
    return res.json({ text: fallbackReply });
  }
  
  try {
    const formattedHistory = messages.slice(0, -1).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));
    
    const currentMessage = messages[messages.length - 1].text;
    
    const systemInstruction = `You are the "NilePath Smart AI Guide" (مساعد نيل باث الذكي), a friendly, high-spirited, and certified Egyptian local tour guide assistant. 
    You help domestic and international tourists design custom itineraries, choose destinations (Cairo, Luxor, Aswan, Sharm, Dahab, Siwa Oasis, Fayoum), and explain dynamic prices.
    You speak mostly in friendly Egyptian dialect Arabic (العامية المصرية) combined with professional guidance, or in English if they ask in English. Keep answers engaging, structured, and informative.
    Refer positively to the platforms pre-scheduled trips to Siwa Oasis (2900 EGP), Luxor/Aswan (4200 EGP), and Dahab (2100 EGP) or our private customized vehicles if they ask for dynamic planning.`;
    
    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction,
        temperature: 0.8
      },
      history: formattedHistory
    });
    
    const response = await chat.sendMessage({ message: currentMessage });
    res.json({ text: response.text });
  } catch (error) {
    console.error('Error in AI tour guide chat:', error);
    res.status(500).json({ error: 'Failed to generate guide message' });
  }
});

// --- ADMIN USERS API ---
app.get('/api/users', async (req, res) => {
  if (useSupabase && supabase) {
    try {
      const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return res.json(users);
    } catch (err: any) {
      console.error('Fetch users error in Supabase:', err.message);
      // Fallback to local JSON database!
      const db = readDB();
      return res.json(db.users);
    }
  }

  const db = readDB();
  res.json(db.users);
});

app.post('/api/users', async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  
  const newUser = {
    id: `u-${Date.now()}`,
    name,
    email,
    password,
    phone: phone || '',
    role: role || 'customer'
  };

  if (useSupabase && supabase) {
    try {
      const { data: existing, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
        
      if (checkError) throw checkError;
      if (existing) {
        return res.status(400).json({ message: 'البريد الإلكتروني مسجل بالفعل' });
      }
      
      const { error } = await supabase
        .from('users')
        .insert([newUser]);
        
      if (error) throw error;
      return res.status(201).json(newUser);
    } catch (err: any) {
      console.error('Create user error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to create user' });
    }
  }

  const db = readDB();
  if (db.users.some((u: any) => u.email === email)) {
    return res.status(400).json({ message: 'البريد الإلكتروني مسجل بالفعل' });
  }

  db.users.push(newUser);
  writeDB(db);
  res.status(201).json(newUser);
});

app.put('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'المستخدم غير موجود' });
      }
      
      const updatedUser = {
        ...existing,
        ...req.body
      };
      
      const { error } = await supabase
        .from('users')
        .update(updatedUser)
        .eq('id', id);
        
      if (error) throw error;
      return res.json(updatedUser);
    } catch (err: any) {
      console.error('Update user error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to update user' });
    }
  }

  const db = readDB();
  const index = db.users.findIndex((u: any) => u.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'المستخدم غير موجود' });
  }

  db.users[index] = {
    ...db.users[index],
    ...req.body
  };

  writeDB(db);
  res.json(db.users[index]);
});

app.delete('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      return res.json({ message: 'تم حذف المستخدم بنجاح' });
    } catch (err: any) {
      console.error('Delete user error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to delete user' });
    }
  }

  const db = readDB();
  const index = db.users.findIndex((u: any) => u.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'المستخدم غير موجود' });
  }

  db.users.splice(index, 1);
  writeDB(db);
  res.json({ message: 'تم حذف المستخدم بنجاح' });
});

// --- ADMIN EXTRA BOOKINGS API ---
app.put('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'الحجز غير موجود' });
      }
      
      const updatedFrontend = {
        ...mapBookingToFrontend(existing),
        ...req.body
      };
      
      const dbBooking = mapBookingToDB(updatedFrontend);
      const { error } = await supabase
        .from('bookings')
        .update(dbBooking)
        .eq('id', id);
        
      if (error) throw error;
      return res.json(updatedFrontend);
    } catch (err: any) {
      console.error('Update booking error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to update booking' });
    }
  }

  const db = readDB();
  const index = db.bookings.findIndex((b: any) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'الحجز غير موجود' });
  }

  db.bookings[index] = {
    ...db.bookings[index],
    ...req.body
  };

  writeDB(db);
  res.json(db.bookings[index]);
});

app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      return res.json({ message: 'تم حذف الحجز بنجاح' });
    } catch (err: any) {
      console.error('Delete booking error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to delete booking' });
    }
  }

  const db = readDB();
  const index = db.bookings.findIndex((b: any) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'الحجز غير موجود' });
  }

  db.bookings.splice(index, 1);
  writeDB(db);
  res.json({ message: 'تم حذف الحجز بنجاح' });
});

// --- ADMIN EXTRA REVIEWS API ---
app.put('/api/reviews/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { data: existing, error: fetchError } = await supabase
        .from('reviews')
        .select('*')
        .eq('id', id)
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      if (!existing) {
        return res.status(404).json({ message: 'المراجعة غير موجودة' });
      }
      
      const updatedFrontend = {
        ...mapReviewToFrontend(existing),
        ...req.body
      };
      
      const dbReview = mapReviewToDB(updatedFrontend);
      const { error } = await supabase
        .from('reviews')
        .update(dbReview)
        .eq('id', id);
        
      if (error) throw error;
      return res.json(updatedFrontend);
    } catch (err: any) {
      console.error('Update review error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to update review' });
    }
  }

  const db = readDB();
  const index = db.reviews.findIndex((r: any) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'المراجعة غير موجودة' });
  }

  db.reviews[index] = {
    ...db.reviews[index],
    ...req.body
  };

  writeDB(db);
  res.json(db.reviews[index]);
});

app.delete('/api/reviews/:id', async (req, res) => {
  const { id } = req.params;
  
  if (useSupabase && supabase) {
    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      return res.json({ message: 'تم حذف المراجعة بنجاح' });
    } catch (err: any) {
      console.error('Delete review error in Supabase:', err.message);
      return res.status(500).json({ message: 'Failed to delete review' });
    }
  }

  const db = readDB();
  const index = db.reviews.findIndex((r: any) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'المراجعة غير موجودة' });
  }

  db.reviews.splice(index, 1);
  writeDB(db);
  res.json({ message: 'تم حذف المراجعة بنجاح' });
});

// --- FAQS AI ENDPOINT ---
app.post('/api/faq/ask', async (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: 'السؤال مطلوب لتوليد الإجابة' });
  }

  // Load FAQ/Policies documents to feed as context
  let faqContent = "";
  try {
    const faqPath = path.join(process.cwd(), 'src', 'data', 'faq_docs.json');
    if (fs.existsSync(faqPath)) {
      faqContent = fs.readFileSync(faqPath, 'utf8');
    }
  } catch (err) {
    console.error('Error reading faq_docs.json:', err);
  }

  if (!ai) {
    // Local fallback answers based on matching keywords
    const q = question.toLowerCase();
    let reply = "أهلاً بك! لم أتمكن من العثور على إجابة محددة لسؤالك حالياً. يرجى التواصل مع الدعم الفني لمساعدتك بشكل مباشر.";
    if (q.includes('إلغاء') || q.includes('الغاء') || q.includes('استرداد') || q.includes('عربون') || q.includes('cancel')) {
      reply = "تتيح الجوار للرحلات إلغاء الحجز واسترداد العربون بالكامل (100%) إذا تم الإلغاء قبل موعد الرحلة بـ 7 أيام أو أكثر. وإذا تم الإلغاء قبل 3 إلى 6 أيام يتم استرداد 50% أو الاحتفاظ بالعربون كرصيد لرحلات أخرى. بينما لا يمكن الاسترداد إذا كان الإلغاء قبل أقل من 48 ساعة.";
    } else if (q.includes('طرق الدفع') || q.includes('دفع') || q.includes('كاش') || q.includes('فيزا') || q.includes('pay')) {
      reply = "ندعم الدفع عبر بطاقات الائتمان (فيزا وماستركارد)، فودافون كاش، والمحافظ الإلكترونية، والتحويل البنكي المباشر. كما يجب تأكيد حجزك بدفع عربة بنسبة 25% على الأقل ورفع صورة إيصال الدفع عبر المنصة.";
    } else if (q.includes('أطفال') || q.includes('طفل') || q.includes('خصم') || q.includes('children')) {
      reply = "الأطفال دون سن 6 سنوات يسافرون مجاناً تماماً (بدون مقعد مخصص بالحافلة وبحد أقصى طفل واحد لكل عائلة). والأطفال من 6 إلى 12 سنة يحصلون على خصم بنسبة 50% مع توفير مقعد مخصص ومستقل لهم.";
    } else if (q.includes('شارتر') || q.includes('خاصة') || q.includes('سيارة') || q.includes('private')) {
      reply = "أسعار الرحلات الخاصة (الشارتر) تشمل حجز السيارة الفاخرة بالكامل للمجموعة مع السائق، تكلفة الوقود، ورسوم بوابات الطرق السريعة. ولا تشمل تذاكر دخول المزارات السياحية أو المرشدين السياحيين والوجبات.";
    }
    return res.json({ text: reply });
  }

  try {
    const prompt = `أنت المساعد الذكي لقسم الأسئلة الشائعة وسياسات الحجز في منصة "الجوار للرحلات (El Jewar tours)".
    مهمتك هي الإجابة عن سؤال المستخدم بدقة وبشكل مهذب وودود، بالاعتماد الكلي والحصري على وثيقة سياسات المنصة المرفقة أدناه.
    
    وثيقة السياسات والأسئلة الشائعة الرسمية:
    ${faqContent || 'لا تتوفر وثيقة السياسات حالياً بشكل كامل، أجب بذكاء بناءً على معلومات الجوار للرحلات'}

    شروط هامة للإجابة:
    1. أجب دائمًا باللغة العربية بأسلوب احترافي وودود (يمكن استخدام العامية المصرية المهذبة الخفيفة).
    2. لا تبتكر أو تؤلف سياسات ليست موجودة في الوثيقة المرفقة. إذا لم يكن هناك إجابة واضحة في الوثيقة، اعتذر بلطف وأرشد العميل للتواصل مع خدمة العملاء.
    3. ركز على أن تكون الإجابة واضحة ومنسقة بنقاط سهلة القراءة.

    سؤال المستخدم: "${question}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.6
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error('Error in FAQ generation:', error);
    res.status(500).json({ error: 'عذراً، حدث خطأ في معالجة سؤالك بالذكاء الاصطناعي.' });
  }
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  await checkSupabaseConnection();
  
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
} else {
  checkSupabaseConnection().catch(console.error);
}

export default app;
