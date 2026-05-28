import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on app boot
  useEffect(() => {
    const token = localStorage.getItem('saas_token');
    const role = localStorage.getItem('saas_role');
    const username = localStorage.getItem('saas_username');
    const tenantId = localStorage.getItem('saas_tenantId');

    if (token) {
      setUser({ token, role, username, tenantId });
      // Configure default axios Authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const apiBase = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`;
    const response = await axios.post(`${apiBase}/api/auth/login`, { username, password });
    const { token, role, tenantId } = response.data;

    localStorage.setItem('saas_token', token);
    localStorage.setItem('saas_role', role);
    localStorage.setItem('saas_username', username);
    localStorage.setItem('saas_tenantId', tenantId);

    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    const loggedUser = { token, role, username, tenantId };
    setUser(loggedUser);
    return role;
  };

  const logout = () => {
    localStorage.clear();
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
