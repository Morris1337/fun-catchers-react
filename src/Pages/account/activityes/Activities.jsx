import React, { useState, useEffect } from 'react';
import API from '../../../utils/api';
import ParticipantsModal from './participantsModal/ParticipantsModal';

const Activities = () => {
    const [activities, setActivities] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedActivityId, setSelectedActivityId] = useState(null);

    // Получение списка активностей
    // Загрузка активностей
    const fetchActivities = async () => {
        try {
            const response = await API.get('/activities', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const activitiesData = response.data;
    
            // Проверка и автоматическое завершение активностей
            activitiesData.forEach(activity => {
                if (new Date(activity.end_time) < new Date() && !activity.isFinalized) {
                    finalizeActivity(activity.id); // Автоматическое завершение
                }
            });
    
            setActivities(activitiesData);
        } catch (error) {
            console.error('Ошибка при загрузке активностей:', error);
        }
    };
    

    // Получение участников конкретной активности
    const fetchParticipants = async (activityId) => {
        try {
            setSelectedActivityId(activityId); // Устанавливаем ID текущей активности
            const response = await API.get(`/activities/participants/${activityId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setParticipants(response.data); // Обновляем состояние участников
            setShowModal(true);
        } catch (error) {
            console.error('Ошибка при получении участников:', error);
            alert(error.response?.data?.message || 'Не удалось загрузить список участников');
        }
    };
    

    useEffect(() => {
        if (selectedActivityId) {
            fetchParticipants(selectedActivityId);
        }
    }, [selectedActivityId]);
    
    
    

    // Подтверждение или отклонение участия
    const updateParticipation = async (userId, activityId, isChecked) => {
        try {
            // Отправляем запрос на сервер
            const response = await API.post('/activities/confirm', {
                activityId,
                userId,
                attended: isChecked, // Состояние чекбокса
            });
    
            // Обновляем локальное состояние участников
            setParticipants((prevParticipants) =>
                prevParticipants.map((participant) =>
                    participant.id === userId
                        ? { ...participant, attended: isChecked } // Обновляем поле attended
                        : participant
                )
            );
        } catch (error) {
            console.error('Ошибка при обновлении участия:', error);
            alert('Ошибка при обновлении участия');
        }
    };
    
      
    

    // Присоединение к активности
    const joinActivity = async (activityId) => {
        try {
            await API.post('/activities/participate', { activity_id: activityId }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
            alert('Успешно присоединились к активности');
            fetchActivities();
        } catch (error) {
            console.error('Ошибка при присоединении к активности:', error);
            const message = error.response?.data?.message || 'Не удалось присоединиться к активности';
            alert(`Ошибка: ${message}`);
        }
    };
    
    

    // Выход из активности
    const leaveActivity = async (activityId) => {
        try {
            await API.post('/activities/leave', { activity_id: activityId }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
            alert('Вы успешно покинули активность');
            fetchActivities(); // Обновляем список активностей
        } catch (error) {
            console.error('Ошибка при выходе из активности:', error);
            alert(error.response?.data?.message || 'Не удалось выйти из активности');
        }
    };
    

    // Логика подсветки активности
    const getStatusColor = (activity) => {
        const now = new Date();
        const startTime = new Date(activity.start_time);
        const endTime = new Date(activity.end_time);

        if (now > endTime) return 'red'; // Активность завершена
        if (startTime - now <= 2 * 60 * 60 * 1000) return 'yellow'; // Менее 2 часов до начала
        if (activity.userJoined) return 'green'; // Пользователь записан

        return 'white'; // Обычный статус
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    // Автоматическое завершение активности
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            activities.forEach(activity => {
                const endTime = new Date(activity.end_time);
    
                // Проверяем, завершена ли активность
                if (!activity.isFinalized && now >= endTime) {
                    finalizeActivity(activity.id);
                }
            });
        }, 60000); // Проверка каждые 60 секунд
    
        return () => clearInterval(interval);
    }, [activities]);
    
    const finalizeActivity = async (activityId) => {
        try {
            await API.post(`/activities/finalize/${activityId}`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            console.log(`Активность ${activityId} успешно завершена`);
    
            // Обновляем список активностей
            fetchActivities();
        } catch (error) {
            console.error(`Ошибка при завершении активности ${activityId}:`, error);
        }
    };    
    
    return (
        <div className='activities-conteiner'>
            <h1>Activities</h1>
            <ul>
                {activities.map(activity => (
                    <li key={activity.id} style={{ backgroundColor: getStatusColor(activity) }}>
                        <h2 onClick={() => fetchParticipants(activity.id)}>{activity.title}</h2>
                        <p>{activity.description}</p>
                        <p>{activity.participants_count}/{activity.max_participants || '∞'} joined</p>
                        <p>Start: {new Date(activity.start_time).toLocaleString()}</p>
                        <p>End: {new Date(activity.end_time).toLocaleString()}</p>
                        {activity.userJoined ? (
                        <button onClick={() => leaveActivity(activity.id)}>Unjoin</button>
                    ) : (
                        <button onClick={() => joinActivity(activity.id)} disabled={activity.participants_count >= activity.max_participants}>
                            Join
                        </button>
                    )}
                    </li>
                ))}
            </ul>
            {showModal && (
                <ParticipantsModal
                    activityId={selectedActivityId} // Передаём корректный ID
                    participants={participants}
                    onClose={() => setShowModal(false)}
                    updateParticipation={updateParticipation}
                />
            )}

        </div>
    );
};

export default Activities;
