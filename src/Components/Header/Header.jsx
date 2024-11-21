import React, {useState, useEffect} from 'react'
import { Link } from 'react-router-dom'
import FcLogo from './Logo-design_FunCatchers_2020_Agness_black-removebg-preview.png'
import './header.scss'
import menu from './list.svg'

export default function () {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleMenuOpen = () => {
      setIsMenuOpen(!isMenuOpen)
    }

    useEffect(() => {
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
    }

  return (
    <div className={`header ${isScrolled ? 'fixed' : ''}`}>
        <div className='header-all-blocks'>
            <div className='left-block'>
                <div className='logo'>
                    <img src={FcLogo} alt="logo-fc" />
                </div>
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
                        <li onClick={() => scrollToElement("start")}><Link to={'/'}>Sakums</Link></li>
                        <li onClick={() => scrollToElement("coaches")}>Treneri</li>
                        <li onClick={() => scrollToElement("calendar")}>Kalendars</li>
                        <li onClick={() => scrollToElement("price")}>Pakalpojumi</li>
                        <li onClick={() => scrollToElement("map")}>Karte</li>
                        <li onClick={() => scrollToElement("contact")}>Kontakti</li>
                    </ul>
                    <ul className={`menu-mobile ${isMenuOpen ? 'open': ''}`}>
                        <li onClick={() => scrollToElement("start")}>Sakums</li>
                        <li onClick={() => scrollToElement("coaches")}>Treneri</li>
                        <li onClick={() => scrollToElement("calendar")}>Kalendars</li>
                        <li onClick={() => scrollToElement("price")}>Pakalpojumi</li>
                        <li onClick={() => scrollToElement("map")}>Karte</li>
                        <li onClick={() => scrollToElement("contact-mobile")}>Kontakti</li>
                    </ul>
                </div>
                <div className='language-block'></div>
            </div>
        </div>
    </div>
  )
}
