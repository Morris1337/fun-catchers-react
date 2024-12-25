import React, { useState } from 'react';
import axios from 'axios';
import API from '../../../utils/api';
import '../Settings/settings.scss'

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        birth_date: '',
        weight: '',
        nodarbibas: [], // Добавлено поле nodarbibas
    });

      const [isModalOpen, setIsModalOpen] = useState(false); // Состояние модального окна
      const options = ['Kick-boxing', 'Boxing', 'Taekwondo'];


      // Обработка изменения чекбоксов
    const handleCheckboxChange = (e) => {
        const { value, checked } = e.target;
        const updatedNodarbibas = checked
        ? [...formData.nodarbibas, value]
        : formData.nodarbibas.filter((item) => item !== value);
        setFormData({ ...formData, nodarbibas: updatedNodarbibas });
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('http://localhost:3001/api/users/register', formData);
            console.log(response.data);
            alert('Registration successful!');
        } catch (err) {
            console.error(err.response ? err.response.data : err.message);
            alert('Registration failed. Please try again.');
        }
    };

    return (
        <div>
            <h2>Register</h2>
            <form className="settings-container" onSubmit={handleSubmit}> 
                <div>
                    <label htmlFor="">Username</label>
                    <input type="text" name="username" placeholder="Username" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">e-pasts</label>
                    <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Talrunis</label>
                    <input type="text" />
                </div>
                <div>
                    <label htmlFor="">Vards</label>
                    <input type="text" />
                </div>
                <div>
                    <label htmlFor="">Uzvards</label>
                    <input type="text" />
                </div>
                <div>
                    <label htmlFor="">Parols</label>
                    <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Dzimšanās datums</label>
                    <input type="date" name="birth_date" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Dzimums</label>
                    <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Выберите пол</option>
                        <option value="Virietis">Virietis</option>
                        <option value="Sieviete">Sieviete</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="">Mācību/darba vieta</label>
                    <input type="text" />
                </div>
                <div>
                    <label htmlFor="">Svars</label>
                    <input type="number" name="weight" placeholder="Weight" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">nodarbibas</label>
                    <button onClick={() => setIsModalOpen(true)}>Izvēlēties</button>
                        {isModalOpen && (
                        <div className="modal">
                            <div className="modal-content">
                            <h3>Izvēlieties nodarbības</h3>
                            {options.map((option) => (
                                <label key={option}>
                                <input
                                    type="checkbox"
                                    value={option}
                                    checked={formData.nodarbibas.includes(option)}
                                    onChange={handleCheckboxChange}
                                />
                                {option}
                                </label>
                            ))}
                            <button onClick={() => setIsModalOpen(false)}>Закрыть</button>
                            </div>
                        </div>
                        )}
                </div>
                <button type="submit">Register</button>
            </form>
        </div>
    );
};

export default Register;
