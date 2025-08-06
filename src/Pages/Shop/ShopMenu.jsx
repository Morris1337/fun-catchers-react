import React, { useState, useEffect, useContext } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { UserContext } from "../../Context/UserContext"; // Импортируем контекст
import API from '../../utils/api';
import './account.scss';

export default function Account() {
      return (
        <div className="container-account">
            {/* Кнопка теперь двигается вместе с меню */}
            <div className={`menu-container ${isOpen ? 'open' : ''}`}>
                
                <div className="block-profile-menu">
                    <ul>
                        {/* Меню для переключения аккаунтов */}
                        <li onClick={() => {navigate(`/account/profile/${localStorage.getItem('userId')}`);handleCloseMenu();}  }>Sakums</li>
                        <li onClick={() => {navigate(`/account/shopPanel`);handleCloseMenu();}}>🛍 Equpment</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Gloves</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Leg Guardion</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Headguard</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>ELBOW GUARD</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>FACE GUARD</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Wraps</li>
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Bandaz</li>
                        <li onClick={() => {navigate(`/account/settings`);handleCloseMenu();}}>Sport suit</li>
                            <li onClick={() => {navigate(`/account/settings`);handleCloseMenu();}}>Kickboxing</li>
                            <li onClick={() => {navigate(`/account/settings`);handleCloseMenu();}}>Fitness</li>
                        <li onClick={() => {navigate(`/account/fighter`);handleCloseMenu();}}>Sport farm</li>
                    </ul>
                </div>
            </div>

            <div className="block-profile-content">
                <Outlet />
            </div>
        </div>
    );
}
