import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const login = (username, id) => {
    setUser({ username, id });
    localStorage.setItem('user', JSON.stringify({ username, id }));
    navigate(`/profile/${id}`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    navigate('/');
  };

  React.useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      let token = localStorage.getItem("accessToken");
    
      if (!token) {
        console.warn("⚠️ Токен отсутствует, но не разлогиниваем пользователя.");
        return;
      }
    
      try {
        const response = await API.get("/test-token", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsAuthenticated(true);
      } catch (err) {
        console.error("Ошибка проверки токена:", err);
        setIsAuthenticated(true); // 🔥 НЕ разлогиниваем пользователя
      }
    };    

    checkAuth();
  }, []);

  
  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
