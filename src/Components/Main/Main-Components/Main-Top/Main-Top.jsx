import React from 'react'
import './mainTop.scss'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import kikKid1 from './img/kik-kids-1.jpg'
import kikKid2 from './img/kik-kids-2.jpg'
import kikKid3 from './img/kik-kids-3.jpg'
import team1 from './img/team-1.jpg'
import team2 from './img/team-2.jpg'
import team3 from './img/team-3.jpg'
import team4 from './img/team-4.jpg'
import team5 from './img/team-5.jpg'
import team6 from './img/team-6.jpg'

export default function MainTop() {
    const settings = {
        dots: true,                // Показывает точки навигации под слайдами
        infinite: true,            // Бесконечный цикл
        speed: 500,                // Скорость анимации
        slidesToShow: 1,           // Количество отображаемых слайдов
        slidesToScroll: 1,         // Количество слайдов при прокрутке
        autoplay: true,            // Автоматическая прокрутка
        autoplaySpeed: 3000,       // Скорость автопрокрутки в миллисекундах
      };
    
    return (
    <div className="carousel-container">
        <Slider {...settings}>
        <div >
            <img src={kikKid1} alt="Slide 1" className="carousel-image" />
            <h2>Berni</h2>
        </div>
        <div>
            <img src={kikKid2} alt="Slide 2" className="carousel-image" />
            <h2>Berni</h2>
        </div>
        <div>
            <img src={kikKid3} alt="Slide 3" className="carousel-image" />
            <h2>Berni</h2>
        </div>
        {/* Добавьте столько слайдов, сколько необходимо */}
        </Slider>
    </div>
    );
}
