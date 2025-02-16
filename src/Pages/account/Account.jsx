import React, { useState, useEffect, useContext } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { UserContext } from "../../Context/UserContext"; // Импортируем контекст
import API from '../../utils/api';
import './account.scss';

export default function Account() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const [userRole, setUserRole] = useState('');
    const [linkedAccounts, setLinkedAccounts] = useState([]);
    const [showSwitchMenu, setShowSwitchMenu] = useState(false);
    const [childUsername, setChildUsername] = useState('');
    const [childPassword, setChildPassword] = useState('');
    const { switchUser } = useContext(UserContext);
    const { user, setUser } = useContext(UserContext); // Контекст пользователя
    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    const handleCloseMenu = () => {
        setIsOpen(false);
    };

    useEffect(() => {
        // const role = localStorage.getItem('role');
        // setUserRole(user?.role || 'user');
        // setUserRole(role || 'user');
        const role = localStorage.getItem('role');
        setUserRole(role || 'user'); // Считываем роль из локального хранилища
    }, [user]);

    useEffect(() => {
        const cachedAccounts = localStorage.getItem('linkedAccounts');
        if (cachedAccounts) {
            setLinkedAccounts(JSON.parse(cachedAccounts));
        } else {
            fetchLinkedAccounts();
        }
    }, []);


const handleSwitchAccount = async (newUserId, newRole) => {
    try {
        const response = await API.post("/users/switch-account", { userId: newUserId });

        if (response.status === 200) {
            switchUser(newUserId, newRole);
            window.location.reload(); // 💡 Мгновенно обновляем страницу
            // Сохраняем данные нового аккаунта
            localStorage.setItem('userId', newUserId);
            localStorage.setItem('role', newRole);
            
            // Вызываем обновление профиля вручную
            navigate(`/account/profile/${newUserId}`);
        }
    } catch (error) {
        console.error("Ошибка переключения аккаунта:", error);
    }
};

    // console.log(localStorage.getItem('role'));

    const handleLinkAccount = async () => {
        if (!childUsername || !childPassword) {
          alert('Введите логин и пароль для привязки аккаунта.');
          return;
        }
    
        try {
          const response = await API.post('/users/link-account', { childUsername, childPassword });
          setChildUsername('');
          setChildPassword('');
          fetchLinkedAccounts();
          alert('Аккаунт успешно привязан!');
        } catch (error) {
          console.error('Ошибка привязки аккаунта:', error);
        }
      };
      

      const switchAccount = async (accountId) => {
        try {
          const response = await API.post('/users/switch-account', { accountId }, {
            headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          });
    
          const { accessToken, role } = response.data;
    
          // Обновление контекста и локального хранилища
          setUserRole(role);
          switchUser(accountId, role);
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('userId', accountId);
          localStorage.setItem('role', role);
    
          navigate(`/account/profile/${accountId}`);
        } catch (error) {
          console.error('Ошибка переключения аккаунта:', error);
          alert('Не удалось переключить аккаунт.');
        }
      };        
      useEffect(() => {
        const role = localStorage.getItem('role');
        setUserRole(role || 'user');  // Теперь меню обновится при смене роли
    }, []);  // Следим за изменением user, чтобы обновлять меню
    
    const fetchLinkedAccounts = async () => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
          console.error('❌ Ошибка: accessToken отсутствует');
          return;
        }
    
        try {
          const response = await API.get('/users/linked-accounts', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          setLinkedAccounts(response.data);
          localStorage.setItem('linkedAccounts', JSON.stringify(response.data));
        } catch (error) {
          console.error('Ошибка загрузки аккаунтов:', error);
        }
      };

     // const handleLogout = () => {
    //     localStorage.removeItem('accessToken');
    //     localStorage.removeItem('userId');
    //     localStorage.removeItem('role');
    //     navigate('/');
    // };

    const handleLogout = () => {
        localStorage.clear();
        setUser(null);
        navigate('/');
        handleCloseMenu()
      };
      

      return (
        <div className="container-account">
            {/* Кнопка теперь двигается вместе с меню */}
            <div className={`menu-container ${isOpen ? 'open' : ''}`}>
                <button className="button-account-menu" onClick={handleToggle}>
                    {isOpen ? '⨉' : '📒'}
                </button>

                <div className="block-profile-menu">
                    <ul>
                        <li onClick={() => {navigate(`/account/profile/${localStorage.getItem('userId')}`);handleCloseMenu();}}>Profils</li>
                        {['superadmin', 'admin', 'coach', 'moderator'].includes(userRole) && (
                            <li onClick={() => {navigate(`/account/createActivity`);handleCloseMenu();}}>Izveidot aktivitāti</li>
                        )}
                        {['superadmin', 'admin'].includes(userRole) && (
                            <li onClick={() => {navigate(`/account/AdminPanel`);handleCloseMenu();}}>Admin panelis</li>
                        )}
                        <li onClick={() => {navigate(`/account/Activities`);handleCloseMenu();}}>Aktivitātes</li>
                        <li onClick={() => {navigate(`/account/settings`);handleCloseMenu();}}>Iestatījumi</li>
                        <li onClick={() => {navigate(`/account/fighter`);handleCloseMenu();}}>Klubu biedri</li>
                        <li onClick={handleLogout} className="logout">Iziet</li>
                    </ul>
                </div>
            </div>

            <div className="block-profile-content">
                <Outlet />
            </div>
        </div>
    );
}
