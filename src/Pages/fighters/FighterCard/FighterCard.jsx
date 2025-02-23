import React, { useState, useEffect, useCallback } from 'react';
import API from '../../../utils/api';
import { useNavigate } from 'react-router-dom';

import '../fighter.scss';

export default function FighterCard({ img, fighter, category, discipline, activityRate, wight, id }) {
  const navigate = useNavigate();

  const handleProfileClick = () => {
    navigate(`/account/profile/${id}`); // Перенаправление на профиль пользователя
};
  
  const [openFighterInfo, setOpenFighterInfo] = useState(false);
  const [profileData, setProfileData] = useState(null);
  

  const fetchData = useCallback(async (url, setter, errorMessage) => {
    try {
      const response = await API.get(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setter(response.data);
    } catch (error) {
      console.error(errorMessage, error);
    }
  }, []);

  useEffect(() => {
    fetchData(`/users/${id}`, setProfileData, 'Ошибка при загрузке профиля:');
  }, [id, fetchData]);
  

  const handleFighterInfo = (e) => {
    e.stopPropagation(); // Останавливаем всплытие события
    setOpenFighterInfo(!openFighterInfo);
  };

  const closeFighterInfo = (e) => {
    e.stopPropagation(); // Останавливаем всплытие события
    setOpenFighterInfo(false);
  };

  return (
    <div
      className={`fighter-card ${openFighterInfo ? 'active' : ''}`}
      onClick={() => setOpenFighterInfo(true)} // Открываем окно при клике на карточку
    >
      <div className="fighter-img">
        <img
          // onClick={handleProfileClick} 
          src={profileData?.profile_picture ? `https://fc-server.zapto.org/${profileData.profile_picture}` : '/static/default-avatar.png'}
          alt="User Profile"
          className="profile-img"
        />      
      </div>
      <div className="fighter-about">
        <h4>{fighter}</h4>
        <div className={`fighter-about-more ${openFighterInfo ? 'visible' : ''}`}>
          {/* Кнопка закрытия */}
          <div className="close-btn" onClick={closeFighterInfo}>X</div>
          {/* Информация о спортсмене */}
          <div className="fighter-img">
            <img
              onClick={handleProfileClick} 
              src={profileData?.profile_picture ? `https://fc-server.zapto.org${profileData.profile_picture}` : '/static/default-avatar.png'}
              alt="User Profile"
              className="profile-img"
            />     
          </div>
          
          <div>
          <p className="fighter-weight"> {profileData?.first_name || "Nav datu"}</p>
          <p className="fighter-discipline">{discipline || "Vēl nav piedalījusies"}</p>
          <p className='fighter-activity-rate'>Reiringa skaits: {profileData?.rating || 'Нет данных'}</p>
          <p className="fighter-weight">Svara kategorija: {wight || "Nav datu"}</p>
          <p className='fighter-activity-rate'>nodarbibas: {profileData?.nodarbibas || 'Нет данных'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}