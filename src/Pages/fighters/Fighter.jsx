import React, { useState, useEffect } from 'react';
import FighterCard from './FighterCard/FighterCard'; // Импорт вашего компонента
import './fighter.scss';

export default function Fighter() {
  const [authenticated, setAuthenticated] = useState(false);
  const [users, setUsers] = useState([]); // Данные пользователей
  const [error, setError] = useState('');

  // Проверяем аутентификацию
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    setAuthenticated(!!token); // Если токен есть, пользователь авторизован
  }, []);

  // Загружаем список пользователей
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('https://fc-server.zapto.org/api/users/', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Ошибка загрузки: ${response.status}`);
        }

        const data = await response.json();
        setUsers(data); // Сохраняем данные пользователей
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
        setError('Не удалось загрузить список пользователей.');
      }
    };

    fetchUsers();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setAuthenticated(false);
  };
  return (
    <div className="fighter-category-container">
      {!authenticated ? (
        <div>
          <p>Для доступа к информации необходимо авторизоваться.</p>
        </div>
      ) : (
        <div>
          <h2>Список зарегистрированных пользователей</h2>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          {users.length === 0 ? (
            <p>Нет зарегистрированных пользователей.</p>
          ) : (
            <div className="fighter-card-block">
              {users.map((fighter, index) => (
                <FighterCard
                  key={index}
                  id={fighter.id} // Передаем id
                  img={fighter.img}
                  fighter={fighter.username}
                  discipline={fighter.discipline}
                  activityRate={fighter.activity_rate}
                  wight={fighter.weight}
                />
                
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
