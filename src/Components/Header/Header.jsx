import React, {useState, useEffect} from 'react'
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom'
import FcLogo from './Logo-design_FunCatchers_2020_Agness_black-removebg-preview.png'
import './header.scss'
import API from '../../utils/api'
import menu from './list.svg'
import Acc from './accountLog.svg'
import AccIn from './accountIn.svg'
import Login from '../../Pages/account/LogIn/Login'

export default function () {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [openClub, setOpenClub] = useState(false);
    const [openSports, setOpenSports] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false); // Состояние аутентификации
    const [gymState, setGymState] = useState(null);
    const [isJoined, setIsJoined] = useState(false);
    

    const navigate = useNavigate();
    const location = useLocation();

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
    const toggleClub = () => {setOpenClub(!openClub)}
    const toggleSports = () => setOpenSports(!openSports);
    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    const fetchGymState = async () => {
      try {
          const response = await API.get('/activities/gym');
          setGymState(response.data);

          // Проверяем, присоединился ли текущий пользователь
          const userId = JSON.parse(atob(localStorage.getItem('accessToken').split('.')[1])).id;
          const participantsResponse = await API.get(`/activities/participants/${response.data.id}`);
          const isUserJoined = participantsResponse.data.some((participant) => participant.id === userId);
          setIsJoined(isUserJoined);
      } catch (error) {
          console.error('Ошибка при загрузке состояния зала:', error);
      }
  };

    useEffect(() => {
      // Проверяем, есть ли токен в localStorage
      const token = localStorage.getItem('accessToken');
      setIsAuthenticated(!!token); // Если токен есть, пользователь аутентифицирован
    }, [location]); // Обновляем состояние при изменении маршрута

    const handleAccountClick = () => {
      closeAllMenus(); // Закрываем меню перед выполнением логики
      if (isAuthenticated) {
        const userId = localStorage.getItem('userId'); // Получаем ID пользователя
        navigate(`/account/profile/${userId}`); // Переход в профиль
      } else {
        openModal(); // Открываем модальное окно логина
      }
    };

    const handleMenuOpen = () => {
      setIsMenuOpen(!isMenuOpen)
    }

    const closeAllMenus  = () => {
      setIsMenuOpen(false);
      setOpenClub(false); // Закрывает подменю тоже, если оно открыто
      setOpenSports(false);
    };

    useEffect(() => {
      fetchGymState();
      const handleScroll = () => {
        if (window.scrollY > 35) {
          setIsScrolled(true);
        } else {
          setIsScrolled(false);
        }
      };
  
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToElement = (id) =>{
      const element = document.getElementById(id);
      if(element){
        element.scrollIntoView({behavior: 'smooth'});
      }
      closeAllMenus();
    }

    const handleNavigation = (id) => {
      if (location.pathname !== '/') {
        // Если не на главной странице, сначала переключаемся
        navigate('/');
        // После завершения перехода вызываем прокрутку
        setTimeout(() => scrollToElement(id), 100);
      } else {
        // Если уже на главной странице, просто скроллим
        scrollToElement(id);
      }
    };

  return (
    <div className={`header ${isScrolled ? 'fixed' : ''}`}>
        <div className='header-all-blocks'>
            <div className='left-block'>
                <div className='logo'>
                    <img src={FcLogo} alt="logo-fc" />
                </div>
            </div>
            <div className='peaple-in-gym'>
              <h3>Gym: {gymState?.participants_count || 0}</h3>
            </div>
            <div className='right-block'>
                <div className='menu-block'>
                    <img 
                    className='mobile-menu-icon' 
                    src={menu} 
                    alt="" 
                    onClick={handleMenuOpen}
                    />
                    <ul className='menu-computer'>
                        <li onClick={() => handleNavigation("start")}><Link to={'/'}>Sakums</Link></li>
                        <li>Komanda
                          <ul className='submenu'>
                            <li className='sports-menu'><Link to='/komanda'>Treneri</Link></li>
                            {/* <li><Link to={'/rate'}>Sportisti</Link>
                            </li> */}
                          </ul>
                        </li>
                        {/* <li onClick={() => handleNavigation("calendar")}>Kalendars</li> */}
                        <li><Link to={'/pakalpojumi'}>Pakalpojumi</Link></li>
                        {/* <li onClick={() => handleNavigation("map")}>Karte</li> */}
                        <li id='club'>Citi
                          <ul className='submenu'>
                            <li className='sports-menu'>Spēles
                              <ul id='kik-menu' className='submenu'>
                                <li> <Link to={'/minecraft'}>Minectaft</Link></li>
                              </ul>
                            </li>
                            {/* <li><Link to={'/rate'}>Reitings</Link></li> */}
                          </ul>
                        </li>
                        <li onClick={() => handleNavigation("contact")}>Kontakti</li>
                        <li><Link to={'/fcShop'}>Veikals</Link></li>
                    </ul>
                    <ul className={`menu-mobile ${isMenuOpen ? 'open': ''}`}>
                        <div onClick={handleAccountClick} className='account-logo-mobile' style={{ cursor: 'pointer' }}>
                          <Link><img src={isAuthenticated ? AccIn : Acc} alt="" /></Link>
                        </div>
                        <li onClick={closeAllMenus}><Link to={'/'}>Sakums</Link></li>
                        <li onClick={toggleClub}
                        className={openClub ? 'open' : ''}>
                                Komanda
                                <ul id='kik-menu' className='submenu'>
                                  <li onClick={closeAllMenus}> <Link to='/komanda'>Treneri</Link></li>
                                </ul>
                            </li>
                            {/* <li onClick={closeAllMenus}>
                                <Link to="#calendar">Kalendārs</Link>
                            </li> */}
                            <li onClick={closeAllMenus}>
                               <Link to={'/pakalpojumi'}>Pakalpojumi</Link>
                            </li>
                            {/* <li onClick={closeAllMenus}>
                                <Link to="#map">Karte</Link>
                            </li> */}
                            <li 
                        id='club' 
                        onClick={toggleClub}
                        className={openClub ? 'open' : ''}
                        >
                          Citi
                            <ul className='submenu'>
                            <li 
                              className={`sports-menu ${
                                openSports ? 'open' : ''
                              }`}
                              onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSports();
                              }}
                          >
                            Spēles
                              <ul id='kik-menu' className='submenu'>
                                <li onClick={closeAllMenus}> <Link to={'/minecraft'}>Minectaft</Link></li>
                              </ul>
                            </li>
                            {/* <li><Link to={'/rate'}>Reitings</Link></li> */}
                          </ul>
                        </li>
                            <li onClick={closeAllMenus}>
                                <Link to="#contact-mobile">Kontakti</Link>
                            </li>
                            <li onClick={closeAllMenus}><Link to={'/fcShop'}>Veikals</Link></li>
                    </ul>
                </div>
                <div className='language-block'></div>
                <div className='account-logo' onClick={handleAccountClick} style={{ cursor: 'pointer' }}>
                  {/* <img src={Acc} alt="" /> */}
                  <Link><img src={isAuthenticated ? AccIn : Acc} alt="" /></Link>
                </div>
            </div>
        </div>
        {/* Модальное окно */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <Login closeModal={closeModal}/>
        </div>
      )}
    </div>
  )
}
