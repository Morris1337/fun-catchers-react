import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom'

import axios from 'axios';
import './login.scss';
import { useAuth } from '../../../Context/AuthContext'; // Подключаем контекст
import API from '../../../utils/api';

const Login = ({ closeModal }) => {
    const [username, setUsername] = useState(''); // Состояние для логина (username)
    const [password, setPassword] = useState(''); // Состояние для пароля
    const [error, setError] = useState('');
    const [isLogin, setIsLogin] = useState(true); // Состояние для переключения между входом и регистрацией
    const navigate = useNavigate();
    const { login } = useAuth();
  
    const handleLogin = async (e) => {
      e.preventDefault();
  
      try {
        const response = await API.post('/users/login', { username, password });
        console.log('Ответ от сервера:', response.data);
      
        // Сохранение токенов
        localStorage.setItem('userId', response.data.id);
        localStorage.setItem('accessToken', response.data.token);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        console.log('Полученный токен доступа:', response.data.token);
        console.log('Полученный refresh-токен:', response.data.refreshToken);

      
        navigate(`/account/profile/${response.data.id}`);
      } catch (err) {
        console.error('Ошибка при входе:', err.response?.data || err.message);
        alert('Не удалось войти. Проверьте логин и пароль.');
      }
    };

    return (
<div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Вход в аккаунт</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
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
              if (closeModal) closeModal(); // Закрываем модальное окно (если передано)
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
