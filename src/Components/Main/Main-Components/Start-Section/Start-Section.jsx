import React from 'react'
import './startSection.scss'
import img1 from '../../../../img/background/image2.png'
import img2 from '../../../../img/background/image3.png'

export default function StartSection() {
  return (
    <div className='main-second-section'>
        <div className='main-second-section-background'>
            <div className='back-img-one'>
                <img src={img1} alt="" />
            </div>
            {/* <div className='back-img-two'>
                <img src={img2} alt="" />
            </div> */}
        </div>
        <div className='par-fc'>
            <div className=''>
                <h1>Klubs Fun Catchers</h1>
                <p>
                    Fun Catchers Club tika dibināts 2020. gadā
                    <br />Kluba galvenais mērķis ir piesaistīt cilvēkus (bērnus, pusaudžus un pieaugušos) 
                    <br />aktīvam dzīvesveidam.
                    <br />Mūsu uzdevums ir likt jums iemīlēt sportu.
                    <br />Laba kompānija, patīkami treneri un ērta vide palīdzēs iegrimt sporta pasaulē.
                    <br />Šobrīd mūsu klubs piedāvā nodarbības Vispārējā fiziskajā sagatavošanā, 
                    <br />Fitness, CrossFit, Spēka treniņi sporta zālē, 
                    <br />Kikbokss, Taekwondo, Bokss.
                    <br />
                    <br />Nav vecuma ierobežojumu.
                    <br />
                    <br />Tiem, kuri vēlas ne tikai staigāt sev, bet arī piedalīties sacensībās
                    <br /> un sasniegt augstus rezultātus, piedāvājam iespēju piedalīties Kikboksa turnīros, 
                    <br />Boksā, dažādos skrējienos, no 1 km līdz maratonam, kā arī dažādos spēka skrējienos.
                </p>
            </div>
        </div>
    </div>
  )
}
