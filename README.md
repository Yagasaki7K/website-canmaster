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

## Tech stack (planned)

- **Frontend** - a lightweight web app (Vite / Next.js / Astro, to be decided at build time) with motion design.
- **Backend** - Firebase (planned), used as the shared database so the group's counts stay in sync across devices.
- **Storage** - `localStorage` for the user's first name on each device.
- **Delivery** - PWA installable on Android and iOS.

> Status: the project is in the planning stage. The app itself will be built once the Firebase project is created and its configuration is provided. Credentials and secrets are never committed to this repository.

## Roadmap

- [ ] Create the Firebase project and provide its configuration
- [ ] Build the minimalist interface with motion design
- [ ] First-name onboarding saved in `localStorage`
- [ ] Daily and retroactive can logging
- [ ] Daily / monthly charts and yearly totals
- [ ] Portuguese and English interface
- [ ] PWA install support for Android and iOS

## Keeping this README updated

This README is the public face of the project and is kept up to date as CanMaster evolves: features, stack decisions and roadmap items are revised here whenever they change.

## License

Personal project by [Yagasaki7K](https://github.com/Yagasaki7K). All rights reserved unless a license file is added to this repository.
