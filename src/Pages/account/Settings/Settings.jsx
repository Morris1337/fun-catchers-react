import React, { useState, useEffect } from "react";
import axios from "axios";
import "./settings.scss";
import API from "../../../utils/api";

export default function Settings() {
  const [profileData, setProfileData] = useState({
    first_name: "",
    last_name: "",
    birth_date: "",
    macibu_darba_vieta: "",
    phone: "",
    gender: "",
    weight: "",
    nodarbibas: [], // Убедитесь, что это поле существует
  });
      
  const [isModalOpen, setIsModalOpen] = useState(false); // Состояние модального окна
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const options = ["Kick-boxing", "Boxing", "Taekwondo"];

  // Загрузка данных профиля
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get('/users/profile');
        const data = response.data;
        console.log('Ответ от API:', data.nodarbibas);
    
        // Убедитесь, что nodarbibas всегда массив
        data.nodarbibas = Array.isArray(data.nodarbibas) ? data.nodarbibas : [];
        setProfileData(data);
      } catch (err) {
        console.error('Ошибка при загрузке профиля:', err);
      }
      console.log('Данные профиля на фронтенде:', profileData.nodarbibas);
    };
    fetchProfile();
  }, []);


  // Обновление состояния при изменении полей формы
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData({ ...profileData, [name]: value });
  };
  
  // Обработка изменения чекбоксов
  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    const updatedNodarbibas = checked
      ? [...profileData.nodarbibas, value]
      : profileData.nodarbibas.filter((item) => item !== value);
    setProfileData({ ...profileData, nodarbibas: updatedNodarbibas });
  };
  

  // Сохранение изменений
  const handleSaveChanges = async () => {
    try {
      await API.put('/users/profile', profileData);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Ошибка при сохранении данных:', err);
      alert('Не удалось сохранить изменения.');
    }
  };
  
  const updateWeight = async () => {
      try {
          await API.post('/users/record-weight', {
              userId: profileData.id,
              weight: profileData.weight,
          });
          alert('Вес успешно обновлен');
      } catch (err) {
          console.error('Ошибка при обновлении веса:', err);
      }
  };

  return (
    <div className="settings-container">
      {error && <p style={{ color: "red" }}>{error}</p>}
      {successMessage && <p style={{ color: "green" }}>{successMessage}</p>}
      <div>
        <label>Vards</label>
        <input
          type="text"
          name="first_name"
          value={profileData.first_name}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Uzvards</label>
        <input
          type="text"
          name="last_name"
          value={profileData.last_name}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Dzimšanas datums</label>
        <input
          type="date"
          name="birth_date"
          value={profileData.birth_date}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Mācību/darba vieta</label>
        <input
          type="text"
          name="macibu_darba_vieta"
          value={profileData.macibu_darba_vieta}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Talrunis</label>
        <input
          type="text"
          name="phone"
          value={profileData.phone}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Dzimums</label>
        <select
          type="text"
          name="gender"
          value={profileData.gender}
          onChange={handleChange}
        >
          <option value="">Выберите пол</option>
          <option value="Virietis">Virietis</option>
          <option value="Sieviete">Sieviete</option>
        </select>
      </div>
      <div>
        {/* <label>Svars</label>
        <input
          type="text"
          name="weight"
          value={profileData.weight}
          onChange={handleChange}
        /> */}
        <label>Сохранить новый вес:</label>
        <input
            type="text"
            name="weight"
            value={profileData.weight}
            onChange={handleChange}
        />
        <button onClick={updateWeight}>Обновить вес</button>
      </div>
      <div>
        <label>Nodarbibas</label>
        <button onClick={() => setIsModalOpen(true)}>Izvēlēties</button>
        {isModalOpen && (
          <div className="modal">
            <div className="modal-content">
              <h3>Izvēlieties nodarbības</h3>
              {options.map((option) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    value={option}
                    checked={profileData.nodarbibas.includes(option)}
                    onChange={handleCheckboxChange}
                  />
                  {option}
                </label>
              ))}
              <button onClick={() => setIsModalOpen(false)}>Закрыть</button>
            </div>
          </div>
        )}
      </div>
      <button onClick={handleSaveChanges}>Сохранить изменения</button>
    </div>
  );
}
