import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  Calendar, 
  Clock, 
  Car,
  IndianRupee, 
  ArrowLeft,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const SlotBooking = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [vehicleType, setVehicleType] = useState(location.state?.vehicleType || 'auto');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  const vehiclePrices = {
    taxi: 50000,
    truck: 200000,
    bike: 80000,
    car: 150000
  };

  const getVehicleImage = (type) => {
    switch (type) {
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

  const getVehicleSmallImage = (type) => {
    switch (type) {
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

  const getVehicleName = (type) => {
    switch (type) {
      case 'taxi':
        return 'Taxi';
      case 'truck':
        return 'Truck';
      case 'bike':
        return 'Bike';
      case 'car':
        return 'Car';
      default:
        return 'Vehicle';
    }
  };

  useEffect(() => {
    if (!user || !user.isVerified) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      setMessage('Please select both date and time slot');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/book-slot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          vehicleType,
          date: selectedDate,
          timeSlot: selectedTime
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Slot booked successfully!');
        setMessageType('success');
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setMessage(data.message || 'Booking failed');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error booking slot. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Get tomorrow's date as minimum
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Car className="w-8 h-8 text-blue-600" />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Book Your Slot</h1>
                <p className="text-gray-600 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-green-600" />
                  Dhanvahan Services
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
        </div>

        {/* Vehicle Selection */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Select Vehicle Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.keys(vehiclePrices).map((type) => (
              <motion.div
                key={type}
                whileHover={{ scale: 1.05 }}
                onClick={() => setVehicleType(type)}
                className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                  vehicleType === type 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex flex-col items-center space-y-3">
                  <img 
                    src={getVehicleImage(type)} 
                    alt={getVehicleName(type)}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                  <h3 className="font-semibold text-gray-800">{getVehicleName(type)}</h3>
                  <div className="flex items-center space-x-1 text-xl font-bold text-green-600">
                    <IndianRupee className="w-5 h-5" />
                    <span>{vehiclePrices[type]}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Booking Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Select Date & Time</h2>

          {message && (
            <div className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
              messageType === 'success' 
                ? 'bg-green-50 border border-green-200 text-green-700' 
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {messageType === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={minDate}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Time Slot Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Select Time Slot
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {timeSlots.map((time) => (
                  <motion.button
                    key={time}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedTime(time)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedTime === time
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {time}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Booking Summary */}
            {selectedDate && selectedTime && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50 rounded-lg p-6"
              >
                <h3 className="font-semibold text-gray-800 mb-4">Booking Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Vehicle Type:</span>
                    <div className="flex items-center space-x-2">
                      <img 
                        src={getVehicleSmallImage(vehicleType)} 
                        alt={getVehicleName(vehicleType)}
                        className="w-12 h-8 object-cover rounded"
                      />
                      <span className="font-medium">{getVehicleName(vehicleType)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">{new Date(selectedDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">{selectedTime}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-800 font-semibold">Total Amount:</span>
                      <div className="flex items-center space-x-1 text-2xl font-bold text-green-600">
                        <IndianRupee className="w-6 h-6" />
                        <span>{vehiclePrices[vehicleType]}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !selectedDate || !selectedTime}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Booking Slot...
                </div>
              ) : (
                'Confirm Booking'
              )}
            </button>
          </form>
        </div>

        {/* Info Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-800">Booking Information</h3>
              <p className="text-sm text-blue-700 mt-1">
                Please arrive 15 minutes before your scheduled time. 
                Carry all necessary documents including your verified certificates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlotBooking;
