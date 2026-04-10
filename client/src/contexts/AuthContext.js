import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));

  useEffect(() => {
    if (token) {
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      setUserRole(response.data.role || 'user');
    } catch (error) {
      console.error('Error fetching user profile:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      setToken(null);
      setUserRole(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:3001/api/login', {
        email,
        password
      });
      
      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('token', newToken);
      localStorage.setItem('userRole', userData.role || 'user');
      setToken(newToken);
      setUser(userData);
      setUserRole(userData.role || 'user');
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const adminLogin = async (email, password) => {
    try {
      console.log('adminLogin called with:', email);
      const response = await axios.post('http://localhost:3001/api/admin/login', {
        email,
        password
      });
      console.log('Admin login API response:', response.data);
      
      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('token', newToken);
      localStorage.setItem('userRole', 'admin');
      setToken(newToken);
      setUser(userData);
      setUserRole('admin');
      console.log('Admin state updated successfully');
      return { success: true };
    } catch (error) {
      console.error('Admin login error:', error);
      console.error('Error response:', error.response?.data);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Admin login failed' 
      };
    }
  };

  const register = async (name, email, password, phone) => {
    try {
      await axios.post('http://localhost:3001/api/register', {
        name,
        email,
        password,
        phone
      });
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    setToken(null);
    setUser(null);
    setUserRole(null);
  };

  const isAdmin = userRole === 'admin';
  const isUser = userRole === 'user';

  const value = {
    user,
    token,
    userRole,
    isAdmin,
    isUser,
    login,
    adminLogin,
    register,
    logout,
    loading,
    fetchUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
