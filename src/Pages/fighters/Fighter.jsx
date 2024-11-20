import React from 'react'
import FighterCard from './FighterCard/FighterCard'
import { FighterList } from './FighterList/FighterList'

export default function Fighter() {
    const groupedFighter = FighterList.reduce((acc, fighter) => {
        if(!acc[fighter.category]){
            acc[fighter.category] = []
        }
        acc[fighter.category].push(fighter);
        return acc;
    }, {})
  return (
    <div>
        <div>
            <h2>Sportisti</h2>
        </div>
        {Object.entries(groupedFighter).map(([category, fighters]) => (
        <div>
            <h3>{category}</h3>
            <div>
                {fighters.map((fighter, index) => (
                    <Fighter
                    key={index}
                    img={fighter.img}
                    fighter={fighter.fighter}
                    category={fighter.category}
                    />
                ))}
            </div>
        </div>
        ))}
    </div>
  )
}
