import React from 'react';
import FighterCard from './FighterCard/FighterCard'
import { FighterList } from './FighterList/FighterList';
import './fighter.scss'

export default function Fighter() {

      // Порядок сортировки категорий
  const categoriesOrder = [
    'Pieagušie 19+',
    'Juniori 16-18 gadi',
    'Vecākie kadeti 13-15 gadi',
    'Jaunākie kadeti 10-12 gadi',
    'Bērni 7-9 gadi',
    "Jaunākie sportisti",
    'Неопределено',
  ];

  // Сортируем список бойцов
  const sortedFighters = FighterList.sort((a, b) => {
    return (
      categoriesOrder.indexOf(a.category) - categoriesOrder.indexOf(b.category)
    );
  });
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
      {Object.entries(groupedFighters).map(([category, fighters, discipline]) => (
        <div key={category} className='fighter-category-block'>
          {/* Название категории */}
          <h3>
            {category}
          </h3>
          <hr className='line-for-fighter'/>
          {/* Карточки спортсменов */}
          <div className='fighter-card-block'>
            {fighters.map((fighter, index) => (
              <FighterCard
                key={index}
                img={fighter.img}
                fighter={fighter.fighter}
                discipline={fighter.discipline}
                // category={fighter.category}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
