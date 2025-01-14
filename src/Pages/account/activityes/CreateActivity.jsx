import React, { useState } from 'react';
import axios from 'axios';
import API from '../../../utils/api';

const CreateActivity = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        start_time: '',
        end_time: '',
        max_participants: '',
        rating_points: '',
        currency_reward: '',
        status: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const preparedData = {
                ...formData,
                max_participants: Number(formData.max_participants),
                rating_points: Number(formData.rating_points),
                currency_reward: Number(formData.currency_reward),
            };
    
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
            });
        } catch (error) {
            console.error('Error creating activity:', error);
            alert(error.response?.data?.message || 'Failed to create activity');
        }
    };

    // if (new Date(formData.end_time) <= new Date(formData.start_time)) {
    //     alert('End time must be later than start time');
    //     return;
    // }
    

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
                    <option value="">Select Status</option>
                    <option value="Kikbokss">Kikbokss</option>
                    <option value="Taekwondo">Taekwondo</option>
                    <option value="Bokss">Bokss</option>
                    <option value="Fitness">Fitness</option>
                    <option value="Crossfit">Crossfit</option>
                    <option value="Running">Running</option>
                    <option value="Competition">Competition</option>
                    <option value="Events">Events</option>
                    <option value="Other">Other</option>
                </select>
                <button type="submit">Create</button>
            </form>
        </div>
    );
};

export default CreateActivity;
