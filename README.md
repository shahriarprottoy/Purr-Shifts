# Purr Shifts – Cat Shelter volunteer scheduling (Expo)

Course project for **Product Design and Development** (Savonia UAS).
A mobile app for scheduling about 40 volunteers at a small cat shelter. All data is hard-coded, so there is no backend.

## Run it
```bash
npm install
npx expo start      # scan the QR code with Expo Go, or press w for the web
```

## Screens
1. **Welcome / who is using the app**: pick a persona (Coordinator, Student, Retired, Driver, New volunteer). Large-text switch.
2. **Shifts**
   - Volunteer: next-shift card, *My shifts*, *Find shifts* (filtered to shifts you are trained for), swap requests, day filter.
   - Coordinator: week coverage, urgent/open/swap counts, week-at-a-glance bars, *Needs attention* list with one-tap "notify free & trained volunteers".
3. **Shift detail**: who is on each spot (role-based spots, e.g. Medication), take a spot / offer a swap / take over, cat notes (Miro bites, Pätkä's medicine 18:00), vet trip card (cat, carrier, clinic, address, directions, call), task checklist.

## Project structure
```
App.tsx                     navigation + providers
src/data.ts                 hard-coded users, cats, shifts
src/logic.ts                rules: qualification, double-booking, coverage
src/store.tsx               in-memory state + actions
src/components/             UI kit, ShiftCard
src/screens/                Welcome, Shifts, ShiftDetail
```
