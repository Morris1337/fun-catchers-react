import React, { useState, useEffect, useContext } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { UserContext } from "../../Context/UserContext"; // Импортируем контекст
import API from '../../utils/api';
import './account.scss';

export default function Account() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    // const [userRole, setUserRole] = useState('');
    const [linkedAccounts, setLinkedAccounts] = useState([]);
    const [showAccountList, setShowAccountList] = useState(false); // 🔹 Управление списком аккаунтов
    const [showAddAccount, setShowAddAccount] = useState(false); // 🔹 Управление формой
    const [childUsername, setChildUsername] = useState('');
    const [childPassword, setChildPassword] = useState('');
    const [isTrainerMenuOpen, setIsTrainerMenuOpen] = useState(false);
    const [isAktivitiesMenuOpen, setIsAktivitiesMenuOpen] = useState(false);
    const [userRole, setUserRole] = useState('user');
    const { switchUser } = useContext(UserContext);
    const { user, setUser } = useContext(UserContext); // Контекст пользователя
    const location = useLocation();

    const basePermissions = {
        user: ['view_profile'],
        guest: []
    };
    
    const rolePermissions = {};

    // 🔹 Определяем базовые роли сначала
    rolePermissions.maratons = [...basePermissions.user, 'view_maratons_panel'];
    rolePermissions.coach = [...rolePermissions.maratons, 'manage_activities', 'view_trainer_panel'];
    rolePermissions.moderator = [...basePermissions.user, 'moderate_content', 'view_trainer_panel'];
    rolePermissions.admin = [...rolePermissions.coach, 'manage_users', 'view_admin_panel', 'moderate_content'];
    rolePermissions.superadmin = [...rolePermissions.admin, 'manage_roles'];

    // 🔹 Дополнительные роли (из extra_roles)
        const extraRolePermissions = {
            marathon_user: ['view_maratons_panel'] // ✅ Добавляем доступ к марафонам
        };
    
    // ✅ Теперь `rolePermissions` создается корректно и нет ошибки доступа

    const can = (permission) => rolePermissions[userRole]?.includes(permission);
    const userExtraRoles = user?.extra_roles || [];
    console.log("🔍 userExtraRoles:", userExtraRoles);
    

    
    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    const handleCloseMenu = () => {
        setIsOpen(false);
    };

    const toggleTrainerMenu = () => {
        setIsTrainerMenuOpen(!isTrainerMenuOpen);
    };

    const toggleActivitiesMenu = () => {
        setIsAktivitiesMenuOpen(!isAktivitiesMenuOpen);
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
    useEffect(() => {
        setIsTrainerMenuOpen(false); // Закрываем подменю при смене маршрута
    }, [location.pathname]); // Запускается при каждом изменении пути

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
        fetchLinkedAccounts();
    }, []);  // Следим за изменением user, чтобы обновлять меню
    
    const fetchLinkedAccounts = async () => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
          console.error('❌ Ошибка: accessToken отсутствует');
          return;
        }
    
        try {
          const response = await API.get('/users/linked-accounts', {
            headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
          });
          setLinkedAccounts(response.data);
          localStorage.setItem('linkedAccounts', JSON.stringify(response.data));
        } catch (error) {
          console.error('Ошибка загрузки аккаунтов:', error);
        }
      };

