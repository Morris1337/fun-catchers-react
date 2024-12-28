import React, {useState, useEffect} from 'react'
import { Outlet, useNavigate } from 'react-router-dom';
import Profile from './profile/Profile'
import './account.scss'

export default function Account() {
    const navigate = useNavigate(); // Хук для навигации

    // Функция выхода из аккаунта
    const handleLogout = () => {
      // Удаляем токен и ID пользователя из localStorage
      console.log('Вызов handleLogout');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userId');
  
      // Перенаправляем пользователя на главную страницу
      navigate('/');
    };

      // Функция для открытия профиля
  const handleProfile = () => {
    const userId = localStorage.getItem('userId'); // Получаем ID пользователя из localStorage
    if (userId) {
      navigate(`/account/profile/${userId}`); // Переход на профиль
    } else {
      navigate('/login'); // Если ID нет, перенаправляем на логин
    }
  };

  const handleAllUsers = () => {
    const userId = localStorage.getItem('userId'); // Получаем ID пользователя из localStorage
    if (userId) {
      navigate(`/fighter`); // Переход на профиль
    } else {
      navigate('/login'); // Если ID нет, перенаправляем на логин
    }
  };

  const settings = () => {
    const userId = localStorage.getItem('userId'); // Получаем ID пользователя из localStorage
    if (userId) {
      navigate(`/account/settings`); // Переход на профиль
    } else {
      navigate('/login'); // Если ID нет, перенаправляем на логин
    }
  };

  const publikacija = () => {
    const userId = localStorage.getItem('userId'); // Получаем ID пользователя из localStorage
    if (userId) {
      navigate(`/account/publikacija`); // Переход на профиль
    } else {
      navigate('/login'); // Если ID нет, перенаправляем на логин
    }
  };

  return (
    <div className='container-account'>
        <div className='block-profile-menu'>
            <ul>
                <li onClick={handleProfile}>Profile</li>
                {/* <li onClick={publikacija}>Publikacija</li> */}
                <li>Manie activitates</li>
                <li onClick={settings}>Iestatījumi</li>
                <li onClick={handleAllUsers}>Klubu biedri</li>
                <li onClick={handleLogout} style={{ color: 'red'}}>Iziet</li>
            </ul>
        </div>
        <div className='block-profile-content'>
            <Outlet/>
        </div>
    </div>
  )
}
