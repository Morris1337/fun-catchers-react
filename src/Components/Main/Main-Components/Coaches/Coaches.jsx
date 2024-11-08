import React from 'react'
import './coaches.scss'
import iljaK from './img/IljaK.jpg'
import nastjaK from './img/NastjaK.jpg'
import VikaD from './img/VikaD.jpg'
import sashaA from './img/SashaA.jpg'

export default function Coaches() {
  return (
    <div className='coaches'>
        <div className='coach-card'>
            {/* <h4>Treneris</h4> */}
            <img src={iljaK} alt="ilja-img" />
            <h4>Iļja Kožukovskis</h4>
            {/* <button>Pierakstities</button> */}
        </div>
        <div className='coach-card'>
            {/* <h4>Treneris</h4> */}
            <img src={nastjaK} alt="nastja-img" />
            <h4>Anastasija Kožukovska</h4>
            {/* <button>Pierakstities</button> */}
        </div>
        <div className='coach-card'>
            {/* <h4>Treneris</h4> */}
            <img src={VikaD} alt="vika-img" />
            <h4>Viktorija Dangele</h4>
            {/* <button>Pierakstities</button> */}
        </div>
        <div className='coach-card'>
            {/* <h4>Treneris</h4> */}
            <img src={sashaA} alt="sasha-img" />
            <h4>Aleksandrs Anisčenko</h4>
            {/* <button>Pierakstities</button> */}
        </div>
    </div>
  )
}
