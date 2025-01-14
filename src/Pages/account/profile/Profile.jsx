import {Chart as ChartJS, LineElement, BarElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend, TimeScale } from "chart.js";
import { Bar } from "react-chartjs-2";
import 'chartjs-adapter-date-fns';
import ChangeMeasurements from "./ChangeMeasurements";
import React,{ useEffect, useState } from 'react';
import Modal from 'react-modal'
import { Line } from "react-chartjs-2"; // Для графика
import {Outlet, useParams, useNavigate } from 'react-router-dom';
import moment from 'moment';
import axios from 'axios';
import './profile.scss';
import API from '../../../utils/api';
import UserPostProfile from '../Publikacija/UserPost/UserPostProfile';
import Publikacija from '../Publikacija/Publikacija';

export default function Profile() {
  ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend, BarElement, TimeScale);
  const { id } = useParams(); // Получаем ID из URL
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [weightHistory, setWeightHistory] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openModalUpdate, setOpenModalOpen] = useState (false)
  const [bodyMeasurementsHistory, setBodyMeasurementsHistory] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const userId = id || localStorage.getItem('userId'); // Получаем ID из URL или localStorage

  useEffect(() => {
    if (!id) return;
  
    const fetchProfile = async () => {
      try {
        const response = await API.get(`/users/${id}`);
        setProfileData(response.data);
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error);
      }
    };
  
    fetchProfile();
  }, [id]);

