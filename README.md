# Barta

Full-stack language-exchange chat app with friend discovery, onboarding, direct messaging, and audio calls.

## Tech Stack

- Backend: Node.js, Express, MongoDB (Mongoose), Stream Chat
- Frontend: React, Vite, React Query, Stream Chat UI, Stream Video UI

## Repository Structure

- backend/ - Express API and data layer
- frontend/ - React client
- package.json - root scripts for backend + build

## Features

- Email/password auth with JWT cookies
- User onboarding and profile management
- Friend discovery and friend requests
- Direct messaging (Stream Chat)
- Audio calls (Stream Video)
- Profile photo upload

## Backend

### Entry Point

- backend/src/server.js

### Routes

- /api/auth
  - POST /signup
  - POST /login
  - POST /logout
  - POST /onboarding (protected)
  - GET /me (protected)
- /api/users (protected)
  - GET / (recommended users)
  - GET /friends
  - POST /friend-request/:id
  - PUT /friend-request/:id/accept
  - GET /friend-requests
  - GET /outgoing-friend-requests
  - POST /upload-profile-picture
- /api/chat (protected)
  - GET /token

### Auth

- JWT stored in httpOnly cookie named "jwt"
- Cookie settings depend on NODE_ENV (secure and sameSite in production)

### Uploads

- Files stored in backend/uploads and served at /uploads
- Images only, max size 5MB

### Stream Integration

- Stream Chat user upsert on signup and profile updates
- Stream token generation for client SDKs

## Frontend

### Entry and Routing

- frontend/src/main.jsx
- frontend/src/App.jsx

### Pages

- HomePage (friends + recommendations)
- FriendsPage
- NotificationPage
- ChatPage
- CallPage
- LoginPage
- SignupPage
- OnboardingPage

### Data Flow

- React Query handles auth state and API caching
- Axios instance configured in frontend/src/lib/axios.js

### Chat and Calls

- Chat: Stream Chat React components
- Calls: Stream Video React SDK (audio-only)

## Environment Variables

### Backend (.env)

- PORT (optional, default 3000)
- MONGO_URI
- JWT_SECRET_KEY
- STREAM_API_KEY
- STREAM_API_SECRET
- CLIENT_URL (optional for CORS)
- CLIENT_URLS (optional CSV for CORS)
- NODE_ENV

### Frontend (frontend/.env)

- VITE_BACKEND_URL (optional in dev)
- VITE_STREAM_API_KEY
- VITE_PUBLIC_URL (optional; for call links)

## Scripts

### Root

- npm run dev
  - Starts backend with nodemon
- npm run build
  - Installs deps and builds frontend
- npm run start
  - Starts backend with nodemon

### Frontend

- npm run dev
- npm run build
- npm run preview
- npm run lint

## Local Setup

1. npm install
2. npm install --prefix frontend
3. Create .env in the root with backend variables
4. Create frontend/.env with frontend variables
5. npm run dev
6. npm run dev --prefix frontend

## Production

- Backend serves frontend/dist when NODE_ENV=production and build exists
- API is served under /api on the same origin
