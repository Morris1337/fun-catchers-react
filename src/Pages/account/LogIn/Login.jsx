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
        const { token, role, id } = response.data;

        if (!token) {
          console.warn("⚠️ Сервер не отправил accessToken, но продолжаем...");
        }
        
        localStorage.setItem('accessToken', token);
        localStorage.setItem('userId', id);
        localStorage.setItem('role', role);

        navigate(`/account/profile/${id}`);
        closeModal();
    } catch (err) {
        console.error('Ошибка при входе:', err.response?.data || err.message);
        alert('Не удалось войти. Проверьте логин и пароль.');
    }
};

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Ieeja kontā</h2>
        <form onSubmit={handleLogin}>
          <div>
            <label>Lietotājvārds</label>
            <input
              type="text"
              placeholder="Введите логин"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Parole</label>
            <input
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit">Ielogoties</button>
        </form>
        <p>Es aizmirsu savu paroli!{" "}
          <button
            onClick={() => {
              if (closeModal) closeModal(); // Закрываем модальное окно
              navigate('/forgotPassword'); // Переход на страницу восстановления пароля
            }}
            style={{ color: 'blue', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            Atjaunot paroli
          </button>
        </p>
        <p>
        Nav konta?{" "}
          <button
            onClick={() => {
              if (closeModal) closeModal(); // Закрываем модальное окно
              navigate('/register'); // Переход на страницу регистрации
            }}
            style={{ color: 'blue', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            Reģistrēties
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;