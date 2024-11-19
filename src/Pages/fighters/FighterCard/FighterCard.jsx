import React from 'react'

export default function FighterCard({img, fighter, category}) {
  return (
    <div>
        <div>
            <img src={img} alt="" />
        </div>
        <div>
            <h4>{fighter}</h4>
            <p>{category}</p>
            {/* <p>{}</p> */}
        </div>
    </div>
  )
}
