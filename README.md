# 🇪🇬 NilePath Egypt - Luxury Domestic Travel & Tours
### منصة نايل باث للرحلات والسياحة الداخلية الفاخرة بمصر

NilePath is a modern, high-end, bilingual (Arabic & English) domestic travel platform designed for exploring Egypt's wonders. It features smart group trips, customized private charters, an interactive coordinate map, and an advanced AI Travel Guide powered by Gemini.

نايل باث هي منصة سياحية فاخرة ثنائية اللغة (العربية والإنجليزية) مصممة لاستكشاف معالم مصر الساحرة. تقدم رحلات جماعية منظمة، تخطيط رحلات خاصة بالكامل مع احتساب التكاليف والمسافات، خريطة تفاعلية للمعالم والمزارات، ومساعد سياحي ذكي مدعوم بنماذج Gemini للإجابة الفورية وتنسيق الرحلات.

---

## 🚀 Quick Start / التشغيل السريع

### 1. Prerequisites / المتطلبات الأساسية
Make sure you have Node.js (v18+) installed.

### 2. Installation / التثبيت
```bash
# Clone the repository
git clone <your-github-repo-url>
cd nilepath-egypt

# Install dependencies
npm install
```

### 3. Environment Setup / إعداد البيئة
Create a `.env` file in the root directory (refer to `.env.example`):
قم بإنشاء ملف `.env` في المجلد الرئيسي للمشروع:

```env
# Supabase Database Configuration
SUPABASE_URL="https://ziyttrofslznwwjhcgje.supabase.co"
SUPABASE_ANON_KEY="your_anon_key"
SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"

# Gemini API Key for AI Travel Guide
GEMINI_API_KEY="your_gemini_api_key"
```

### 4. Running Locally / التشغيل المحلي
```bash
# Start both Vite Frontend and Express Backend
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Database Setup (Supabase) / إعداد قاعدة البيانات

To link your database with Supabase:
لربط قاعدة البيانات بالكامل مع سوبابيس:

1. Go to your **Supabase Dashboard** (https://supabase.com).
2. Open the **SQL Editor** from the left-hand sidebar.
3. Click on **New Query**.
4. Copy the entire contents of the **`schema.sql`** file located in this repository.
5. Paste the SQL query into the editor and click **Run**.
6. This will instantly build all necessary tables (`users`, `trips`, `bookings`, `reviews`, `notifications`, `faqs`) and establish relationships automatically.

---

## 📦 Deploying to GitHub / الرفع على جيت هاب

To push this repository to your GitHub account:
لرفع المشروع بالكامل على حسابك في GitHub:

```bash
# Initialize git repository (if not initialized)
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit: NilePath Luxury Travel Platform ready for deployment"

# Create a main branch
git branch -M main

# Link to your remote GitHub repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git

# Push to GitHub
git push -u origin main
```

---

## ⚡ Deploying to Vercel / الرفع والتشغيل على فيرسيل

This project is pre-configured to run flawlessly on Vercel as a full-stack application (Vite Frontend + Express Node.js Serverless Backend) via `vercel.json` and the `/api/index.ts` handler.

هذا المشروع مهيأ بالكامل للرفع على Vercel كمنصة متكاملة (واجهة أمامية بـ Vite وخلفية برمجية Express كدوال سحابية Serverless) عبر ملفات الإعداد المدمجة.

### Step-by-Step Vercel Deployment / خطوات الرفع بالتفصيل:

1. Log in to your **Vercel Dashboard** (https://vercel.com).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository (`nilepath-egypt`).
4. **Framework Preset**: Vercel will auto-detect **Vite**. Keep it as is.
5. **Environment Variables**: Expand the environment variables section and add the following keys:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
6. Click **Deploy**. Vercel will compile the static assets, provision the Serverless backend, and give you a live production URL!

---

## ✨ Features / مميزات المنصة

- **Organized Group Trips / الرحلات الجماعية**: Beautiful filters by duration, price, category, and date. Integrated payment via Vodafone Cash with instant receipt uploads.
- **Private Luxury Charters / رحلات خاصة**: Custom point-to-point travel planner with vehicle class selection, automatic distance estimation, and price calculations.
- **Interactive Coordinates Map / الخريطة التفاعلية**: High-contrast, custom-designed leaflet map representing Egypt's top landmarks with distance details.
- **Gemini AI Guide / المرشد السياحي الذكي**: Generative AI chat assistant answering travel queries, tickets, and booking guidelines.
- **Secure Database Sync / مزامنة لحظية**: Fully integrated with Supabase with fallback mechanism to local JSON for zero-downtime offline testing.
