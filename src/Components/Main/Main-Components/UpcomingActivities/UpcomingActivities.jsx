import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../../../utils/api';
import './UpcomingActivities.scss';
import { UserContext } from '../../../../Context/UserContext';

export default function UpcomingActivities() {
    const [activities, setActivities] = useState([]);
    const { user } = useContext(UserContext); // получаем текущего пользователя
    const navigate = useNavigate();

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const response = await API.get('/activities/public'); // ✅ публичный endpoint без токена
                const now = new Date();
                const upcoming = response.data
                    .filter(act => new Date(act.start_time) > now)
                    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
                    .slice(0, 3);
                setActivities(upcoming);
            } catch (error) {
                console.error('Ошибка загрузки активностей:', error);
            }
        };

        fetchActivities();
    }, []);

    const handleJoin = async (activityId) => {
    if (!user) {
        navigate('/login');
        return;
    }

    try {
        const response = await API.post(
            `/activities/participate`,
            { activity_id: activityId }, // ✅ ВАЖНО: snake_case, как в backend
            { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
        );

        alert('✅ Вы успешно присоединились!');
    } catch (error) {
        console.error('Ошибка при присоединении:', error);
        const message = error.response?.data?.message || '❌ Не удалось присоединиться.';
        alert(`Ошибка: ${message}`);
    }
};
 const handleViewMore = () => {
        navigate('/account/activities');
    };


    return (
        <section className="upcoming-activities">
            <h2>🗓 Gaidāmās aktivitātes</h2>
            <div className="activity-cards">
                {activities.map((act) => (
                    <div key={act.id} className="activity-card">
                        <h3>{act.title}</h3>
                        <p><strong>Treneris:</strong> {act.coach}</p>
                        <p>{new Date(act.start_time).toLocaleString()}</p>
                        <p>{act.description}</p>
                        <p>EXP: {act.exp} | FUNS: {act.currency}</p>

                        {user ? (
                        <button onClick={() => handleJoin(act.id)} className="join-btn">
                            ✅ Piedalīties
                        </button>
                        ) : (
                        <button onClick={() => navigate('/login')} className="join-btn">
                            🔐 Ielogoties, lai piedalītos
                        </button>
                        )}
                    </div>
                ))}
                {activities.length === 0 && <p>Nav tuvāko aktivitāšu.</p>}
            </div>
            {/* Кнопка внизу */}
            <div style={{ textAlign: 'right', marginTop: '1rem' }}>
                <button onClick={handleViewMore} className="view-more-btn">
                👁️ Skatīt vairāk
                </button>
            </div>
        </section>
    );
}
