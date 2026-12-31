<p align="center">
  <img src="public/logo.svg" alt="CanMaster logo" width="220" />
</p>

<h1 align="center">CanMaster</h1>

<p align="center">
  A simple, playful counter for energy drinks - track how many cans you drink per day, per month and per year.
</p>

## What is CanMaster?

CanMaster is a small web app built for a group of friends who want to keep count of how many Monster (or any other energy drink) cans each of them drinks over the year. It is intentionally minimal: open the app, type your first name once, log how many cans you had today, and check the charts.

No accounts, no passwords, no friction.

## Features

- **First name only** - each user enters just their first name; it is saved in `localStorage`, so the app remembers who is using that device.
- **Daily logging** - record how many cans you drank today in a couple of taps.
- **Retroactive entries** - forgot to log yesterday (or last week)? Add or fix entries for past dates; totals are recalculated automatically.
- **Charts** - visual breakdowns per day and per month, plus running totals for the year, so the group can compare consumption over time.
- **Bilingual** - interface available in Portuguese and English.
- **Installable PWA** - designed to be added to the home screen on Android and iOS, no app store required.
- **Motion design** - clean, minimalist interface with smooth motion, following the same visual standard as other Kindred Software projects.

## How it works

1. Open CanMaster and enter your first name. It is stored locally in your browser (`localStorage`).
2. Each day, enter how many cans you drank and confirm.
3. Entries can be added for previous dates at any time - for example, 5 cans on the 20th and 30 on another day - and the accounting stays correct.
4. Check the charts to see daily and monthly consumption and the yearly total for each person.

## Tech stack

- **Frontend** - Vite + React + TypeScript + styled-components, minimalist interface with motion design in the logo colors (black, neon green, purple).
- **Backend** - Firebase/Firestore only, client SDK (never Firebase Admin). The data layer (`src/lib/store.ts`) is one plain CRUD over the `entries` collection - one document per person per day with name, date and count. The "+1 can" button is an atomic transaction on that document, the realtime listener is the only source of numbers on screen, and only server-confirmed documents count: there is no local mode and no optimistic state. The `VITE_FIREBASE_*` variables (see `.env.example`) are required; without them the app shows the config error instead of inventing local data.
- **Storage** - `localStorage` only for the user's first name and language on each device. Entries live exclusively in Firestore.
- **Delivery** - PWA installable on Android and iOS (`public/manifest.webmanifest` + `public/sw.js`).

> Status: live on Vercel with the `VITE_FIREBASE_*` variables set there (values kept in the private secrets repository - never committed here), Firestore rules published, real-time sync across the group working.

## Running locally

```bash
bun install
bun run dev
```

Production build: `bun run build`, then `bun run preview`.

## Connecting Firebase

1. Create the Firebase project and a Firestore database.
2. Register a Web app in the project and copy its config values.
3. Set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` and `VITE_FIREBASE_APP_ID` in the hosting provider (and in a local `.env` for development, based on `.env.example`).
4. Suggested Firestore rules for this friends-only counter (entries collection, one document per person per day):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /entries/{entry} {
      allow read, write: if true;
    }
  }
}
```

Entries are stored as `{ name, date: "YYYY-MM-DD", count, updatedAt }` documents in the `entries` collection, keyed by `name_date`, so retroactive fixes overwrite the same day instead of duplicating it.

## Roadmap

- [x] Create the Firebase project, Firestore database and access rules
- [ ] Import the repository on Vercel and set the `VITE_FIREBASE_*` environment variables
- [x] Build the minimalist interface with motion design
- [x] First-name onboarding saved in `localStorage`
- [x] Daily and retroactive can logging
- [x] Daily / monthly charts and yearly totals
- [x] Portuguese and English interface
- [x] PWA install support for Android and iOS

## Keeping this README updated

This README is the public face of the project and is kept up to date as CanMaster evolves: features, stack decisions and roadmap items are revised here whenever they change.

## License

Personal project by [Yagasaki7K](https://github.com/Yagasaki7K). All rights reserved unless a license file is added to this repository.
