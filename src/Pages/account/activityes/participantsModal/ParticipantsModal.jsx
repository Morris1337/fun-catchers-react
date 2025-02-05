import React from 'react';
import '../activities.scss';
import API from '../../../../utils/api';
export default function ParticipantsModal({ activityId, participants, onClose, updateParticipation }) {
    const userRole = localStorage.getItem('role'); // Роль пользователя
    const handleAttendanceChange = async (userId, isChecked) => {
        try {
            updateParticipation(userId, activityId, isChecked);
        } catch (error) {
            console.error('Ошибка при обновлении статуса участия:', error);
        }
    };
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Dalībnieki</h3>
                    <ul>
                    {participants.map((participant) => (
                        <li key={participant.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                            className="participant-avatar"
                            src={
                            participant.profile_picture
                                ? `https://fc-server.zapto.org/${participant.profile_picture}`
                                : '/static/default-avatar.png'
                            }
                            alt="Profile"
                        />
                        <span>{participant.username}</span>
                        <span>{participant.role}</span>
                        {/* Отображение чекбокса для администраторов */}
                            {['superadmin', 'admin', 'moderator', 'coach'].includes(userRole) && (
                                <input
                                    type="checkbox"
                                    checked={participant.attended || false} // Отображение значения из API
                                    onChange={(e) => handleAttendanceChange(participant.id, e.target.checked)} // Обновление по клику
                                />
                                                       
                            )}

                        </li>
                    ))}
                    </ul>
                <button onClick={onClose}>Aizvērt</button>
            </div>
        </div>
    );
}

