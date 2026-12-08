# TSPL Corporate Website — Firebase Setup & Deployment Guide

## 1. Firebase Configuration
The application connects to Firebase using `/firebase-applet-config.json` with an explicit `firestoreDatabaseId` (`ai-studio-f30abe09-510d-4346-86bf-6e384f8d5820`) initialized in `src/lib/firebase.ts`.

### Authentication Providers
- **Google Sign-In**: Enabled by default via `signInWithPopup`.
- **Email/Password Sign-In & Password Recovery**: Supported in `LoginPage.tsx`. To use Email/Password registration and password reset in production, verify that **Email/Password** is enabled in **Firebase Console → Authentication → Sign-in method**.

## 2. Role-Based Access Control (RBAC)
Three roles are enforced in both `firestore.rules` and the application UI:
1. **`admin`**: Full access to all 16 admin modules, including Enquiries, Job Applications, User & Role Management, and Website Settings.
2. **`editor`**: Access to Modules 1–12 (Hero Slider, Corporate Pages, Categories, Products, Milestones, Team, Clients, Network, News, Awards, Downloads, Careers). Cannot view private enquiries, job applications, or modify user roles.
3. **`user`**: Standard registered account assigned automatically on sign-up. Can update own profile, view own enquiries/applications, and download login-protected documents.

### First Administrator Bootstrapping
- The initial administrator email (`vidya.sharma2135924@gmail.com`) is configured in `firestore.rules` (`isBootstrapAdmin()`) and `src/lib/firebase.ts`.
- Additional administrators or editors can be promoted from **Admin Panel → Users & Roles**.
- Users can never self-assign `admin` or `editor` roles.

## 3. Initializing Starter Content in Firestore
1. Sign in with the Admin account (`vidya.sharma2135924@gmail.com`).
2. Open **Admin Panel → Dashboard**.
3. Click **Seed Demo CMS Content** to write all starter categories, products, hero slides, corporate pages, milestones, team members, clients, network hubs, news, awards, downloads, job openings, and global settings into Firestore.

## 4. Security Rules Verification
- Rules are defined in `/firestore.rules` and audited with `@firebase/eslint-plugin-security-rules` (`npx eslint firestore.rules`).
- Before sharing broadly in production, review `/firestore.rules`, `/security_spec.md`, and `/firestore.rules.test.ts` to verify all access constraints match your organization's compliance policies.

## 5. Build & Deployment
```bash
npm install
npm run lint
npm run build
```
Deploy the built `dist/` bundle to Firebase Hosting, Cloud Run, or any static/Node web host, and deploy Firestore rules via `firebase deploy --only firestore:rules`.
