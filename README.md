# HOUSEE – Premium House Rental Mobile Application

> **"Find a place to call home."**  
> A complete, interactive, role-based house rental mobile app built with **React Native, Expo SDK 58, TypeScript, and Expo Router**.

---

## Which Programming Language & Stack Did We Use (and Why)?

Because you mentioned you are new to programming and want something **easy to maintain, productive, economical, and modern**:

| Choice | Technology | Why It Is Best for HOUSEE |
| --- | --- | --- |
| **Language** | **TypeScript** (modern JavaScript) | One of the easiest languages to learn and read, with built-in error checking that prevents bugs before you run the app. |
| **Framework** | **React Native + Expo SDK 58** | Build **one** app that runs on **Android, iOS, and Web** at the same time — saving 2× the development cost and effort. |
| **Navigation** | **Expo Router** | Simple file-based routing (every screen is a clean file inside `src/app/`). |
| **Storage (Local)** | **AsyncStorage** | Saves accounts, role, wishlist, new listings, enquiries, visits, and messages right on the device between restarts. |
| **Fonts & Icons** | **Manrope, Inter & Ionicons** | Clean, luxury real-estate typography and crisp mobile icons. |

---

## Step-by-Step Beginner Installation Guide

### 1. Install Free Tools on Your Computer
1. **Node.js (LTS version)** – Download from https://nodejs.org and click Next → Finish.
2. **VS Code (Code Editor)** – Download from https://code.visualstudio.com (optional, recommended).
3. **Expo Go App (on your phone)** – Install **Expo Go** from the Google Play Store (Android) or Apple App Store (iOS).

### 2. Run HOUSEE Locally
Open a terminal inside the `housee` folder and run:

```bash
npm install
npx expo start
```

- **Test on your real phone**: Scan the QR code shown in the terminal with **Expo Go** (Android) or the Camera app (iOS).
- **Test in your web browser**: Press `w` in the terminal (or run `npx expo start --web`).
- **Test on Android Emulator**: Press `a` (requires Android Studio installed).

---

## Demo Login Credentials (Local Prototype)

| Role | Email | Password | Demo Phone OTP |
| --- | --- | --- | --- |
| **Tenant** (`Karthik Subramanian`) | `tenant@housee.in` | `password123` | Any 10-digit Indian number + OTP **`123456`** |
| **Property Owner** (`Arvind Narayanan`) | `owner@housee.in` | `password123` | Any 10-digit Indian number + OTP **`123456`** |

You can also tap **"Sign In as Demo Tenant / Owner"** directly on the Welcome screen, or use the **"Switch to Demo Owner/Tenant View"** shortcut inside Profile to test cross-role workflows (Enquiries, Visits, Messages, and newly published Listings) instantly!

---

## Project Folder Structure

```text
housee/
├── app.json                     # Expo app config, icon, splash screen, permissions
├── eas.json                     # Production Android APK/AAB & iOS build profiles
├── assets/images/               # Brand icon, onboarding photography, 12+ unique property images
└── src/
    ├── app/                     # Every route / screen (Expo Router)
    │   ├── _layout.tsx          # Fonts, AppProvider, Toast, mobile web preview frame
    │   ├── index.tsx            # Screen 01: Animated Splash Screen
    │   ├── onboarding.tsx       # Screens 02–04: 3-slide Onboarding Carousel
    │   ├── role-select.tsx      # Screen 05: Tenant vs Owner Role Selection
    │   ├── auth/                # Screens 06–13: Welcome, Phone, OTP, Email Login, Register, Reset, Success
    │   ├── (tenant)/            # Separate TENANT 5-Tab App (Home, Explore, Saved, Enquiries, Profile)
    │   ├── (owner)/             # Separate OWNER 5-Tab App (Dashboard, My Homes, Add, Enquiries, Profile)
    │   ├── property/            # Details, Gallery, Contact, Send Enquiry, Schedule Visit, Edit
    │   ├── enquiry/[id].tsx     # Tenant & Owner Enquiry Details & Responses
    │   ├── visit/[id].tsx       # Visit Confirm, Reject, Reschedule, Complete & Cancel
    │   ├── messages/            # Conversation List & Persistent Chat Thread
    │   ├── notifications/       # Notification Centre & Details
    │   ├── settings/            # Preferences, Language, Edit Profile, Reset Demo Data
    │   ├── info/                # Help/FAQ, Privacy Policy, Terms & Conditions, About
    │   └── modals/              # City Location Picker Modal
    ├── components/
    │   ├── PropertyWizard.tsx   # Reusable 6-step Add / Edit Property Wizard + Preview + Success
    │   └── ui/                  # BrandLogo, Buttons, Inputs, Cards, Display, Layout, Overlays, BudgetSlider
    ├── context/
    │   └── AppContext.tsx       # Unified persistent store + Auth + Cross-role workflows
    ├── data/
    │   ├── images.ts            # Static local image registry (zero broken URLs)
    │   └── seed.ts              # 14 realistic Indian rental properties across 5 cities
    ├── theme/tokens.ts          # Deep Teal / Sage Green / Warm Champagne Design System
    ├── types/models.ts          # Strict TypeScript interfaces & constants
    └── utils/
        ├── filters.ts           # Multi-criteria search, filter & sort engine
        └── format.ts            # INR formatting, date helpers & validators
```

---

## Building for Production (Android & iOS)

When you are ready to share an installable `.apk` or publish to **Google Play Store / Apple App Store**:

1. Create a free Expo account at https://expo.dev
2. Install EAS CLI and log in:
   ```bash
   npx eas-cli@latest login
   ```
3. Build an **installable Android APK** for testing on any phone:
   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```
4. Build production store bundles:
   ```bash
   npx eas-cli@latest build --platform android --profile production
   npx eas-cli@latest build --platform ios --profile production
   ```

---

## External Integrations Needed for Real Production Launch

This prototype clearly simulates external services locally so every workflow works out of the box without API keys. To launch commercially, connect:

1. **Backend Database & Auth**: Firebase (Firestore + Firebase Auth) or Supabase (PostgreSQL + Auth + Storage).
2. **Real SMS OTP**: MSG91, Twilio Verify, or Firebase Phone Auth (required for real Indian `+91` OTP delivery).
3. **Cloud Image Storage**: Cloudinary, AWS S3, or Firebase Storage for uploaded property photos.
4. **Live Maps & Geolocation**: Google Maps SDK / Places API (`react-native-maps`).
5. **Real-Time Chat & Push Notifications**: Expo Push Notifications + Firestore/Supabase Realtime.
6. **Payments & Identity Verification**: Razorpay (for rent/deposit/listing fees) and DigiLocker/Aadhaar KYC partner for real landlord verification.

---

## Commands Summary

- `npx expo start` – Start local dev server (QR code for Expo Go)
- `npx expo start --web` – Preview in browser
- `npx tsc --noEmit` – Run TypeScript type checks
- `npx expo export --platform web --output-dir dist` – Verify production web bundle
