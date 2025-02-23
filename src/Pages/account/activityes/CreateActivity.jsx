import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API from '../../../utils/api';

const CreateActivity = () => {
    // const [gymState, setGymState] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        start_time: '',
        end_time: '',
        max_participants: '',
        rating_points: '',
        currency_reward: '',
        status: '',
        coach: '',
        is_marathon: false // ✅ Теперь оно всегда будет либо true, либо false

    });
    

    // const [isGymOpen, setIsGymOpen] = useState(false);

    // const handleChange = (e) => {
    //     const { name, value } = e.target;
    //     setFormData((prev) => ({ ...prev, [name]: value }));
    // };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value // Обрабатываем чекбокс
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const preparedData = {
                ...formData,
                start_time: new Date(formData.start_time).toISOString(),
                end_time: new Date(formData.end_time).toISOString(),
                // start_time: formData.start_time, // Оставляем как есть
                // end_time: formData.end_time,     // Оставляем как есть
                max_participants: Number(formData.max_participants),
                rating_points: Number(formData.rating_points),
                currency_reward: Number(formData.currency_reward),
                status: formData.status.toLowerCase(),
                is_marathon: formData.is_marathon // ✅ Проверяем, передается ли значение
            };
            console.log('Prepared Data:', preparedData); // Добавляем вывод в консоль
    
            const response = await API.post('/activities/create', preparedData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            console.log(response);
            alert('Activity created successfully');
            setFormData({
                title: '',
                description: '',
                start_time: '',
                end_time: '',
                max_participants: '',
                rating_points: '',
                currency_reward: '',
                status: '',
                coach: '', // Добавляем поле для выбора тренера
                is_marathon: false // Добавляем флаг марафона
            });
        } catch (error) {
            console.error('Error creating activity:', error);
            alert(error.response?.data?.message || 'Failed to create activity');
        }
    };

    const trainers = [
        'Aleksandrs Aleksejenko',
        'Nastja Kožukovska',
        'Iļja Kožukovskis',
        'Viktorija Dangele',
        'Iļja Plonskis'
    ];

    // const toggleGymState = async () => {
    //     try {
    //         const newState = !gymState.is_gym_open;
    //         const response = await API.post('/activities/toggle-gym', { isOpen: newState });
    //         setGymState(response.data.gym);
    //         alert(`Зал ${response.data.gym.is_gym_open ? 'открыт' : 'закрыт'}.`);
    //     } catch (error) {
    //         console.error('Ошибка при переключении состояния зала:', error);
    //         alert('Не удалось переключить состояние зала.');
    //     }
    // };

    // const fetchGymState = async () => {
    //     try {
    //         const response = await API.get('/activities/gym-state');
    //         setGymState(response.data);
    //     } catch (error) {
    //         console.error('Ошибка при загрузке состояния зала:', error);
    //     }
    // };

    // useEffect(() => {
    //     fetchGymState();
    // }, []);

    return (
        <div className="create-activity">
            <h2>Create Activity</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
                <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                ></textarea>
                <input
                    type="datetime-local"
                    name="start_time"
                    placeholder="Start Time"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                />
                <input
                    type="datetime-local"
                    name="end_time"
                    placeholder="End Time"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                />
                <input
                    type="number"
                    name="max_participants"
                    placeholder="Max Participants"
                    value={formData.max_participants}
                    onChange={handleChange}
                    required
                />
                <input
                    type="number"
                    name="rating_points"
                    placeholder="Rating Points"
                    value={formData.rating_points}
                    onChange={handleChange}
                    required
                />
                <input
                    type="number"
                    name="currency_reward"
                    placeholder="Currency Reward"
                    value={formData.currency_reward}
                    onChange={handleChange}
                    required
                />
                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                >
                    <option value="">Выберите категорию</option>
                    <option value="trainings">Тренировки</option>
                    <option value="competitions">Соревнования</option>
                    <option value="events">Мероприятия</option>
                    <option value="Others">Другое</option>
                </select>

                <select name="coach" value={formData.coach} onChange={handleChange} required>
                <option value="">Выберите тренера</option>
                {trainers.map(trainer => (
                    <option key={trainer} value={trainer}>{trainer}</option>
                ))}
            </select>
            {/* ✅ Чекбокс для выбора марафона */}
            <label>
                <input type="checkbox" name="is_marathon" checked={formData.is_marathon} onChange={handleChange} />
                Это марафон?
            </label>
                <button type="submit">Create</button>
            </form>
            {/* <div className="gym-toggle">
                <h3>Управление залом</h3>
                <button onClick={toggleGymState}>
                    {gymState?.is_gym_open ? 'Закрыть зал' : 'Открыть зал'}
                </button>
                <p>Зал сейчас: {gymState?.is_gym_open ? 'Открыт' : 'Закрыт'}</p>
            </div> */}
        </div>
    );
};

export default CreateActivity;
