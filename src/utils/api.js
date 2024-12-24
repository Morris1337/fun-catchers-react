import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:3001/api' });

// Добавляем интерсептор для обработки ошибок токена
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && error.response?.data?.message === 'jwt expired') {
      const refreshToken = localStorage.getItem('refreshToken');

      try {
        // Отправляем запрос для обновления токена
        const { data } = await axios.post('http://localhost:3001/api/users/refresh-token', { token: refreshToken });
        localStorage.setItem('accessToken', data.accessToken);

        // Повторяем исходный запрос с новым токеном
        error.config.headers['Authorization'] = `Bearer ${data.accessToken}`;
        return API.request(error.config);
      } catch (err) {
        console.error('Ошибка обновления токена:', err);
        localStorage.clear();
        window.location.href = '/login'; // Перенаправляем на страницу входа
      }
    }

    return Promise.reject(error);
  }
);

// Устанавливаем токен в заголовках для всех запросов
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});
console.log('Access Token:', localStorage.getItem('accessToken'));
console.log('Refresh Token:', localStorage.getItem('refreshToken'));
    

export default API;
