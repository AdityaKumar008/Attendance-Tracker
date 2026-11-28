# Attendance Tracker

A mobile-first Progressive Web App (PWA) for tracking class attendance — built to replace manual Excel-based attendance sheets with a fast, offline-first mobile app.

## Features

- 📚 Per-course attendance tracking (Present, Absent, Proxy, No class, Not taken)
- ⚡ One-tap marking from Home, with Undo
- 🗓️ Weekly timetable — today's classes show up on Home with a live "Now" badge
- 🟢 "Can skip" — how many classes you can still miss while staying above your target
- 🔴 "Attend next" — exactly how many classes in a row you need to get back on track
- 🎯 Per-course attendance target (default 75%, changeable)
- 🧮 Plan-ahead calculator: see your % if you attend / miss the next few classes
- 📅 History as a list or month calendar; edit or delete any entry
- 📝 Exams with countdowns, plus your timetable / date-sheet photo
- 🗒️ Notes (pin, search)
- 💾 Backup & restore (.json), spreadsheet export (.csv)
- 🌓 Light, dark or automatic theme
- 📴 Fully offline — all data stored on your device via IndexedDB
- 🔒 No login, no cloud, no tracking — your data stays on your device

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS v4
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
