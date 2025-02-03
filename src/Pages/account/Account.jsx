import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import './account.scss';

export default function Account() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const [userRole, setUserRole] = useState('');

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    useEffect(() => {
      const role = localStorage.getItem('role');
      setUserRole(role || 'user');
  }, [localStorage.getItem('role')]);
  

    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('role');
        navigate('/');
    };

    console.log(localStorage.getItem('role'));


    return (
        <div className="container-account">
            <button className='button-account-menu' onClick={handleToggle}>{isOpen ? 'close' : 'open'}</button>
            {isOpen &&(
                <div className="block-profile-menu">
                <ul>
                <li onClick={() => {
                    const userId = localStorage.getItem('userId');
                    if (userId) {
                        navigate(`/account/profile/${userId}`); // Переход с userId
                    } else {
                        alert('User ID not found. Please log in again.');
                        navigate('/login');
                    }
                }}>Profile</li>
                    {['admin', 'coach', 'moderator'].includes(userRole) && (
                        <li onClick={() => navigate(`/account/createActivity`)}>Create Activity</li>
                    )}
                    {userRole === 'admin' && (
                        <li onClick={() => navigate(`/account/AdminPanel`)}>Admin Panel</li>
                    )}

                    <li onClick={() => navigate(`/account/Activities`)}>Activities</li>
                    <li onClick={() => navigate(`/account/settings`)}>Settings</li>
                    <li onClick={() => navigate(`/account/fighter`)}>Klubu biedri</li>
                    <li onClick={handleLogout} style={{ color: 'red' }}>Logout</li>
                </ul>
            </div>
            )}
            <div className="block-profile-content">
                <Outlet />
            </div>
        </div>
    );
}
