import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft, 
  IndianRupee,
  Car
} from 'lucide-react';

const CertificateUpload = () => {
  const [files, setFiles] = useState({
    driversLicense: null,
    vehicleRegistration: null,
    insuranceCertificate: null,
    pucCertificate: null,
    otherDocuments: null
  });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleFileChange = (certificateType, file) => {
    setFiles(prev => ({
      ...prev,
      [certificateType]: file
    }));
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if at least one certificate is uploaded
    const uploadedFiles = Object.values(files).filter(file => file !== null);
    if (uploadedFiles.length === 0) {
      setMessage('Please upload at least one certificate file');
      setMessageType('error');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    
    // Append each certificate with its type
    Object.entries(files).forEach(([type, file]) => {
      if (file) {
        formData.append(`certificates`, file);
        formData.append(`certificateTypes`, type);
      }
    });

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3001/api/upload-certificates', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Certificates uploaded successfully! Please wait for verification.');
        setMessageType('success');
        setFiles({
          driversLicense: null,
          vehicleRegistration: null,
          insuranceCertificate: null,
          pucCertificate: null,
          otherDocuments: null
        });
        
        // Refresh user profile
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setMessage(data.message || 'Upload failed');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Error uploading certificates. Please try again.');
      setMessageType('error');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (certificateType) => {
    setFiles(prev => ({
      ...prev,
      [certificateType]: null
    }));
  };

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
                <h1 className="text-2xl font-bold text-gray-800">Certificate Upload</h1>
                <p className="text-gray-600 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-green-600" />
                  Dhanvahan Verification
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

        {/* Upload Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Upload Your Certificates</h2>
            <p className="text-gray-600">
              Please upload your vehicle-related certificates for verification. 
              Each certificate type should be uploaded in its respective field.
              Once verified, you'll be able to book slots for vehicle services.
            </p>
          </div>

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
            {/* Driver's License */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-500" />
                Driver's License
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('driversLicense', e.target.files[0])}
                  className="hidden"
                  id="drivers-license"
                />
                <label
                  htmlFor="drivers-license"
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg cursor-pointer hover:bg-blue-700 transition text-center"
                >
                  {files.driversLicense ? files.driversLicense.name : 'Choose Driver\'s License'}
                </label>
                {files.driversLicense && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">{files.driversLicense.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile('driversLicense')}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Vehicle Registration */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                <Car className="w-5 h-5 mr-2 text-green-500" />
                Vehicle Registration Certificate
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('vehicleRegistration', e.target.files[0])}
                  className="hidden"
                  id="vehicle-registration"
                />
                <label
                  htmlFor="vehicle-registration"
                  className="w-full bg-green-600 text-white px-4 py-3 rounded-lg cursor-pointer hover:bg-green-700 transition text-center"
                >
                  {files.vehicleRegistration ? files.vehicleRegistration.name : 'Choose Vehicle Registration'}
                </label>
                {files.vehicleRegistration && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">{files.vehicleRegistration.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile('vehicleRegistration')}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Insurance Certificate */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-purple-500" />
                Insurance Certificate
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('insuranceCertificate', e.target.files[0])}
                  className="hidden"
                  id="insurance-certificate"
                />
                <label
                  htmlFor="insurance-certificate"
                  className="w-full bg-purple-600 text-white px-4 py-3 rounded-lg cursor-pointer hover:bg-purple-700 transition text-center"
                >
                  {files.insuranceCertificate ? files.insuranceCertificate.name : 'Choose Insurance Certificate'}
                </label>
                {files.insuranceCertificate && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">{files.insuranceCertificate.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile('insuranceCertificate')}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* PUC Certificate */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-orange-500" />
                Pollution Under Control (PUC) Certificate
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('pucCertificate', e.target.files[0])}
                  className="hidden"
                  id="puc-certificate"
                />
                <label
                  htmlFor="puc-certificate"
                  className="w-full bg-orange-600 text-white px-4 py-3 rounded-lg cursor-pointer hover:bg-orange-700 transition text-center"
                >
                  {files.pucCertificate ? files.pucCertificate.name : 'Choose PUC Certificate'}
                </label>
                {files.pucCertificate && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">{files.pucCertificate.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile('pucCertificate')}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Other Documents */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-gray-500" />
                Other Relevant Documents
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange('otherDocuments', e.target.files[0])}
                  className="hidden"
                  id="other-documents"
                />
                <label
                  htmlFor="other-documents"
                  className="w-full bg-gray-600 text-white px-4 py-3 rounded-lg cursor-pointer hover:bg-gray-700 transition text-center"
                >
                  {files.otherDocuments ? files.otherDocuments.name : 'Choose Other Documents'}
                </label>
                {files.otherDocuments && (
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-700">{files.otherDocuments.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile('otherDocuments')}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8">
              <button
                type="submit"
                disabled={uploading || Object.values(files).every(file => file === null)}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Uploading Certificates...
                  </div>
                ) : (
                  'Upload All Certificates'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Info Section */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-800">Verification Process</h3>
              <p className="text-sm text-yellow-700 mt-1">
                After uploading, your certificates will be reviewed by our team. 
                This process typically takes 24-48 hours. You'll receive a notification 
                once verification is complete.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateUpload;
