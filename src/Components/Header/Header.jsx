import React, {useState, useEffect} from 'react'
import FcLogo from './Logo-design_FunCatchers_2020_Agness_black-removebg-preview.png'
import './header.scss'

export default function () {
    const [isScrolled, setIsScrolled] = useState(false);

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
                    <ul className='menu'>
                        <li>Sakums</li>
                        <li>Par mums</li>
                        <li>Klubs</li>
                        <li>Medija</li>
                        <li>Kontakti</li>
                    </ul>
                </div>
                <div className='language-block'></div>
            </div>
        </div>
    </div>
  )
}
