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

      try {
        await API.get("/test-token", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsAuthenticated(true);
      } catch (err) {
        if (err.response?.status === 401) {
          try {
            console.log("Access token истёк. Обновляем...");
            token = await refreshAccessToken();
            setIsAuthenticated(true);
          } catch {
            console.error("Не удалось обновить токен.");
            setIsAuthenticated(false);
          }
        }
      }
    };

    checkAuth();
  }, []);

  const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("Refresh token отсутствует.");
  
    const response = await API.post("/users/refresh-token", { token: refreshToken });
  
    const newAccessToken = response.data.accessToken;
    localStorage.setItem("accessToken", newAccessToken);
  
    return newAccessToken;
  };
  
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
