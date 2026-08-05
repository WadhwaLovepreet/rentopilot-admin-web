# RentPilot Admin Web

UrbanRento admin console — React + Vite + TanStack Query.

## Setup

```bash
cp .env.example .env.development
npm install
npm run dev
```

Ensure `rentpilot-admin-api` is running on port 6100.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 with UrbanRento design tokens
- TanStack Query + Table
- Radix UI primitives (shadcn-style)
- Zustand auth store (sessionStorage)
