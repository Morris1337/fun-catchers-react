import React, { useState, useEffect } from 'react';
import DatePicker from "react-multi-date-picker";
import axios from 'axios';
import API from '../../../utils/api';

const CreateActivity = () => {
    // const [gymState, setGymState] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        start_time: '',
        end_time: '',
        max_participants: '',
        exp_points: '',
        currency_reward: '',
        status: '',
        coach: '',
        is_marathon: false, // ✅ Теперь оно всегда будет либо true, либо false
        show_on_main: false
    });
    const [templates, setTemplates] = useState([]);
    const [selectedDates, setSelectedDates] = useState([]);
    const [imageFile, setImageFile] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value // Обрабатываем чекбокс
        }));
    };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (selectedDates.length === 0) {
    alert('Пожалуйста, выберите хотя бы одну дату.');
    return;
  }

  try {
    const [startHours, startMinutes] = formData.start_time.split(':').map(Number);
    const [endHours, endMinutes] = formData.end_time.split(':').map(Number);
    const duration = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
    if (duration <= 0) {
      alert("⛔ Время окончания должно быть позже начала.");
      return;
    }

    const dates = selectedDates.map(date => {
      const d = new Date(date.toDate());
      d.setHours(startHours, startMinutes, 0, 0);
      return d.toISOString();
    });

    const formPayload = new FormData();
    formPayload.append('title', formData.title);
    formPayload.append('description', formData.description);
    formPayload.append('location', formData.location || '');
    formPayload.append('coach', formData.coach);
    formPayload.append('exp_points', formData.exp_points);
    formPayload.append('currency_reward', formData.currency_reward);
    formPayload.append('max_participants', formData.max_participants);
    formPayload.append('duration', duration);
    formPayload.append('status', formData.status);
    formPayload.append('is_marathon', formData.is_marathon);
    formPayload.append('show_on_main', formData.show_on_main);
    formPayload.append('dates', JSON.stringify(dates));

    if (imageFile) {
      formPayload.append('image', imageFile);
    }

    const response = await API.post('/activities/create-multiple', formPayload, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    alert('Активности успешно созданы!');
    setFormData({
      title: '',
      description: '',
      location: '',
      start_time: '',
      end_time: '',
      max_participants: '',
      exp_points: '',
      currency_reward: '',
      status: '',
      coach: '',
      is_marathon: false,
      show_on_main: false
    });
    setSelectedDates([]);
    setImageFile(null);
  } catch (error) {
    console.error('Ошибка при создании активности:', error);
    alert(error.response?.data?.message || 'Ошибка при создании активности');
  }
};


    const trainers = [
        'Aleksandrs Aleksejenko',
        'Nastja Kožukovska',
        'Iļja Kožukovskis',
        'Viktorija Dangele',
        'Iļja Plonskis',
        'Matveii Nikitenko',
        'Milana Loginova'
    ];

    const handleSaveTemplate = async () => {
        try {
            await API.post('/activities/save-template', formData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            alert('Шаблон сохранён!');
        } catch (error) {
            console.error('Ошибка сохранения шаблона:', error);
            alert('Ошибка при сохранении шаблона');
        }
    };
    
    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const response = await API.get('/activities/templates', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                setTemplates(response.data);
            } catch (error) {
                console.error('Ошибка загрузки шаблонов:', error);
            }
        };
    
        fetchTemplates();
    }, []);
    
    const applyTemplate = (template) => {
        setFormData({
            title: template.title,
            description: template.description,
            start_time: template.start_time,
            end_time: template.end_time,
            max_participants: template.max_participants,
            exp_points: template.exp_points,
            currency_reward: template.currency_reward,
            status: template.status,
            coach: template.coach,
            is_marathon: template.is_marathon,
        });
    };

    return (
        <div className="create-activity">
            <h2>Create Activity</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="title"
                    placeholder="Title/Название"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
                <textarea
                    name="description"
                    placeholder="Description/Описание"
                    value={formData.description}
                    onChange={handleChange}
                    required
                ></textarea>
                <input
                    type="text"
                    name="location"
                    placeholder="Norises vieta/Место(необязательно)"
                    value={formData.location || ''}
                    onChange={handleChange}
                />
                <input
                    type="time"
                    name="start_time"
                    placeholder="Start Time"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                />
                <input
                    type="time"
                    name="end_time"
                    placeholder="End Time"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                />
                <DatePicker
                    multiple
                    value={selectedDates}
                    onChange={setSelectedDates}
                    format="YYYY-MM-DD"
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
                    name="exp_points"
                    placeholder="EXP Points"
                    value={formData.exp_points}
                    onChange={handleChange}
                    required
                />
                <input
                    type="number"
                    name="currency_reward"
                    placeholder="FUNS Currency Reward"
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
                <button type="button" onClick={handleSaveTemplate}>Сохранить как шаблон</button>

            </form>
            <label>
                <input
                    type="checkbox"
                    name="show_on_main"
                    checked={formData.show_on_main || false}
                    onChange={handleChange}
                />
                Parādīt galvenajā lapā/На главной странице?
            </label>
            <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            />
            <div>
                <h3>Выберите шаблон:</h3>
                {templates.map(template => (
                    <button key={template.id} onClick={() => applyTemplate(template)}>
                        {template.title}
                    </button>
                ))}
            </div>

        </div>
    );
};

export default CreateActivity;
