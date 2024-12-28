import React, { useEffect, useState } from 'react';
import {Outlet, useParams, useNavigate } from 'react-router-dom';
import moment from 'moment';
import axios from 'axios';
import './profile.scss';
import API from '../../../utils/api';
import UserPostProfile from '../Publikacija/UserPost/UserPostProfile';
import Publikacija from '../Publikacija/Publikacija';

export default function Profile() {
  const { id } = useParams(); // Получаем ID из URL
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);

  const userId = id || localStorage.getItem('userId'); // Получаем ID из URL или localStorage

  useEffect(() => {
    if (!id) return;
  
    const fetchProfile = async () => {
      try {
        const response = await API.get(`/users/${id}`);
        setProfileData(response.data);
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error);
      }
    };
  
    fetchProfile();
  }, [id]);

  
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    // const role = localStorage.getItem('role');

    // Если токена нет, перенаправляем на логин
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await API.get(`http://localhost:3001/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('Profile Data:', response.data); // Проверьте, возвращаются ли данные
        setProfileData(response.data);
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error);
        navigate('/login'); // Если ошибка, перенаправляем на логин
      }
    };

    fetchProfile();
  }, [id, navigate]);

  if (!profileData) {
    return <div>Загрузка...</div>;
  }
  console.log('Profile Data:', profileData);


  return (
    <div className="profile-container">
    {/* Верхняя панель */}
    <header className="header">
      <h1>USER PROFILE</h1>
      <button className="update-btn">Update</button>
    </header>

    {/* Основной блок */}
    <div className="main-content">
      {/* Левая панель */}
      <div className="left-panel">
        <img
          src="https://via.placeholder.com/150"
          alt="User Profile"
          className="profile-img"
        />
        <div className="user-info">
          <h2>{profileData.username}</h2>
          <div className='user-info-birth'>
            <p>Vards, uzvards:{profileData.first_name} {profileData.last_name} </p>
            <p>Date: {moment(profileData.birth_date).format('DD/MM/YYYY')}</p>            
            <p>Talr:{profileData.phone}</p>
            <p>Mācību/darba vieta:{profileData.macibu_darba_vieta}</p>
          
            <p>Dzimums:{profileData.gender}</p>
            <p>Weight: {profileData.weight}</p>
            <p>Noarbibas: {profileData.nodarbibas}</p>
            <p>ID: {id}</p>
            <p></p>
          </div>
        </div>
      </div>

      {/* Правая панель */}
      <div className="right-panel">
        <div className="stats-section">
          <h3>Statistics</h3>
          <div className="stats-grid">
            <div>
              <span>Trainings</span>
              <h4>22</h4>
            </div>
            <div>
              <span>Competitions</span>
              <h4>15</h4>
            </div>
            <div>
              <span>Events</span>
              <h4>10</h4>
            </div>
          </div>
        </div>

        {/* Блок графиков */}
        <div className="charts-section">
          <h3>Progress</h3>
          <div className="chart-bar">
            <div className="bar" style={{ height: "70%" }}>
              <span>Jan</span>
            </div>
            <div className="bar" style={{ height: "80%" }}>
              <span>Feb</span>
            </div>
            <div className="bar" style={{ height: "90%" }}>
              <span>Mar</span>
            </div>
            <div className="bar" style={{ height: "60%" }}>
              <span>Apr</span>
            </div>
          </div>
        </div>
        <div>
      {/* <Outlet/> */}
      <Publikacija/>
      <UserPostProfile userId={profileData.id}></UserPostProfile>
    </div>
      </div>
    </div>

    {/* Нижний блок */}
    <footer className="footer">
      <h3>Competition Activities</h3>
      <div className="activity-icons">
        <div>🥇</div>
        <div>🥈</div>
        <div>🥉</div>
        <div>🏅</div>
      </div>
    </footer>
  </div>
  )
}
