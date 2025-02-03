import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './adminpanel.scss'
import API from '../../../utils/api';

const AdminPanel = () => {
    const [statuses, setStatuses] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [rating, setRating] = useState(0);
    const [currency, setCurrency] = useState(0);

    const fetchStatuses = async () => {
        try {
            const response = await API.get('/admin/statuses', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setStatuses(response.data);
        } catch (error) {
            console.error('Error fetching statuses:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch('https://fc-server.zapto.org/api/users/', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });
            const data = await response.json();
            setUsers(data); // Сохраняем полученные данные
        } catch (error) {
            console.error('Ошибка загрузки пользователей:', error);
        }
    };

    const addStatus = async (newStatus) => {
        try {
            await axios.post('/api/admin/statuses', { status: newStatus }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            fetchStatuses();
        } catch (error) {
            console.error('Error adding status:', error);
        }
    };

    useEffect(() => {
        fetchStatuses();
        fetchUsers();
    }, []);

    const handleSubmit = async () => {
        if (!selectedUser) {
            return alert('Выберите пользователя.');
        }

        try {
            const response = await fetch('https://fc-server.zapto.org/api/users/update-stats', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
                body: JSON.stringify({
                    userId: selectedUser,
                    ratingPoints: parseInt(rating, 10) || 0,
                    currency: parseInt(currency, 10) || 0,
                }),
            });
            const result = await response.json();
            alert(result.message);
        } catch (error) {
            console.error('Ошибка обновления данных пользователя:', error);
        }
    };

    return (
        <div className='conteiner-admin-panel'>
            <div>
                <h1>Admin Panel</h1>
                <h2>Statuses</h2>
                <ul>
                    {statuses.map(status => <li key={status}>{status}</li>)}
                </ul>
                <input
                    type="text"
                    placeholder="Add new status"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') addStatus(e.target.value);
                    }}
                />
            </div>
            <div>
                <h2>Points</h2>
                <div>
                    <label htmlFor="userSelect">Choose User</label>
                    <select
                        id="userSelect"
                        onChange={(e) => setSelectedUser(e.target.value)}
                    >
                        <option value="">--Select User--</option>
                        {users.map(user => (
                            <option key={user.id} value={user.id}>
                                {user.username} ({user.email})
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="ratingInput">Rating Points</label>
                    <input
                        type="number"
                        id="ratingInput"
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="currencyInput">Currency</label>
                    <input
                        type="number"
                        id="currencyInput"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                    />
                </div>

                <button onClick={handleSubmit}>Submit</button>
            </div>
        </div>
    );
};

export default AdminPanel;
