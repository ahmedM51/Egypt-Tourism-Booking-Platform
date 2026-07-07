-- NilePath (مسار النيل للرحلات) Full Database Schema
-- SQL for PostgreSQL / Cloud SQL Setup

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Trips Table (Egyptian Destinations & Group Tours)
CREATE TABLE IF NOT EXISTS trips (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    title_en VARCHAR(200), -- English localization support
    type VARCHAR(30) DEFAULT 'public', -- public / private charter
    description TEXT,
    description_en TEXT, -- English localization support
    start_location VARCHAR(100) NOT NULL,
    start_location_en VARCHAR(100), -- English localization support
    destination VARCHAR(100) NOT NULL,
    destination_en VARCHAR(100), -- English localization support
    duration VARCHAR(100) NOT NULL,
    duration_en VARCHAR(100), -- English localization support
    price_per_seat NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_seats INTEGER NOT NULL DEFAULT 20,
    available_seats INTEGER NOT NULL DEFAULT 20,
    images TEXT[] NOT NULL DEFAULT '{}', -- Array of image URLs
    itinerary TEXT[] DEFAULT '{}', -- Array of daily program steps in Arabic
    itinerary_en TEXT[] DEFAULT '{}', -- Array of daily program steps in English
    available_dates VARCHAR(30)[] DEFAULT '{}', -- Array of date strings e.g. '2026-07-15'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    trip_id VARCHAR(50) REFERENCES trips(id) ON DELETE SET NULL,
    trip_title VARCHAR(200) NOT NULL,
    trip_type VARCHAR(30) DEFAULT 'public',
    booking_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    travel_date VARCHAR(30) NOT NULL,
    seats_booked INTEGER NOT NULL DEFAULT 1,
    total_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
    payment_method VARCHAR(50) DEFAULT 'vodafone_cash',
    payment_receipt_url TEXT,
    payment_receipt_uploaded_at TIMESTAMP WITH TIME ZONE,
    vehicle_type VARCHAR(50), -- private charter specific fields
    start_location VARCHAR(100),
    destination VARCHAR(100),
    route_distance_km NUMERIC(6, 2)
);

-- 6. Reviews Table (Traveler Feedbacks)
CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    user_name VARCHAR(100) NOT NULL,
    trip_id VARCHAR(50) REFERENCES trips(id) ON DELETE CASCADE,
    trip_title VARCHAR(200) NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    comment_en TEXT, -- English localization support
    sentiment VARCHAR(20) DEFAULT 'neutral', -- positive / neutral / negative
    tags TEXT[] DEFAULT '{}', -- visual tags
    created_date DATE DEFAULT CURRENT_DATE
);

-- 7. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    title_en VARCHAR(150),
    message TEXT NOT NULL,
    message_en TEXT,
    booking_id VARCHAR(50) REFERENCES bookings(id) ON DELETE SET NULL,
    trip_title VARCHAR(200),
    new_status VARCHAR(30),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Super Admin and Mock Users
INSERT INTO users (id, name, email, password, role, phone) VALUES 
('u-admin', 'أحمد مدير المنصة', 'admin@egypt.com', 'admin123', 'admin', '+201012345678'),
('u-customer1', 'سارة محمد', 'customer@egypt.com', 'customer123', 'customer', '+201198765432')
ON CONFLICT (email) DO NOTHING;

-- Seed Initial Egyptian Group Trips
INSERT INTO trips (id, title, title_en, type, description, description_en, start_location, start_location_en, destination, destination_en, duration, duration_en, price_per_seat, total_seats, available_seats, images, itinerary, itinerary_en, available_dates) VALUES 
('trip-luxor-aswan', 
 'عجائب الفراعنة: رحلة الأقصر وأسوان الساحرة 4 أيام', 
 'Pharaonic Wonders: Luxor & Aswan 4-Day Journey', 
 'public', 
 'انضم إلينا في جولة ملحمية لزيارة ثلث آثار العالم في الأقصر وأسوان. تشمل الإبحار في فلوكة نيلية، وزيارة معبد الكرنك، ووادي الملوك والملكات، ومعبد فيلة الرائع في أسوان.', 
 'Join us on an epic journey to explore one-third of the ancient world monuments in Luxor & Aswan. Includes Nile felucca sailing, Karnak Temple, Valley of the Kings, and Philae Temple.', 
 'القاهرة', 'Cairo', 'الأقصر وأسوان', 'Luxor & Aswan', '4 أيام / 3 ليالي', '4 Days / 3 Nights', 4200.00, 30, 28, 
 ARRAY['https://images.unsplash.com/photo-1503177119275-0aa32b31d468?auto=format&fit=crop&q=80&w=600', 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&q=80&w=600'], 
 ARRAY['اليوم 1: الوصول للأقصر وزيارة معابد البر الشرقي والكرنك الأثري', 'اليوم 2: جولة البر الغربي ووادي الملوك والدير البحري لحتشبسوت', 'اليوم 3: الإبحار بالقطار لأسوان وزيارة السد العالي ومعبد فيلة الجميل', 'اليوم 4: جولة جزيرة النباتات والقرية النوبية الساحرة ثم العودة للقاهرة'], 
 ARRAY['Day 1: Arrival in Luxor & visit East Bank and Karnak Temple', 'Day 2: West Bank tour, Valley of the Kings, and Hatshepsut Temple', 'Day 3: Cruise/Train to Aswan, High Dam & Philae Temple visit', 'Day 4: Botanical Island & Nubian Village tour, then back to Cairo'], 
 ARRAY['2026-07-10', '2026-08-05']),

('trip-siwa-oasis', 
 'سحر سيوة: رحلة واحة سيوة الغامضة وبحيرات الملح', 
 'Siwa Oasis Mystic Desert Safari & Salt Lakes', 
 'public', 
 'استكشف واحة سيوة الأسطورية وجمال بحيرات الملح العلاجية المدهشة. يشمل رحلة سفاري بسيارات الدفع الرباعي في بحر الرمال الأعظم، التخييم تحت النجوم، قلعة شالي، وعين كليوباترا.', 
 'Explore the legendary Siwa Oasis and float on the healing salt lakes. Includes 4x4 desert safari in the Great Sand Sea, camping under stars, Shali Fortress, and Cleopatra Eye.', 
 'القاهرة', 'Cairo', 'واحة سيوة', 'Siwa Oasis', '3 أيام / ليلتان', '3 Days / 2 Nights', 2900.00, 25, 24, 
 ARRAY['https://images.unsplash.com/photo-1547127796-06bb04e4b315?auto=format&fit=crop&q=80&w=600', 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=600'], 
 ARRAY['اليوم 1: الوصول لسيوة وزيارة جبل الموتى ومعبد التنبؤات والسباحة ببحيرات الملح', 'اليوم 2: سفاري بحر الرمال الأعظم، التزلج على الرمال، والتخييم البدوي الساحر', 'اليوم 3: قلعة شالي القديمة وعين كليوباترا الدافئة ثم تسوق المنتجات السيوية'], 
 ARRAY['Day 1: Arrival in Siwa, visit Mountain of the Dead, Oracle Temple, and Salt Lakes', 'Day 2: Great Sand Sea safari, sandboarding, and authentic Bedouin camping', 'Day 3: Ancient Shali Fortress, Cleopatra spring, and traditional Souq shopping'], 
 ARRAY['2026-07-15', '2026-08-15'])
ON CONFLICT (id) DO NOTHING;
