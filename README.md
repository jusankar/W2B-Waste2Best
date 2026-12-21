# W2B (Waste2Best) — Best on Waste

**Don't Waste It. Part It. Reuse It.**

W2B (Waste2Best) is an AI-powered, peer-to-peer circular spare-parts marketplace designed for India. It connects owners of broken, retired, or unused appliances, vehicles, and electronic devices (**I HAVE**) with people searching for affordable, working replacement components (**I WANT**).

---

## 1. Project Overview

When a household appliance, two-wheeler, car, laptop, or television stops working because a single component fails, most owners discard the entire product. In reality, high-value internal assemblies—such as RO booster motors, washing machine drain pumps, power adapters, motherboards, cooling fans, alternators, and LED power supply boards—often remain completely functional.

W2B unlocks the value of those working spare parts while keeping e-waste out of landfills.

## 2. Business Concept

- **Free for Sellers:** Registering as a seller and listing items or individual spare parts costs **₹0** (no registration or listing charges).
- **1% Contact-Unlock Fee for Buyers:** Buyers can scan items, inspect live inventory counts, and compare multiple sellers for free. When a buyer chooses a seller to contact, they pay a small **1% contact-unlock fee** based on the seller's quoted part price (for example, `₹6.50` on a `₹650` RO booster motor) to reveal the seller's full `+91` mobile number and street address.
- **Direct Peer-to-Peer Settlement:** Buyers and sellers coordinate inspection, pickup, and final payment directly after contact unlock.

## 3. Main Features

- **Dual Dynamic Experience & Themes:**
  - **I HAVE (Seller)** uses an Emerald Green & Teal theme emphasizing sustainability and value recovery.
  - **I WANT (Buyer)** uses a Royal Blue & Amber/Orange theme emphasizing discovery, repair, and affordability.
- **AI Item & Component Scanner:** Upload a product image or pick a ready-to-test sample preset. Powered by server-side Google Gemini (`@google/genai` Interactions API) with a transparent **Demo Mode** fallback that works immediately without an API key.
- **Interactive Parts & Pricing Editor:** Sellers can customize AI-detected parts, add or remove components, set working condition (`Yes / No / Unknown`), toggle `Available to Sell`, review indicative INR (`₹`) estimates, and enter custom quote prices.
- **Live Inventory & Compatibility Matching:** Buyer availability counts update dynamically from the shared data store whenever sellers add, edit, toggle, or remove listings.
- **Contact Privacy & 1% Unlock Flow:** Full phone numbers (`+91`) and full addresses remain masked before payment confirmation and stay permanently unlocked in **My Activity** afterward.
- **Preloaded Indian Demo Inventory:** Includes 10 realistic seller listings across Chennai, Bengaluru, Coimbatore, and Hyderabad covering RO Water Purifiers, Washing Machines, Microwaves, Scooters, Cars, Laptops, LED Smart TVs, and Desktop Computers.

## 4. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend API:** Node.js + Express (`server.ts`) hosting `/api/ai/*` routes and Vite dev middleware
- **AI SDK:** `@google/genai` (`ai.interactions.create`, configurable via `GEMINI_MODEL`, defaulting to `gemini-helium`)
- **Persistence (Prototype):** Browser `LocalStorage` via a unified reactive store (`src/hooks/useMarketplace.tsx` & `src/utils/storage.ts`)
- **Currency & Localization:** Indian Rupees (`₹`), `+91` mobile validation & masking, 6-digit Indian PIN codes

## 5. Application Architecture

