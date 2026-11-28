# PUP Smart Attendance — React Native + Tailwind (NativeWind)

Expo + TypeScript + NativeWind v4 recreation of the PUP Smart Attendance dashboard.

## Run
```bash
npm install
npx expo start        # press a (Android), i (iOS), or w (web)
```
Use `npx expo start -c` if styles don't update (clears Metro cache).

## Structure
- `App.tsx` – layout (sidebar on wide screens, drawer on phones)
- `src/components/` – Sidebar, Header, StatCard, AttendanceTrend, StatusDistribution, AttendanceTable, StatusBadge
- `src/data/mock.ts` – sample data (replace with your RFID/API data)
- `tailwind.config.js` – maroon/gold theme colors

## To do / customize
- Put the PUP seal in `assets/` and swap the placeholder in `Sidebar.tsx`
- Put the profile picture in `assets/` and swap the placeholder in `Header.tsx`
- Optional: install Montserrat via `expo-font` to match the screenshot typeface
- Connect `mock.ts` to your backend / RFID reader
