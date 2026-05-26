# AI Social Media Content Engine for Shopify Stores

A premium, state-of-the-art SaaS web application that automatically synchronizes products from Shopify stores using secure OAuth, and utilizes advanced AI platforms (OpenAI, DALL-E 3, Runway, Creatify, Kling) to generate high-converting social media creatives (captions, tags, SEO metadata, promotional ad images, slideshows, and UGC reels).

---

## 🚀 Key Features

*   **⚡ Shopify Ingestion Engine:** Automated product synchronization that pulls names, descriptions, images, variants, prices, and URL structures into a PostgreSQL database. Includes a **1-Click Developer Sandbox** allowing instant syncing of beautiful sample catalogs for seamless local testing without live API keys.
*   **✍️ Multi-Tone AI Copywriter:** Generate custom captions for Instagram, TikTok, Pinterest, Facebook, and SEO metadata in **6 distinct tones** (Luxury, Minimal, Funny, Viral, Professional, Gen-Z).
*   **🎨 Brand Creative Media Studio:** Render high-definition lifestyle mockups and ad creatives tailored to your custom brand colors (HEX palettes).
*   **🎬 Reels & Short Video Storyboarder:** Scene-by-scene script compiler with visual triggers and auto-subtitles. Equipped with placeholder integrations showcasing Runway, Creatify, and Kling API executions.
*   **🛠️ Custom Prompt Template Registry:** Create, edit, and test custom prompt blueprints to specialize generated marketing materials.
*   **💎 Premium Glassmorphism UI:** Seamless single-page SaaS dashboard built on Next.js, styled with dark slate colors, neon glow hover states, and smooth interactive tab transitions.

---

## 🛠️ Technology Stack

*   **Frontend:** Next.js (App Router), Tailwind CSS, Framer Motion, Lucide Icons
*   **Backend:** Node.js, Express API, TypeScript (ts-node, nodemon)
*   **Database & Storage:** Supabase (PostgreSQL tables, storage buckets, Auth metadata)
*   **AI Pipelines:** OpenAI API (GPT-4o, Dall-E 3)

---

## 📁 Repository Structure

```text
shopify-automation/
├── backend/
│   ├── src/
│   │   ├── config/          # Client wrappers (Supabase, OpenAI)
│   │   ├── controllers/     # Shopify oauth/sync, AI generators, Brand voice controls
│   │   ├── routes/          # Express route bindings
│   │   └── server.ts        # Express Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── globals.css  # Base glassmorphism & neon glows
│   │       ├── layout.tsx   # React root metadata
│   │       └── page.tsx     # Unified SaaS Dashboard App
│   ├── next.config.js
│   ├── postcss.config.js
│   ├── tailwind.config.ts
│   └── package.json
├── database/
│   └── schema.sql           # Database tables, triggers & seeds
└── README.md                # System instructions manual
```

---

## ⚙️ Installation & Setup Manual

### 1. Database Configuration
1. Create a free project on [Supabase](https://supabase.com).
2. Open the **SQL Editor** in the Supabase Dashboard.
3. Open the contents of [database/schema.sql](file:///c:/Users/DELL%207390/Downloads/shopify%20automation/database/schema.sql).
4. Paste the SQL query into the SQL Editor and click **Run**.
   *   *This will compile all required tables (`stores`, `products`, `brand_settings`, `prompt_templates`, `generated_content`, `media_assets`), build automatic triggers for modifications, and seed standard viral marketing prompts.*

---

### 2. Express Backend Setup
1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the sample environment template and fill in your keys:
   ```bash
   copy .env.example .env
   ```
   Edit `.env` and configure:
   *   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (from Project Settings -> API in Supabase).
   *   `OPENAI_API_KEY` (to unlock GPT-4o copywriting and image creative generations).
   *   *Note: If no OpenAI key is set, the system will automatically failover to a high-fidelity mock AI content generator which serves beautiful pre-made assets for seamless local review.*
4. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will boot and run on `http://localhost:5000`.*

---

### 3. Next.js Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js local development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit: **`http://localhost:3000`**.

---

## 🎯 Verification & Testing Guide

1. **Launch Verification:** Boot both `localhost:5000` (Express) and `localhost:3000` (Next.js).
2. **Sandbox Connect:** On the onboarding screen, click **1-Click Developer Sandbox**.
   *   *Watch as custom green success notifications appear, importing standard modern products (Ceramic Vase, Office Chair, Power Bank) and default brand configurations into the dashboard instantly!*
3. **AI Copywriting:** Select a product card, select **Luxury** or **Gen-Z** tone, and click **Synthesize Marketing Copy**. Explore the generated tabs for Instagram captions, TikTok descriptors, visual hooks, and hashtag tags.
4. **Media Rendering:** Navigate to the **Creative Media** tab, write custom compositions (e.g. *sitting in a beautiful sunny room*), and click **Render AI Image**. You can also plan short-form reels by selecting **Runway Gen-3** and clicking **Render AI Short Video** to inspect playable frame-by-frame storyboards.
5. **Brand Identity:** Go to the **Brand Voice** tab. Tweak the Hex colors or CTA style, and click **Synchronize Brand Settings**. 
