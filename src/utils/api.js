import axios from 'axios';

// Создаём экземпляр axios с базовым URL
const API = axios.create({
  baseURL: 'http://localhost:3001/api', // Укажите ваш базовый URL для API
});

// Перехватчик запросов: добавление токена
API.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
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
        // Обновляем токен с помощью refresh token
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('http://localhost:3001/api/users/refresh-token', {
          token: refreshToken,
        });

        const newAccessToken = response.data.accessToken;
        localStorage.setItem('accessToken', newAccessToken);

        // Обновляем заголовок авторизации и повторяем запрос
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return API(originalRequest);
      } catch (err) {
        console.error('Ошибка при обновлении токена:', err);
        // Если не удалось обновить токен, перенаправляем на страницу входа
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login'; // Перенаправление на страницу входа
      }
    }

    return Promise.reject(error); // Возвращаем ошибку, если она не связана с авторизацией
  }
);

// Функция обновления токена
const refreshAccessToken = async () => {
    try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('http://localhost:3001/api/refresh', { token: refreshToken });
        const { accessToken } = response.data;

        // Сохраняем новый токен
        localStorage.setItem('accessToken', accessToken);
        return accessToken;
    } catch (err) {
        console.error('Ошибка при обновлении токена:', err);
        return null;
    }
};


// Экспортируем настроенный экземпляр axios
export default API;