```text
├── server.ts                          # Express server + secure /api/ai/* Gemini endpoints
├── src/
│   ├── components/
│   │   ├── buyer/                     # Buyer registration & clickable PartsAvailabilityTable
│   │   ├── common/                    # BrandLogo SVG, ItemMedia fallback, EmptyState
│   │   ├── layout/                    # 3-zone Navbar & Footer
│   │   ├── marketplace/               # SellerComparisonCard with contact masking
│   │   ├── payment/                   # UnlockPaymentModal (1% Demo Payment)
│   │   ├── scanner/                   # ItemScanner (Image upload + Demo Presets)
│   │   └── seller/                    # SellerRegistrationForm & PartsEditorTable
│   ├── data/
│   │   ├── categories.ts              # Taxonomy & Sample Presets
│   │   └── demoListings.ts            # 10 preloaded Indian seller listings
│   ├── hooks/
│   │   └── useMarketplace.tsx         # Shared reactive state synced with LocalStorage
│   ├── pages/                         # Home, Seller, Buyer, Results, Activity, Profile
│   ├── services/
│   │   ├── geminiService.ts           # Frontend client for /api/ai/* routes
│   │   ├── itemDetectionService.ts    # AI detection + Demo Mode presets
│   │   ├── pricingService.ts          # Indicative INR estimator + disclaimer
│   │   ├── inventoryService.ts        # Matching, compatibility & multi-filter search
│   │   └── paymentService.ts          # 1% unlock fee & demo checkout module
│   ├── types/                         # TypeScript interfaces for marketplace models
│   └── utils/                         # INR, +91 masking, PIN validation, LocalStorage
├── README.md
└── HOW_IT_WORKS.md
```

## 6. Installation Instructions

1. Ensure **Node.js 20+** and **npm** are installed.
2. Install dependencies:
   ```bash
   npm install
   ```

## 7. Environment Variable Configuration

Copy `.env.example` or configure the following variables in your environment / Secrets panel:

- `GEMINI_API_KEY`: Server-side Google Gemini API key (optional for Demo Mode; required for live AI image scanning). Never expose this variable with a `VITE_` prefix.
- `GEMINI_MODEL` *(optional)*: Override the Gemini model ID used by `server.ts` (defaults to `gemini-helium`).
- `PORT` *(optional)*: Server port (defaults to `3000`).

## 8. How to Run Locally

- **Development Mode (Express + Vite):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:3000`.
- **Type Check:**
  ```bash
  npm run lint
  ```
- **Production Build & Start:**
  ```bash
  npm run build
  NODE_ENV=production npm start
  ```

## 9. Gemini API Integration Instructions

All Gemini calls are isolated in `server.ts` (backend) and `src/services/geminiService.ts` (client wrapper):
1. `POST /api/ai/analyze-item` receives an uploaded base64 image and/or text notes, applies strict non-hallucination instructions (never fabricating exact model numbers or years when unreadable), and returns structured JSON for category, item name, brand, model, year, and reusable parts with indicative INR estimates.
2. `POST /api/ai/estimate-prices` recalculates second-hand INR estimates based on brand, age, and part working condition.
3. If `GEMINI_API_KEY` is not configured, `/api/ai/status` reports `aiConfigured: false` and the UI offers transparent **Demo Mode** scanning and Sample Presets so every workflow remains testable immediately.

## 10. Demo Data Information

On first launch, `src/utils/storage.ts` seeds `LocalStorage` with **10 realistic Indian seller listings** across Home Appliances, Vehicles & Automotive, and Electronics (including three different RO Water Purifier sellers so buyers searching for a **Booster Motor** immediately see multiple price points across Chennai and Bengaluru). You can reset demo data anytime from **Profile → Reset Demo Listings & Unlocks**.

## 11. Future Development Roadmap

1. Mobile OTP authentication (`+91` SMS verification)
2. Cloud database migration (Firebase Firestore or PostgreSQL / Cloud SQL)
3. Cloud object storage for product photos
4. Deep AI-powered part number & schematic compatibility verification
5. Live Razorpay / UPI payment integration replacing `processDemoContactUnlock`
6. Seller ratings, buyer-seller chat, and hyperlocal pickup/courier scheduling
7. Technician & service-center bulk accounts + saved-part availability alerts
