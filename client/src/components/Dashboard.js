import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  Car, 
  Truck, 
  Bike, 
  Upload, 
  Calendar, 
  IndianRupee, 
  LogOut, 
  User, 
  CheckCircle, 
  XCircle,
  FileText
} from 'lucide-react';
import Notifications from './Notifications';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    if (user && user.isVerified) {
      fetchSlots();
    }
    if (user) {
      fetchCertificates();
    }
  }, [user]);

  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.user) {
        setCertificates(data.user.certificates || []);
      }
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  const getCertificateTypeName = (type) => {
    switch (type) {
      case 'driversLicense':
        return 'Driver\'s License';
      case 'vehicleRegistration':
        return 'Vehicle Registration Certificate';
      case 'insuranceCertificate':
        return 'Insurance Certificate';
      case 'pucCertificate':
        return 'PUC Certificate';
      case 'otherDocuments':
        return 'Other Documents';
      default:
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };

  const fetchSlots = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/my-slots', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setSlots(data);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getVehicleImage = (vehicleType) => {
    switch (vehicleType) {
      case 'taxi':
        return '/Taxi.jpg';
      case 'truck':
        return '/Truck.jpg';
      case 'bike':
        return '/Bike.jpg';
      case 'car':
        return '/Car.jpg';
      default:
        return '/Car.jpg';
    }
  };

  const getVehiclePrice = (vehicleType) => {
    switch (vehicleType) {
      case 'taxi':
        return '₹3,00,000';
      case 'truck':
        return '₹9,00,000';
      case 'bike':
        return '₹1,00,000';
      case 'car':
        return '₹5,50,000';
      default:
        return '₹0';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Car className="w-8 h-8 text-blue-600" />
              </motion.div>
              <h1 className="text-2xl font-bold text-gray-800">Dhanvahan</h1>
              <span className="text-green-600 font-semibold flex items-center">
                <IndianRupee className="w-4 h-4 mr-1" />
                Finance Portal
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Notifications userId={user?.id} />
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-gray-600" />
                <span className="text-gray-700">{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Verification Status */}
        <div className="mb-8">
          <div className={`p-6 rounded-xl ${user?.isVerified ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'} border-2`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {user?.isVerified ? (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                ) : (
                  <XCircle className="w-8 h-8 text-yellow-600" />
                )}
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {user?.isVerified ? 'Certificates Verified' : 'Certificate Verification Required'}
                  </h2>
                  <p className="text-gray-600">
                    {user?.isVerified 
                      ? 'You can now book slots for vehicle services'
                      : 'Please upload your certificates to book slots'
                    }
                  </p>
                </div>
              </div>
              {!user?.isVerified && (
                <button
                  onClick={() => navigate('/upload-certificates')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
                >
                  <Upload className="w-5 h-5" />
                  <span>Upload Certificates</span>
                </button>
              )}
            </div>

            {/* Certificate Details */}
            {certificates.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h3 className="font-semibold text-gray-700 mb-3">Certificate Verification Status:</h3>
                <div className="space-y-2">
                  {certificates.map((cert, index) => (
                    <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-800">{getCertificateTypeName(cert.type)}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        cert.verified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {cert.verified ? 'Verified' : 'Pending Verification'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Vehicle Selection */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Select Vehicle Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { type: 'taxi', name: 'Taxi', price: '₹3,00,000', image: '/Taxi.jpg', color: 'bg-yellow-100 border-yellow-300' },
              { type: 'truck', name: 'Truck', price: '₹9,00,000', image: '/Truck.jpg', color: 'bg-blue-100 border-blue-300' },
              { type: 'Car', name: 'Car', price: '₹5,50,000', image: '/Car.jpg', color: 'bg-red-100 border-red-300' },
              { type: 'bike', name: 'Bike', price: '₹1,00,000', image: '/Bike.jpg', color: 'bg-green-100 border-green-300' }
            ].map((vehicle, index) => (
              <motion.div
                key={vehicle.type}
                whileHover={{ scale: 1.05 }}
                className={`${vehicle.color} border-2 rounded-xl p-6 cursor-pointer transition-all`}
                onClick={() => user?.isVerified && navigate('/book-slot', { state: { vehicleType: vehicle.type } })}
              >
                <div className="flex flex-col items-center space-y-4">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                  >
                    <img 
                      src={vehicle.image} 
                      alt={vehicle.name}
                      className="w-32 h-24 object-cover rounded-lg shadow-md"
                    />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-800">{vehicle.name}</h3>
                  <div className="flex items-center space-x-1 text-2xl font-bold text-green-600">
                    <IndianRupee className="w-6 h-6" />
                    <span>{vehicle.price.replace('₹', '')}</span>
                  </div>
                  {!user?.isVerified && (
                    <div className="text-sm text-gray-500 text-center">
                      Verification required
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recent Bookings */}
        {user?.isVerified && slots.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Bookings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {slots.slice(0, 6).map((slot, index) => (
                <motion.div
                  key={slot._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-lg shadow-md p-4 border border-gray-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <img 
                        src={getVehicleImage(slot.vehicleType)} 
                        alt={slot.vehicleType}
                        className="w-16 h-12 object-cover rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1556122533-90d6350d75a3?w=80&h=60&fit=crop&auto=format';
                        }}
                      />
                      <div>
                        <h3 className="font-semibold text-gray-800 capitalize">{slot.vehicleType}</h3>
                        <p className="text-sm text-gray-600">{slot.vehicleType} Service</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      slot.status === 'booked' ? 'bg-blue-100 text-blue-800' :
                      slot.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {slot.status}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      {new Date(slot.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FileText className="w-4 h-4 mr-2" />
                      {slot.timeSlot}
                    </div>
                    <div className="flex items-center text-lg font-bold text-green-600">
                      <IndianRupee className="w-4 h-4 mr-1" />
                      {getVehiclePrice(slot.vehicleType).replace('₹', '')}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
