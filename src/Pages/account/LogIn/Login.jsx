import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios';
import './login.scss';
import { useAuth } from '../../../Context/AuthContext'; // Подключаем контекст

const Login = ({ closeModal }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        name: ''
    });

    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Отправка формы
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isLogin) {
                // Запрос на бэкенд для входа
                const response = await axios.post('http://localhost:3001/api/users/login', {
                    email: formData.username,
                    password: formData.password
                });

                 // Сохраняем токен в localStorage
                 localStorage.setItem('token', response.data.token);

                 // Сохраняем пользователя в контексте (ID и имя)
                 login(response.data.username, response.data.id);
 
                 // Переход на страницу аккаунта
                console.log('Ответ от сервера:', response.data);
                navigate(`/account/profile/${response.data.id}`);

            } else {
                // Запрос на бэкенд для регистрации
                const response = await axios.post('http://localhost:3001/api/users/register', {
                    username: formData.name,
                    email: formData.username,
                    password: formData.password
                });

                alert('Регистрация успешна! Войдите в аккаунт.');
                setIsLogin(true);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Ошибка при отправке данных');
        }
    };

  return (
    <div className="modal-overlay">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
        {!isLogin && (
            <div>
                <label>Имя</label>
                <input
                    type="text"
                    name="name"
                    placeholder="Введите имя"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />
            </div>
        )}
            <div>
                <label>Логин</label> 
                <input
                    type="text"
                    name="username"
                    placeholder="Введите логин"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />
            </div>
            <div>
                <label>Пароль</label>
                <input
                    type="password"
                    name="password"
                    placeholder="Введите пароль"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />
            </div>
            <button type="submit">{isLogin ? 'Войти' : 'Зарегистрироваться'}</button>
        </form>
        <p>
          {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          <button
            onClick={() => {
                if (closeModal) closeModal(); // Закрываем модальное окно (если передано)
                navigate('/register'); // Переход на страницу регистрации
            }}
            style={{ color: 'blue', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            {isLogin ? ' Зарегистрироваться' : ' Войти'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
