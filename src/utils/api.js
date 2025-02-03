import axios from 'axios';

// Создаём экземпляр axios с базовым URL
const API = axios.create({
  baseURL: 'https://fc-server.zapto.org/api/',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

// Перехватчик запросов: добавление токена
API.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('accessToken');
    console.log('📢 Используемый токен в API:', token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Отправляемый токен:', config.headers.Authorization);
    } else {
      console.error('❌ Ошибка: `accessToken` отсутствует в localStorage!');
    }
    console.log('Отправляемый токен:', config.headers.Authorization);

    return config;
  },
  (error) => Promise.reject(error)
);

// Перехватчик ответов: обработка ошибок авторизации и обновление токена
API.interceptors.response.use(
  (response) => response, // Если всё прошло успешно, просто возвращаем ответ
  async (error) => {
    const originalRequest = error.config;

    // Проверяем, истёк ли токен
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
          const refreshToken = localStorage.getItem('refreshToken');
          if (!refreshToken) {
              throw new Error("Отсутствует refreshToken");
          }
  
          const response = await API.post('/users/refresh-token', { token: refreshToken });
          const { accessToken } = response.data;
  
          localStorage.setItem('accessToken', accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return API(originalRequest);
      } catch (err) {
          console.error('Ошибка при обновлении токена:', err);
          
          // Редиректить только если отсутствует refreshToken
          if (!localStorage.getItem('refreshToken')) {
              // window.location.href = '/login';
              console.warn('No refresh token found'); 
          }
      }
  }

    return Promise.reject(error); // Возвращаем ошибку, если она не связана с авторизацией
  }
);

// Функция обновления токена
const refreshToken = async () => {
  try {
    const token = localStorage.getItem('refreshToken');
    const response = await API.post('/users/refresh-token', 
      { token }, { headers: { 'Authorization': `Bearer ${token}` } });

    const { accessToken } = response.data;
    localStorage.setItem('accessToken', accessToken);
    return accessToken;
  } catch (err) {
    console.error('Ошибка при обновлении токена:  ', err);
    return null;
  }
};




// Экспортируем настроенный экземпляр axios
export default API;
