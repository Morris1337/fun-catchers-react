import React from 'react'
import '../fighter.scss'

export default function FighterCard({img, fighter, category}) {
  return (
    <div className='fighter-card'>
        <div className='fighter-img'>
            <img src={img} alt="" />
        </div>
        <div className='fighter-about'>
            <h4>{fighter}</h4>
            <p>{category}</p>
            {/* <p>{}</p> */}
        </div>
    </div>
  )
}
