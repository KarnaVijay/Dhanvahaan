# Dhanvahan - E-Finance Portal

A comprehensive e-finance website for vehicle slot booking with certificate verification system.

## Features

- **User Authentication**: Secure login and registration system
- **Certificate Verification**: Upload and verify vehicle-related certificates
- **Slot Booking**: Book service slots for different vehicle types (Auto, Lorry, Bike)
- **Indian Rupee Integration**: Full support for ₹ symbol throughout the application
- **Vehicle Animations**: Auto-rickshaw animations on login and register pages
- **Responsive Design**: Modern UI with Tailwind CSS
- **MERN Stack**: Built with MongoDB, Express, React, and Node.js

## Vehicle Types & Pricing

- **Auto Rickshaw**: ₹500
- **Lorry**: ₹1,500  
- **Bike**: ₹300

## Technology Stack

### Frontend
- React 18
- React Router
- Tailwind CSS
- Framer Motion (animations)
- Lucide React (icons)
- Axios (HTTP client)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer (file uploads)
- bcryptjs (password hashing)

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dhanvahan
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   npm run install-client
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your MongoDB URI and JWT secret.

5. **Start the development servers**
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 5000) and frontend (port 3000) concurrently.

### Separate Development

To run frontend and backend separately:

**Backend:**
```bash
npm run server
```

**Frontend:**
```bash
npm run client
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile (protected)

### Certificates
- `POST /api/upload-certificates` - Upload certificate files (protected)

### Slot Booking
- `POST /api/book-slot` - Book a service slot (protected)
- `GET /api/my-slots` - Get user's booked slots (protected)

## Certificate Requirements

Users need to upload the following certificates for verification:
- Driver's License
- Vehicle Registration Certificate
- Insurance Certificate
- Pollution Under Control (PUC) Certificate
- Any other relevant vehicle documents


```
dhanvahan/
├── server.js                 # Main server file
├── package.json              # Server dependencies
├── .env                      # Environment variables
├── client/                   # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── contexts/         # React contexts
│   │   ├── App.js           # Main App component
│   │   └── index.js         # Entry point
│   └── package.json         # Frontend dependencies
├── uploads/                  # File upload directory
└── README.md                 # This file
```

## Features Flow

1. **Registration**: User creates account with email, password, name, and phone
2. **Certificate Upload**: User uploads vehicle-related certificates
3. **Verification**: Admin reviews and verifies certificates
4. **Slot Booking**: Once verified, user can book service slots
5. **Dashboard**: View booking history and manage appointments

## Security Features

- JWT token-based authentication
- Password hashing with bcryptjs
- Protected routes for authenticated users
- Certificate verification required for slot booking
- File upload validation and security

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and queries, please contact the Dhanvahan team.
