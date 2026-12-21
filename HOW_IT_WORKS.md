# How W2B (Waste2Best) Works

This guide explains the end-to-end architecture and user workflows inside **W2B (Waste2Best) — Best on Waste**.

---

## 1. W2B Business Concept

Most broken consumer products still contain 60–85% functional parts. For example, an RO water purifier with an expired filter membrane typically still has a working 24V DC booster motor, SMPS power adapter, solenoid valve, and control PCB.

W2B creates a two-sided local circular marketplace:
- **Sellers (`I HAVE`)** recover cash from otherwise discarded items with **₹0 registration and ₹0 listing fees**.
- **Buyers (`I WANT`)** repair their own devices at a fraction of new replacement costs while keeping e-waste out of landfills.

---

## 2. I HAVE — Seller Workflow

1. **Free Seller Registration (`SellerRegistrationForm`):**
   - Collects Full Name, `+91` Mobile Number, Street Address, City, State, and 6-digit Indian PIN Code.
   - Displays `"Free Registration – No Listing Charges."` and persists to `LocalStorage`.
2. **Scan or Select Item (`ItemScanner`):**
   - Sellers can either **Upload an Item Image** (with instant preview) or **Select a Sample Item** (e.g., RO Water Purifier, Front-Load Washing Machine, Scooter, Laptop, LED Smart TV).
   - Clicking **"Identify My Item & Parts"** analyzes the item via server-side Gemini AI (or transparent Demo Mode).
3. **Review & Edit Item Card (`AddItemPage`):**
   - Displays Category, Item Name, Brand, Model, Manufacturing Year, and Additional Description.
   - If the AI cannot read an exact model number or year from an image, those fields remain editable rather than fabricated.
4. **Configure Spare Parts & Quotes (`PartsEditorTable`):**
   - Lists each detected component with:
     - **Part Name** (editable, plus manual Add/Remove)
     - **Working Condition** (`Yes` / `No` / `Unknown`)
     - **Available to Sell** checkbox
     - **Estimated Price (`₹`)**
     - **My Quote Price (`₹`)** (prefilled from the estimate and freely editable)
5. **Publish Listing:**
   - Clicking **"Post My Spare Parts"** validates registration, item details, and ensures at least one part is marked `Working = Yes` and `Available to Sell = Yes`.
   - Saves to the shared `LocalStorage` store and opens a confirmation summary linking to **My Listings** (`SellerDashboardPage`), where sellers can toggle availability, edit parts, or delete listings at any time.

---

## 3. I WANT — Buyer Workflow

1. **Buyer Registration (Optional Fast Start):**
   - Buyers can register their `+91` contact and Indian address upfront or browse immediately and register later.
2. **Scan, Select, or Search (`SearchPartsPage`):**
   - Buyers can upload a photo of their faulty device, choose a sample preset, or switch to **Manual Search & Filters**.
3. **Verify Product Context:**
   - Displays an editable header card (Category, Item Name, Brand, Model, Year). Image recognition intentionally does **not** guess which part is broken—the buyer chooses the exact part they need.
4. **Parts Availability Table (`PartsAvailabilityTable`):**
   - Each detected component displays a dynamically calculated count from live seller inventory (e.g., `3 Available`).
   - Clicking any count opens the **Seller Results & Comparison** view (`SellerResultsPage`).
   - Parts with `0 Available` display `"No matching spare parts are currently available."` and offer a `"Check again later"` reminder state.

---

## 4. AI Image Scanning Process

1. When an image is uploaded, `fileToBase64AndDataUrl()` converts it client-side for preview and API payload encoding.
2. `src/services/geminiService.ts` sends the image and optional user notes to `POST /api/ai/analyze-item` on the Express server (`server.ts`).
3. The server validates MIME type (`JPEG`, `PNG`, `WebP`, `GIF`) and size, initializes `GoogleGenAI` using `process.env.GEMINI_API_KEY` (never exposed to the browser), and requests structured JSON output via `ai.interactions.create`.
4. If `GEMINI_API_KEY` is not configured on the server, the UI clearly offers **Demo Mode** sample identification so the full workflow remains immediately usable.

---

## 5. Component Identification Logic

`server.ts` and `src/services/itemDetectionService.ts` map products to standardized component names (such as `Booster Motor`, `Power Adapter`, `Main PCB / Motherboard`, `Drain Pump`, `Alternator`, `Cooling Fan`) so that seller listings and buyer searches align reliably without duplicate naming fragmentation.

---

## 6. AI Price Estimation

