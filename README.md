# Lalit Link Bio

A mobile-first Linktree-style creator hub for Lalit Shinde, built with React, Vite, Tailwind CSS, Lucide icons, Firebase Authentication, and Firestore.

## Edit Content

Initial profile copy, links, social URLs, and latest-video details are seeded from:

```txt
src/config/profile.js
```

After signup, the working app stores profile, links, analytics, appearance, and QR settings in Firebase Firestore. Firebase Storage is not used.

```txt
src/services/storage.js
```

Firebase config is isolated here:

```txt
src/services/firebase.js
```

Firestore rules are included here:

```txt
firestore.rules
```

## Pages

- `/` - Main public profile page
- `/admin` - Dashboard
- `/admin/links` - Links manager structure
- `/admin/analytics` - Analytics layout
- `/admin/appearance` - Appearance/theme layout
- `/admin/qr` - QR/share layout
- `/login` - Login screen
- `/signup` - Signup screen

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy on Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add the Firebase `VITE_` environment variables from `.env.example`
- Add the Vercel domain in Firebase Authentication authorized domains
