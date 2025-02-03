import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../../utils/api';
import './login.scss'

const Login = ({ closeModal }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post('/users/login', { username, password });
      const { token, role, userId } = response.data;

      localStorage.setItem('userId', response.data.id);
      // localStorage.setItem('accessToken', response.data.token);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      console.log("Ответ от сервера:", response.data);

      if (response.data.token) {
          localStorage.setItem("accessToken", response.data.token);
          console.log("✅ Токен сохранён:", localStorage.getItem("accessToken"));
      } else {
          console.error("❌ Ошибка: токен не передан сервером!");
      }
    
      localStorage.setItem('role', role); // <-- Здесь сохраняется роль
      // localStorage.setItem('userId', userId);

      if (closeModal) closeModal(); // Закрываем модальное окно после успешного входа
      navigate(`/account/profile/${response.data.id}`); // Переход на профиль
    } catch (err) {
      console.error('Ошибка при входе:', err.response?.data || err.message);
      alert('Не удалось войти. Проверьте логин и пароль.');
    }
  };

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Вход в аккаунт</h2>
        <form onSubmit={handleLogin}>
          <div>
            <label>Логин</label>
            <input
              type="text"
              placeholder="Введите логин"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Пароль</label>
            <input
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">Войти</button>
        </form>
        <p>
          Нет аккаунта?{" "}
          <button
            onClick={() => {
              if (closeModal) closeModal(); // Закрываем модальное окно
              navigate('/register'); // Переход на страницу регистрации
            }}
            style={{ color: 'blue', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            Зарегистрироваться
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;