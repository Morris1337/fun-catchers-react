import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
    const [statuses, setStatuses] = useState([]);

    const fetchStatuses = async () => {
        try {
            const response = await axios.get('/api/admin/statuses', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setStatuses(response.data);
        } catch (error) {
            console.error('Error fetching statuses:', error);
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
    }, []);

    return (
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
    );
};

export default AdminPanel;
