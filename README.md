# BiteRush 🍔

A full-stack food delivery web application built with MERN + Socket.IO + Razorpay + Cloudinary.

## Tech Stack
- **Frontend**: React 19, Vite, Redux Toolkit, React Router, Framer Motion
- **Backend**: Node.js, Express 5, MongoDB, Socket.IO, Passport.js
- **Auth**: JWT (httpOnly cookies), Google OAuth
- **Payments**: Razorpay
- **Images**: Cloudinary

## Getting Started

### 1. Backend Setup
```bash
cd backend
# Copy and fill in .env
cp .env.example .env
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
# Copy and fill in .env
cp .env .env.local
npm run dev
```

Frontend runs at: http://localhost:5173
Backend API at: http://localhost:3000

## User Roles
- **Customer** (`user`): Browse shops, add to cart, order, track, review
- **Owner** (`owner`): Manage shop, menu items, receive orders
- **Delivery Partner** (`deliveryBoy`): View assigned orders, update delivery status
