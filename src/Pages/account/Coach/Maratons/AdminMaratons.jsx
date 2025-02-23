import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API from '../../../../utils/api';

export default function AdminMaratons() {
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [streamTitle, setStreamTitle] = useState('');
    const [recordingUrl, setRecordingUrl] = useState('');
    const [recordingTitle, setRecordingTitle] = useState('');
    const [meals, setMeals] = useState({
      breakfast: [{ name: '', weight: '' }],
      lunch: [{ name: '', weight: '' }],
      dinner: [{ name: '', weight: '' }],
      snack: [{ name: '', weight: '' }], // Новый прием пищи
    });
    
  
    const handleStreamSubmit = async () => {
      try {
        await API.post('/marathons/stream', { bunny_url: youtubeUrl, title: streamTitle });
        alert('Трансляция опубликована');
        setYoutubeUrl('');
        setStreamTitle('');
      } catch (error) {
        console.error('Ошибка при публикации трансляции:', error);
      }
    };
  
    const handleRecordingSubmit = async () => {
      try {
        await API.post('/marathons/recording', { bunny_url: recordingUrl, title: recordingTitle });
        alert('Запись тренировки добавлена');
        setRecordingUrl('');
        setRecordingTitle('');
      } catch (error) {
        console.error('Ошибка при публикации записи:', error);
      }
    };
  
    const handleMealSubmit = async () => {
      try {
        const mealData = {
          id: Number(new Date().getTime()), // Преобразуем в число
          meals,
        };
    
        console.log("📌 Отправка данных на сервер:", mealData);
    
        await API.post('/marathons/meal', mealData);
    
        alert('Питание опубликовано');
        setMeals({
          breakfast: [{ name: '', weight: '' }],
          lunch: [{ name: '', weight: '' }],
          dinner: [{ name: '', weight: '' }],
          snack: [{ name: '', weight: '' }], // Полдник
        });
      } catch (error) {
        console.error('❌ Ошибка при публикации питания:', error.response?.data || error);
      }
    };
    
  
    const addMealField = (mealType) => {
      setMeals({ ...meals, [mealType]: [...meals[mealType], { name: '', weight: '' }] });
    };
  
    const updateMealField = (mealType, index, field, value) => {
      const updatedMeals = meals[mealType].map((meal, i) => (
        i === index ? { ...meal, [field]: value } : meal
      ));
      setMeals({ ...meals, [mealType]: updatedMeals });
    };
  
    return (
      <>
        <div>
          <h2>Трансляция</h2>
          <input type="text" placeholder='Название' value={streamTitle} onChange={(e) => setStreamTitle(e.target.value)} />
          <input type="text" placeholder='Ссылка на YouTube' value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} />
          <button onClick={handleStreamSubmit}>Опубликовать</button>
        </div>
        
        <div>
          <h2>Записи тренировок</h2>
          <input type="text" placeholder='Название' value={recordingTitle} onChange={(e) => setRecordingTitle(e.target.value)} />
          <input type="text" placeholder='Ссылка на запись' value={recordingUrl} onChange={(e) => setRecordingUrl(e.target.value)} />
          <button onClick={handleRecordingSubmit}>Опубликовать</button>
        </div>
        
        <div>
          <h2>Питание</h2>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => (
  <div key={mealType}>
    <h3>
      {mealType === 'breakfast' ? 'Завтрак' :
      mealType === 'lunch' ? 'Обед' :
      mealType === 'dinner' ? 'Ужин' :
      'Полдник'}
    </h3>
    {meals[mealType].map((meal, index) => (
      <div key={index}>
        <input type="text" placeholder='Блюдо' value={meal.name} onChange={(e) => updateMealField(mealType, index, 'name', e.target.value)} />
        <input type="number" placeholder='Грамм' value={meal.weight} onChange={(e) => updateMealField(mealType, index, 'weight', e.target.value)} />
      </div>
    ))}
    <button onClick={() => addMealField(mealType)}>Добавить блюдо</button>
  </div>
))}

          <button onClick={handleMealSubmit}>Опубликовать</button>
        </div>
      </>
    );
  }
  