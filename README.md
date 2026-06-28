# BiteRush 🍔🚴‍♂️

BiteRush is a comprehensive full-stack food delivery web application designed to connect hungry customers, restaurant owners, and delivery personnel. It features a robust real-time tracking system, seamless payment integration, and a highly responsive user interface.

## 🚀 Key Features

### 👤 For Customers
- **Authentication:** Secure login/signup using Google OAuth and JWT.
- **Browse & Search:** Easily explore restaurants, menus, and dishes.
- **Cart & Checkout:** Manage your cart and securely checkout with **Razorpay**.
- **Real-Time Tracking:** Track your order status in real-time powered by **Socket.IO**.
- **Order History & Reviews:** View past orders and leave feedback.

### 🏪 For Restaurant Owners
- **Owner Dashboard:** Manage restaurant status and monitor live analytics.
- **Menu Management:** Add, update, and remove menu items (Images securely hosted on **Cloudinary**).
- **Order Management:** Receive notifications for new orders and process them in real-time.

### 🛵 For Delivery Partners
- **Order Assignment:** Receive notifications for available delivery requests in your area.
- **Status Updates:** Update delivery status instantly (Picked Up, On the Way, Delivered).

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19, Vite, TypeScript
- **State Management:** Redux Toolkit, React-Redux
- **Routing:** React Router DOM (v7)
- **Styling & Animations:** Framer Motion, Lucide React
- **Network & Real-Time:** Axios, Socket.IO Client

### Backend
- **Framework:** Node.js, Express (v5)
- **Database:** MongoDB (Mongoose)
- **Authentication:** Passport.js (Google OAuth20), JWT, bcryptjs
- **File Storage:** Cloudinary, Multer
- **Payments:** Razorpay
- **Real-Time:** Socket.IO
- **Email:** Nodemailer

## 📂 Project Structure

```text
BiteRush/
├── frontend/          # React + Vite Application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
└── backend/           # Node.js + Express API
    ├── config/
    ├── controllers/
    ├── middlewares/
    ├── models/
    ├── routes/
    ├── utils/
    ├── package.json
    └── index.js
```

## ⚙️ Getting Started

### Prerequisites
Make sure you have the following installed and set up:
- **Node.js** (v18 or higher)
- **MongoDB** (Local or Atlas)
- **Razorpay Account** (for API keys)
- **Cloudinary Account** (for API keys)
- **Google Cloud Console** (for OAuth Credentials)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/BiteRush.git
cd BiteRush
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory. Use the provided `.env.example` as a template:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/biterush
JWT_SECRET=your_super_secret_jwt_key_here

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

EMAIL=youremail@gmail.com
PASS=your_gmail_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal, navigate to the frontend directory, install dependencies, and start the development server:

```bash
cd frontend
npm install
```

Create a `.env` or `.env.local` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend application:

```bash
npm run dev
```

The app will be running at `http://localhost:5173`.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
