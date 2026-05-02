# SheKunj - AI-Powered Predictive Healthcare Assistant

A story-first, mobile-first product focused on early heart-risk detection.

## Project Structure
- `/mobile`: React Native (Expo) application.
- `/backend`: Node.js (Express) + Prisma (PostgreSQL) backend.

## Getting Started

### 1. Setup Backend
1. Go to `backend` folder.
2. Create a `.env` file from `.env.example` and add your **Aiven PostgreSQL** `DATABASE_URL`.
3. Run migrations and generate client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
4. Seed the database with initial story data:
   ```bash
   npm run seed
   ```
5. Start the server:
   ```bash
   npm run dev
   ```

### 2. Setup Mobile
1. Go to `mobile` folder.
2. Start the Expo app:
   ```bash
   npx expo start
   ```

## Design Language
- **Palette**: Pure black, white, and neutral grays.
- **Typography**: Modern sans-serif, clinical tone.
- **UX**: Story-first narrative instead of generic analytics dashboards.
