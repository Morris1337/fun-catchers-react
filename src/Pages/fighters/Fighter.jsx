import React from 'react';
import FighterCard from './FighterCard/FighterCard'
import { FighterList } from './FighterList/FighterList';
import './fighter.scss'

export default function Fighter() {
  // Группируем спортсменов по категориям
  const groupedFighters = FighterList.reduce((acc, fighter) => {
    if (!acc[fighter.category]) {
      acc[fighter.category] = [];
    }
    acc[fighter.category].push(fighter);
    return acc;
  }, {});

  return (
    <div style={{ padding: '20px' }}>
      <div>
        <h2>Sportisti</h2>
      </div>
      {/* Отображаем группы по категориям */}
      {Object.entries(groupedFighters).map(([category, fighters]) => (
        <div key={category} className='fighter-category-block'>
          {/* Название категории */}
          <h3 style={{ marginBottom: '10px', borderBottom: '1px solid #ccc' }}>
            {category}
          </h3>
          {/* Карточки спортсменов */}
          <div className='fighter-card-block'>
            {fighters.map((fighter, index) => (
              <FighterCard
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
  );
}