useEffect(() => {
    const fetchNotifications = async () => {
        try {
            const response = await API.get('/users/profile', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setNotifications(response.data.notifications || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    fetchNotifications();
}, []);

  
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    // const role = localStorage.getItem('role');

    // Если токена нет, перенаправляем на логин
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await API.get(`/users/${profileData.id}`);
        setProfileData(response.data); // Устанавливаем обновленные данные профиля
      } catch (err) {
        console.error('Ошибка при загрузке профиля:', err);
      }
    };
  
    fetchProfile();
  }, [id, navigate]);

  useEffect(() => {
    const fetchStatistics = async () => {
        try {
            const response = await API.get('/activities/statistics', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setStatistics(response.data);
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    };

    fetchStatistics();
}, []);

useEffect(() => {
  const fetchMonthlyStats = async () => {
      try {
          const response = await API.get('/activities/statistics/monthly', {
              headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
          });
          setMonthlyStats(response.data);
      } catch (error) {
          console.error('Ошибка загрузки статистики по месяцам:', error);
      }
  };

  fetchMonthlyStats();
}, []); 

const formattedStats = {
  labels: monthlyStats.map(stat => stat.month.trim()), // Убираем пробелы из названий месяцев
  datasets: [
      {
          label: 'Активности',
          data: monthlyStats.map(stat => parseInt(stat.activity_count, 10)),
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
      },
  ],
};

  const fetchBodyMeasurementsHistory = async () => {
    try {
      console.log("Запрос истории замеров для пользователя:", profileData.id);
      const response = await API.get(`/users/${profileData.id}/body-measurements-history`);
      console.log("Ответ от API (история замеров):", response.data);
      setBodyMeasurementsHistory(response.data);
    } catch (error) {
      console.error("Ошибка при загрузке истории замеров:", error);
    }
  };
  
// Fetch profile data after weight update
const updateWeight = async () => {
  try {
    await API.post('/users/record-weight', {
      userId: profileData.id,
      weight: profileData.weight,
    });

    const updatedProfile = await API.get(`/users/${profileData.id}`);
    setProfileData(updatedProfile.data);
  } catch (error) {
    console.error('Ошибка обновления веса:', error);
  }
};



  useEffect(() => {
    if (profileData?.id) {
      fetchWeightHistory();
      fetchBodyMeasurementsHistory();
    }
  }, [profileData?.id]);
  

  if (!profileData) {
    return <div>Загрузка...</div>;
  }
  console.log('Profile Data:', profileData);

  const fetchWeightHistory = async () => {
      try {
          const response = await API.get(`/users/${profileData.id}/weight-history`);
          setWeightHistory(response.data);
      } catch (error) {
          console.error('Ошибка при загрузке истории веса:', error);
      }
  };

const fetchMeasurements = async () => {
    try {
        const response = await API.get(`/users/${profileData.id}/body-measurements`);
        setMeasurements(response.data);
    } catch (error) {
        console.error('Ошибка при загрузке замеров:', error);
    }
};

const saveMeasurements = async (newMeasurements) => {
    try {
        const response = await API.post('/users/update-body-measurements', {
            userId: profileData.id,
            measurements: newMeasurements,
        });
        setMeasurements(response.data.bodyMeasurements);
    } catch (error) {
        console.error('Ошибка при сохранении замеров:', error);
    }
};

const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

const formattedData = bodyMeasurementsHistory.flatMap(measurementSet =>
  measurementSet.map(measurement => ({
    date: new Date(measurement.date).toLocaleDateString(),
    type: measurement.type,
    value: measurement.value
  }))
);

const datasets = bodyMeasurementsHistory.flat().reduce((acc, curr) => {
  const { type, date, value } = curr;

  if (!acc[type]) {
    acc[type] = {
      label: type,
      data: [],
      borderColor: getRandomColor(),
      fill: false,
    };
  }

  acc[type].data.push({ x: new Date(date), y: parseFloat(value) });
  return acc;
}, {});

// Преобразуем объект в массив для использования в диаграмме
const chartDatasets = Object.values(datasets);



const fetchMeasurementsHistory = async () => {
  try {
      const response = await API.get(`/users/${profileData.id}/body-measurements-history`);
      setMeasurements(response.data);
  } catch (error) {
      console.error('Ошибка при загрузке истории замеров:', error);
  }
};

const saveWeight = async (profileData) => {
  try {
    if (!profileData.weight) {
      alert('Вес не указан.');
      return;
    }

    console.log('Сохранение веса:', profileData.weight);

    await API.post('/users/record-weight', {
      userId: profileData.id,
      weight: profileData.weight,
    });

    console.log('Вес успешно обновлен');
    alert('Вес успешно сохранен!');
  } catch (err) {
    console.error('Ошибка при сохранении веса:', err);
    alert('Не удалось сохранить вес.');
  }
};

// Fetch body measurements history after saving measurements
const saveBodyMeasurements = async () => {
  try {
    if (!profileData.body_measurements || profileData.body_measurements.length === 0) {
      alert('Нет данных для замеров.');
      return;
    }

    console.log('Сохранение замеров тела:', profileData.body_measurements);

    await API.post('/users/record-body-measurements', {
      userId: profileData.id,
      measurements: profileData.body_measurements,
    });

    // Re-fetch body measurements history for the chart
    const updatedHistory = await API.get(`/users/${profileData.id}/body-measurements-history`);
    setBodyMeasurementsHistory(updatedHistory.data);

    alert('Замеры успешно сохранены!');
  } catch (err) {
    console.error('Ошибка при сохранении замеров:', err);
    alert('Не удалось сохранить замеры.');
  }
};

const saveChanges = async () => {
  try {
    // Сохранение замеров
    if (profileData.body_measurements.length > 0) {
      const response = await API.post("/users/record-body-measurements", {
        userId: profileData.id,
        measurements: profileData.body_measurements,
      });

      // Синхронизация с Profile.jsx
      setProfileData((prev) => ({
        ...prev,
        body_measurements: response.data.measurements,
      }));
    }

    alert("Изменения успешно сохранены!");
    closeModal();
  } catch (error) {
    console.error("Ошибка при сохранении данных:", error);
    alert("Не удалось сохранить изменения.");
  }
};

const handleAvatarDelete = async () => {
  try {
      await API.delete('/users/delete-avatar');
      alert('Аватарка успешно удалена');
      setProfileData({ ...profileData, profile_picture: null });
  } catch (error) {
      console.error('Ошибка при удалении аватарки:', error);
      alert('Не удалось удалить аватарку');
  }
};

const handleAvatarUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('avatar', file);

  try {
      const response = await API.post('/users/upload-avatar', formData, {
          headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
      });
      alert('Аватарка успешно обновлена');
      setProfileData({ ...profileData, profile_picture: response.data.avatarUrl });
  } catch (error) {
      console.error('Ошибка при загрузке аватарки:', error);
      alert(error.response?.data?.message || 'Не удалось загрузить аватарку');
  }
};




  const openModal = () => {
      fetchWeightHistory();
      fetchMeasurements();
      setIsModalOpen(true);
  };

  const closeModal = () => {
      setIsModalOpen(false);
  };

  const senModalUpdate = () => {
    setOpenModalOpen(true);
  }

  const closeModalUpdate = () => {
    setOpenModalOpen(false);
  }
  console.log("Данные для диаграммы:", bodyMeasurementsHistory);

  return (
    <div key={profileData.id} className="profile-container">
      <div className="notifications-section">
        <h3>Notifications</h3>
        <ul>
            {notifications.map((notification, index) => (
                <li key={index}>
                    <p>{notification.message}</p>
                    <small>{new Date(notification.date).toLocaleString()}</small>
                </li>
            ))}
        </ul>
    </div>
    {/* Верхняя панель */}
    <header className="header">
      <h1>USER PROFILE</h1>
      <button className="update-btn">Update</button>
    </header>

    {/* Основной блок */}
    <div className="main-content">
      {/* Левая панель */}
      <div className="left-panel">
        <div className="avatar-image">
          <img
            src={profileData.profile_picture ? `http://localhost:3001${profileData.profile_picture}` : '/static/default-avatar.png'}
            alt="User Profile"
            className="profile-img"
          />
          <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{ marginTop: '10px' }}
          />
                  {/* <button onClick={handleAvatarDelete}>Удалить аватарку</button> */}

        </div>
        <div>
        <div>
            <h3>Рейтинг: {profileData.rating}</h3>
            <h3>Валюта: {profileData.currency} Funs</h3>
        </div>

        </div>
        <div className="user-info">
          <h2>{profileData.username}</h2>
          <div className='user-info-birth'>
            <p>Vards, uzvards:{profileData.first_name} {profileData.last_name} </p>
            <p>Date: {moment(profileData.birth_date).format('DD/MM/YYYY')}</p>            
            <p>Talr:{profileData.phone}</p>
            <p>Mācību/darba vieta:{profileData.macibu_darba_vieta}</p>
          
            <p>Dzimums:{profileData.gender}</p>
            <p>Weight: {profileData.weight}</p>
            <div>
                <button onClick={senModalUpdate}>Atjaunināt</button>
                <Modal isOpen={openModalUpdate}>
                  <ChangeMeasurements 
                    closeModal={closeModalUpdate} 
                    updateBodyMeasurementsHistory={fetchBodyMeasurementsHistory}
                  />
                </Modal>
                <button onClick={openModal}>Статистика</button>
                <Modal isOpen={isModalOpen} onRequestClose={closeModal}>
                    <h2>История веса</h2>
                    <Line
                      data={{
                        labels: weightHistory.map(item => new Date(item.recorded_at).toLocaleDateString()),
                        datasets: [
                          {
                            label: "Вес",
                            data: weightHistory.map(item => item.weight),
                            borderColor: "blue",
                            fill: false,
                          },
                        ],
                      }}
                    />

                    <h2>Замеры тела</h2>
                    <Line
                      data={{
                        datasets: chartDatasets,
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          x: {
                            type: 'time',
                            time: {
                              unit: 'day', // Отображение по дням
                            },
                            title: {
                              display: true,
                              text: 'Дата',
                            },
                          },
                          y: {
                            beginAtZero: true,
                            title: {
                              display: true,
                              text: 'Значение',
                            },
                          },
                        },
                      }}
                    />

                    <button onClick={closeModal}>Закрыть</button>
                </Modal>
            </div>
            <p>Noarbibas: {profileData.nodarbibas}</p>
            <p>ID: {id}</p>
            <p></p>
          </div>
        </div>
      </div>

      {/* Правая панель */}
      <div className="right-panel">
        <div className="stats-section">
            <h3>Statistics</h3>
            {statistics ? (
                <ul>
                    <li>Trainings: {statistics.trainings}</li>
                    <li>Competitions: {statistics.competitions}</li>
                    <li>Events: {statistics.events}</li>
                </ul>
            ) : (
                <p>Loading...</p>
            )}
        </div>

        {/* Блок графиков */}
        <div className="charts-section">
          <h3>Monthly Activity Statistics</h3>
          <Bar
              data={formattedStats}
              options={{
                  responsive: true,
                  plugins: {
                      title: {
                          display: true,
                          text: 'Monthly Activities',
                      },
                      tooltip: {
                          callbacks: {
                              label: function (tooltipItem) {
                                  return `${tooltipItem.raw} активности`;
                              },
                          },
                      },
                  },
                  scales: {
                      x: {
                          title: {
                              display: true,
                              text: 'Месяц',
                          },
                      },
                      y: {
                          beginAtZero: true,
                          title: {
                              display: true,
                              text: 'Количество',
                          },
                      },
                  },
              }}
          />
      </div>

        <div>
      {/* <Outlet/> */}
      <Publikacija/>
      <UserPostProfile userId={profileData.id}></UserPostProfile>
    </div>
      </div>
    </div>

    {/* Нижний блок */}
    <footer className="footer">
      <h3>Competition Activities</h3>
      <div className="activity-icons">
        <div>🥇</div>
        <div>🥈</div>
        <div>🥉</div>
        <div>🏅</div>
      </div>
    </footer>
  </div>
  )
}
