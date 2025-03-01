import React, { useState, useEffect, useContext } from "react";
import API from "../../../../utils/api"; // Используем API-клиент
import { UserContext } from "../../../../Context/UserContext"; // Контекст пользователя
import "./AthleteList.scss"; // Стили

const AthleteList = () => {
  const [athletes, setAthletes] = useState([]);
  const { user } = useContext(UserContext); // Получаем данные о пользователе
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAthletes = async () => {
      const token = localStorage.getItem("accessToken");
  
      if (!token) {
        setError("❌ Ошибка: нет токена авторизации");
        console.error("❌ Ошибка: нет токена в localStorage!");
        setLoading(false);
        return;
      }
  
      try {
        console.log("🔍 Отправляем запрос к API /users/...");
        const response = await API.get("/users/", {
          headers: { Authorization: `Bearer ${token}` },
        });
  
        console.log("✅ [DEBUG] Ответ API:", response.data);
  
        // ✅ Фильтруем пользователей по ролям
        const filteredAthletes = response.data.filter(user =>
          ["crocodile", "turtle", "frog"].includes(user.role)
        );
  
        console.log("✅ [DEBUG] Отфильтрованные пользователи:", filteredAthletes);
  
        setAthletes(filteredAthletes);
      } catch (err) {
        setError("❌ Ошибка загрузки данных");
        console.error("❌ Ошибка API:", err.response?.data || err.message);
      }
      setLoading(false);
    };
  
    fetchAthletes();
  }, []);

  if (!user || !["superadmin", "admin", "coach"].includes(user.role)) {
    return <p>🚫 У вас нет доступа к этой странице</p>;
  }

  if (loading) return <p>Загрузка...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="athlete-list">
      <h2>🏋️‍♂️ Список спортсменов</h2>
      <table>
        <thead>
          <tr>
            <th>Имя</th>
            <th>Фамилия</th>
            <th>Дата рождения</th>
            <th>Пол</th>
            <th>Вес (кг)</th>
            <th>Роль</th>
          </tr>
        </thead>
        <tbody>
          {athletes.length > 0 ? (
            athletes.map((athlete) => (
              <tr key={athlete.id}>
                <td>{athlete.first_name}</td>
                <td>{athlete.last_name}</td>
                <td>{athlete.birth_date}</td>
                <td>{athlete.gender}</td>
                <td>{athlete.weight}</td>
                <td>{athlete.role}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">❌ Спортсмены не найдены</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AthleteList;