// ✅ Перемещаем handleSwitchAccount выше, чтобы оно было определено до его вызова
const handleSwitchAccount = async (accountId) => {
    handleCloseMenu(); // ✅ Закрываем меню после выбора аккаунта
    if (!accountId) {
        console.error('❌ Ошибка: `accountId` отсутствует.');
        return;
    }

    try {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            console.error('❌ Ошибка: accessToken отсутствует.');
            alert('Ошибка: необходимо заново авторизоваться.');
            return;
        }

        // console.log(`🔄 Переключение на аккаунт ID: ${accountId}`);

        const response = await API.post('/users/switch-account', { accountId }, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        // console.log('✅ Успешное переключение:', response.data);

        const { accessToken: newAccessToken, role, username } = response.data;

        localStorage.setItem('accessToken', newAccessToken);
        localStorage.setItem('userId', accountId);
        localStorage.setItem('role', role);
        localStorage.setItem('username', username);

        switchUser(accountId, role, newAccessToken, username);

        // ✅ Важно! После переключения загрузи профиль нового пользователя
        const userProfileResponse = await API.get('/users/profile', {
            headers: { Authorization: `Bearer ${newAccessToken}` },
        });

        setUser(userProfileResponse.data);
        localStorage.setItem('user', JSON.stringify(userProfileResponse.data));

        fetchLinkedAccounts();
        navigate(`/account/profile/${accountId}`);
    } catch (error) {
        console.error('Ошибка переключения аккаунта:', error);
        alert('Не удалось переключить аккаунт.');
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
      
      const handleLinkAccount = async () => {
        if (!childUsername || !childPassword) {
          alert('Введите логин и пароль для привязки аккаунта.');
          return;
        }
    
        try {
            const response = await API.post('/users/link-account', { childUsername, childPassword }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });          
            setChildUsername('');
            setChildPassword('');
            fetchLinkedAccounts();
            alert('Аккаунт успешно привязан!');
            setShowAddAccount(false); // 🔹 Скрываем форму после добавления 
            } catch (error) {
            console.error('Ошибка привязки аккаунта:', error);
            }
      };

    const handleUnlinkAccount = async (accountId) => {
        try {
            await API.post('/users/unlink-account', { accountId }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });

            setLinkedAccounts(prev => prev.filter(acc => acc.id !== accountId));
            alert('Аккаунт отвязан.');
        } catch (error) {
            console.error('Ошибка отвязки аккаунта:', error);
        }
    };

        // ✅ Обработчик клика по заголовку "Переключение аккаунтов"
        const toggleAccountList = () => {
            setShowAccountList(!showAccountList);
            if (!showAccountList) {
                setShowAddAccount(false); // ✅ Если список закрывается, прячем форму
            }
        };

        useEffect(() => {
            const fetchUserData = async () => {
                try {
                    const response = await API.get('/users/profile', {
                        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                    });
                    // console.log("🔍 [DEBUG] Получен пользователь:", response.data);

                    setUser(response.data); // ✅ Теперь `extra_roles` обновится
                    localStorage.setItem('user', JSON.stringify(response.data));

                } catch (error) {
                    console.error('Ошибка загрузки профиля:', error);
                }
            };
        
            fetchUserData();
        }, [userRole]);
        // console.log("🔍 user.extra_roles:", user?.extra_roles);

      return (
        <div className="container-account">
            {/* Кнопка теперь двигается вместе с меню */}
            <div className={`menu-container ${isOpen ? 'open' : ''}`}>
                <button className="button-account-menu" onClick={handleToggle}>
                    {isOpen ? '⨉' : '📒'}
                </button>

                <div className="block-profile-menu">
                    <ul>
                        {/* Меню для переключения аккаунтов */}
                        <li>
                            {/* Заголовок с кнопкой скрытия списка аккаунтов */}
                            <div className="account-switch-header" onClick={() => toggleAccountList(!showAccountList)}>
                                <h3>🔄 Profilu pārslēgšana</h3>
                            </div>

                {/* Список аккаунтов (скрывается/показывается) */}
                {/* {showAccountList && ( */}
                    <div className={`account-switch-section ${showAccountList ? 'open' : ''}`}>
                        {linkedAccounts.map(account => (
                            <div key={account.id} className="account-item">
                                <button className="switch-button" onClick={() => handleSwitchAccount(account.id)}>
                                    🔁 {account.username}
                                </button>
                                <button className="remove-button" onClick={() => handleUnlinkAccount(account.id)}>❌</button>
                            </div>
                        ))}

                        {/* Кнопка для отображения формы добавления */}
                        <button className="add-account-button" onClick={() => setShowAddAccount(!showAddAccount)}>
                            {showAddAccount ? "➖ Скрыть" : "➕ Добавить аккаунт"}
                        </button>

                        {/* Форма ввода логина и пароля (скрыта по умолчанию) */}
                        {/* {showAddAccount && ( */}
                            <div className={`add-account-form ${showAddAccount ? 'open' : ''}`}>
                                <input type="text" value={childUsername} onChange={e => setChildUsername(e.target.value)} placeholder="Логин" />
                                <input type="password" value={childPassword} onChange={e => setChildPassword(e.target.value)} placeholder="Пароль" />
                                <button onClick={handleLinkAccount}>Pievienot profilu</button>
                            </div>
                        {/* )} */}
                    </div>
                {/* )} */}

                        </li>

                        {/* <li>
                            <input type="text" value={childUsername} onChange={e => setChildUsername(e.target.value)} placeholder="Логин" />
                            <input type="password" value={childPassword} onChange={e => setChildPassword(e.target.value)} placeholder="Пароль" />
                            <button onClick={handleLinkAccount}>Добавить аккаунт</button>
                        </li> */}
                        <li onClick={() => {navigate(`/account/profile/${localStorage.getItem('userId')}`);handleCloseMenu();}  }>Profils</li>
                            {can('view_trainer_panel') && (
                            <li onClick={toggleTrainerMenu} className="trainer-menu">Treneru kabinets</li>
                            )}
                             {can('view_trainer_panel') && (
                            <li onClick={() => {navigate(`/account/createActivity`);handleCloseMenu();}} className={`submenu-coach ${isTrainerMenuOpen ? 'open' : ''}`}>⚪️ Izveidot aktivitāti</li>
                            )}
                             {can('view_trainer_panel') && (
                            <li onClick={() => {navigate(`/account/gym`);handleCloseMenu();}} className={`submenu-coach ${isTrainerMenuOpen ? 'open' : ''}`}>⚪️ Gym</li>
                            )}
                            {can('view_maratons_panel') && (
                                <li onClick={() => navigate('/account/adminMaratons')} className={`submenu-coach ${isTrainerMenuOpen ? 'open' : ''}`}>⚪️ Admin Maratons</li>
                            )}
                        {can('view_admin_panel') && (
                        <li onClick={() => {navigate(`/account/AdminPanel`);handleCloseMenu();}}>Admin panelis</li>
                        )}
                            <li onClick={toggleActivitiesMenu} className='activities-menu'>Aktivitātes</li>
                            <li onClick={() => {navigate(`/account/Activities`);handleCloseMenu();}} className={`submenu-activities ${isAktivitiesMenuOpen ? 'open' : ''}`}>🟢 Nodarbības saraksts</li>
                            {(can('view_maratons_panel') || userExtraRoles?.includes('marathon_user')) && (
                                <li onClick={() => navigate('/account/maratons')} className={`submenu-activities ${isAktivitiesMenuOpen ? 'open' : ''}`}>🟢Maratons</li>
                            )}
                            <li className={`submenu-activities ${isAktivitiesMenuOpen ? 'open' : ''}`}>🟢 Games</li>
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
