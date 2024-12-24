import React, { useState, useEffect } from "react";
import axios from "axios";
import "./settings.scss";
import API from "../../../utils/api";

export default function Settings() {
    const [profileData, setProfileData] = useState({
        vards: "",
        uzvards: "",
        dzimsanasDatums: "",
        macibuDarbaVieta: "",
        talrunis: "",
        dzimums: "",
        svars: "",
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
        const token = localStorage.getItem("token");
        const response = await API.get("http://localhost:3001/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
  
        console.log("Полученные данные профиля:", response.data);
  
        // Убедитесь, что nodarbibas - это массив
        setProfileData({ ...response.data, nodarbibas: response.data.nodarbibas || [] });
      } catch (err) {
        console.error("Ошибка при загрузке профиля:", err);
      }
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
      const token = localStorage.getItem("token");
  
      // Форматируем данные для сервера
      if (profileData.birth_date) {
        profileData.birth_date = new Date(profileData.birth_date).toISOString().split('T')[0];
    }
  
    const serverData = {
        first_name: profileData.vards,
        last_name: profileData.uzvards,
        birth_date: profileData.dzimsanasDatums,
        macibu_darba_vieta: profileData.macibuDarbaVieta,
        phone: profileData.talrunis,
        gender: profileData.dzimums,
        weight: profileData.svars,
        nodarbibas: profileData.nodarbibas,
      };
  
      console.log("Отправка данных на сервер:", serverData);
  
      await API.put("http://localhost:3001/api/users/profile", serverData, {
        headers: { Authorization: `Bearer ${token}` },
      });
  
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Ошибка при сохранении данных:", err);
      alert("Не удалось сохранить изменения.");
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
          name="vards"
          value={profileData.vards}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Uzvards</label>
        <input
          type="text"
          name="uzvards"
          value={profileData.uzvards}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Dzimšanas datums</label>
        <input
          type="date"
          name="dzimsanasDatums"
          value={profileData.dzimsanasDatums}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Mācību/darba vieta</label>
        <input
          type="text"
          name="macibuDarbaVieta"
          value={profileData.macibuDarbaVieta}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Talrunis</label>
        <input
          type="text"
          name="talrunis"
          value={profileData.talrunis}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Dzimums</label>
        <input
          type="text"
          name="dzimums"
          value={profileData.dzimums}
          onChange={handleChange}
        />
      </div>
      <div>
        <label>Svars</label>
        <input
          type="text"
          name="svars"
          value={profileData.svars}
          onChange={handleChange}
        />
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
                    checked={profileData.nodarbibas?.includes(option) || false}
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
