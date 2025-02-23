import axios from 'axios';
import { useAuth } from '../Context/AuthContext';


const API = axios.create({
  baseURL: 'https://fc-server.zapto.org/api/',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});


// ✅ Перехватчик запросов: добавляет accessToken в заголовок
API.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      console.warn('⚠️ Access token отсутствует. Проверяем авторизацию...');
      return config; // ❌ Не выбрасываем ошибку, а продолжаем без токена
    }
    
    config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Перехватчик ответов: если токен невалиден (401), разлогиниваем пользователя
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.error('❌ Access token недействителен. Требуется повторный вход.');
      const { setShowReauthModal } = useAuth();
      setShowReauthModal(true); // Открываем модальное окно      logout(); // ✅ Теперь корректно вызываем logout
    }

    return Promise.reject(error);
  }
);

export default API;
