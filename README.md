# Attendance Tracker

A mobile-first Progressive Web App (PWA) for tracking class attendance — built to replace manual Excel-based attendance sheets with a fast, offline-first mobile app.

## Features

- 📚 Per-course attendance tracking (Present, Absent, Proxy, Class Cancelled, No Attendance)
- 📊 Live attendance percentage calculation
- 🟢 "Classes I Can Leave" — see how many classes you can still miss while staying above 75%
- 🔴 "Classes Needed" — see exactly how many classes to attend to reach 75%
- 🗓️ Timetable and Exam Schedule sections (text or image upload)
- 🌓 Light and dark theme
- 👤 Editable profile (name, branch, semester, photo)
- 📴 Fully offline — all data stored locally on your device via IndexedDB
- 🔒 No login, no cloud, no tracking — your data stays on your device

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Local Database:** Dexie.js (IndexedDB)
- **PWA:** vite-plugin-pwa
- **Routing:** React Router

## Getting Started

```bash
npm install
npm run dev
```

## Building for Production

```bash
npm run build
```

## Author

**Aditya Kumar**  
LinkedIn: [linkedin.com/in/aditya-kumar-b7920b328](https://www.linkedin.com/in/aditya-kumar-b7920b328)