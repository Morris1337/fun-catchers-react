import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './profile.scss';

export default function Profile() {
  const { id } = useParams(); // Получаем ID из URL
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log('Запрашиваем ID:', id);
        const response = await axios.get(`http://localhost:3001/api/users/${id}`);
        setProfileData(response.data);
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error);
      }
    };

    if (id) fetchProfile();
  }, [id]);

  if (!profileData) {
    return <div>Загрузка...</div>;
  }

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
            <p>Date: {profileData.date}</p>
            {/* <p>Age: 25</p> */}
          </div>
          <p>Weight: {profileData.weight}</p>
          <p>Category: Fighter</p>
          <p>ID: {id}</p>
          <p></p>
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
              <span>Wins</span>
              <h4>10</h4>
            </div>
            <div>
              <span>Losses</span>
              <h4>5</h4>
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