`src/services/pricingService.ts` estimates indicative second-hand values in Indian Rupees (`₹`) based on:
- Component category & typical Indian repair-market replacement cost
- Brand positioning
- Product age (`2026 - manufacturingYear`)
- Stated working condition (`Yes`, `Unknown`, `No`)

Every pricing table displays the mandatory disclaimer:
> *"AI-generated prices are indicative estimates. Actual resale value may vary depending on condition, demand, and compatibility."*

---

## 7. Inventory Matching & Compatibility

`src/services/inventoryService.ts` enforces strict buyer visibility rules:
- **Inventory Eligibility:** Only parts where `workingCondition === 'Yes' && availableToSell === true && quotePrice > 0` are counted or shown to buyers.
- **Synonym Matching:** Groups closely related terms (e.g., `Booster Motor` ↔ `Booster Pump`, `Main PCB / Motherboard` ↔ `Mainboard`) while avoiding false matches across unrelated part types.
- **Compatibility Labeling (`evaluateCompatibility`):**
  - **Exact brand & model match** when brand and model align.
  - **Same brand — verify connector & model fit** when brand matches across models.
  - **`Compatibility needs verification.`** whenever compatibility is uncertain across brands or generic parts.

---

## 8. Seller Discovery & Comparison

On `SellerResultsPage` (or Catalog Search), `SellerComparisonCard` displays:
- Seller Name
- Original Product Name, Brand, Model, and Manufacturing Year
- Part Name, Specification Note, and Working Condition
- Seller Quote Price in `₹`
- Compatibility indicator
- Partial neighborhood/city (e.g., `Anna Nagar, Chennai`)
- Masked `+91` phone number (e.g., `+91 98XXX-XXX12`)

Buyers can compare multiple sellers side by side and filter by city, brand, category, max price, or minimum year.

---

## 9. Contact Unlocking & Privacy Rules

Before payment confirmation:
- Complete `+91` mobile numbers are masked via `maskIndianPhone()`.
- Full street addresses and PIN codes are withheld; only neighborhood and city are rendered.

After payment confirmation:
- A permanent `ContactUnlock` record is saved for `(buyerId, listingId, partId)`.
- The buyer immediately sees the seller's complete phone number and full pickup address across `SellerResultsPage`, `SearchPartsPage`, and **My Activity** (`ActivityPage`), and will never be prompted to pay twice for the same unlocked listing.

---

## 10. 1% Fee Calculation

`calculateUnlockFee(quotePrice)` in `src/utils/formatters.ts` computes:

```text
Unlock Fee = round((Seller Quote Price × 0.01), 2 decimal places)
```

Examples:
- `₹500` part → **`₹5`** unlock fee
- `₹650` part → **`₹6.50`** unlock fee
- `₹1,000` part → **`₹10`** unlock fee
- `₹2,500` part → **`₹25`** unlock fee

---

## 11. Simulated Payment Workflow

`UnlockPaymentModal` + `src/services/paymentService.ts`:
1. Clearly displays **DEMO PAYMENT · Simulated Checkout**.
2. Shows the Seller's Quoted Part Price and the 1% Contact-Unlock Fee.
3. Allows selecting **Demo UPI** or **Demo Card**.
4. Upon clicking **Confirm Demo Pay**, records a `Payment` (`isDemoPayment: true`) and `ContactUnlock` entry in `LocalStorage` and immediately reveals the seller's full phone number and pickup address.

---

## 12. Data Storage

All application entities (`Seller`, `Buyer`, `Listing`, `ContactUnlock`, `Payment`) are persisted in browser `LocalStorage` via `src/utils/storage.ts` and synchronized across all React views through `MarketplaceProvider` (`src/hooks/useMarketplace.tsx`). Any seller edit, availability toggle, or deletion immediately updates buyer availability counts across the app and persists across page refreshes.

---

## 13. Future Real Payment Integration

`processDemoContactUnlock` in `src/services/paymentService.ts` is cleanly decoupled from UI components. To upgrade to live Indian payments (such as **Razorpay** or **Cashfree**):
1. Add server-side order creation (`POST /api/payments/create-order`) and signature verification (`POST /api/payments/verify`).
2. Replace `processDemoContactUnlock` with a call that opens the Razorpay Checkout SDK for the 1% `unlockFee` in paise (`Math.round(unlockFee * 100)`).
3. Record the verified `ContactUnlock` row on the backend database (Firebase Firestore or PostgreSQL) before returning unmasked seller contact fields to the authenticated buyer.
