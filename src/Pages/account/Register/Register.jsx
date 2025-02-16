import React, { useState } from 'react';
import axios from 'axios';
import API from '../../../utils/api';
import '../Settings/settings.scss'

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        phone: '',
        birth_date: '',
        gender: '',
        weight: '',
        macibu_darba_vieta: '',
        body_measurements: [],
        nodarbibas: [],
        profile_picture: null,
    });

      const [isModalOpen, setIsModalOpen] = useState(false); // Состояние модального окна
      const options = ['Kick-boxing', 'Boxing', 'Taekwondo', 'Fitness', 'Gym'];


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
        const formDataToSend = new FormData();
        Object.keys(formData).forEach((key) => {
            if (key === 'profile_picture' && formData.profile_picture) {
                formDataToSend.append('profile_picture', formData.profile_picture);
            } else if (key === 'weight') {
                formDataToSend.append(key, parseFloat(formData[key])); // Преобразуем в число
            } else if (key === 'body_measurements') {
                const measurements = formData[key].map(m => ({
                    ...m,
                    value: parseFloat(m.value) // Преобразуем значения в числа
                }));
                formDataToSend.append(key, JSON.stringify(measurements));
            } else {
                formDataToSend.append(key, JSON.stringify(formData[key]));
         }
        });

        try {
            const response = await API.post('/users/register', formData);
            console.log(response.data);
            alert('Registration successful!');
        } catch (err) {
            console.error(err.response ? err.response.data : err.message);
            alert('Registration failed. Please try again.');
        }
    };

    const handleMeasurementsChange = (e, type) => {
        const updatedMeasurements = [...formData.body_measurements];
        const index = updatedMeasurements.findIndex(m => m.type === type);
    
        if (index !== -1) {
            updatedMeasurements[index].value = e.target.value;
            updatedMeasurements[index].date = new Date().toISOString();
        } else {
            updatedMeasurements.push({ type, value: e.target.value, date: new Date().toISOString() });
        }
    
        setFormData({ ...formData, body_measurements: updatedMeasurements });
    };
    
    

    return (
        <div>
            <h2>Register</h2>
            <form className="settings-container" onSubmit={handleSubmit}> 
                 {/* <div>
                    <label htmlFor="profile_picture">Загрузить аватарку</label>
                    <input
                        type="file"
                        name="profile_picture"
                        accept="image/*"
                        onChange={(e) => setFormData({ ...formData, profile_picture: e.target.files[0] })}
                    />
                </div> */}

                <div>
                    <label htmlFor="">Lietotājvārds</label>
                    <input step="0.1" min="0" type="text" name="username" placeholder="Username" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">e-pasts</label>
                    <input step="0.1" min="0" type="email" name="email" placeholder="Email" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Talrunis</label>
                    <input step="0.1" min="0" type="text" name="phone" onChange={handleChange}/>
                </div>
                <div>
                    <label htmlFor="">Vārds</label>
                    <input step="0.1" min="0" type="text" name="first_name" onChange={handleChange}/>
                </div>
                <div>
                    <label htmlFor="">Uzvārds</label>
                    <input step="0.1" min="0" type="text" name="last_name" onChange={handleChange}/>
                </div>
                <div>
                    <label htmlFor="">Parole</label>
                    <input step="0.1" min="0" type="password" name="password" placeholder="Password" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Dzimšanas datums</label>
                    <input step="0.1" min="0" type="date" name="birth_date" onChange={handleChange} required />
                </div>
                <div>
                    <label htmlFor="">Dzimums</label>
                    <select name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Izvēlieties dzimumu</option>
                        <option value="Virietis">Virietis</option>
                        <option value="Sieviete">Sieviete</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="">Mācību/Darba vieta</label>
                    <input type="text" name="macibu_darba_vieta" onChange={handleChange}/>
                </div>
                <div>
                    <label htmlFor="">Nodarbības</label>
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
                            <button onClick={() => setIsModalOpen(false)}>Aizvērt</button>
                            </div>
                        </div>
                        )}
                </div>
                <div>
                    <label htmlFor="">Svars</label>
                    <input step="0.1" min="0" type="number" name="weight" placeholder="weight" onChange={handleChange} required />
                </div>
                <h4>Mērījumi</h4>
                <div>
                    <label htmlFor="">Kakls</label>
                    <input step="0.1" min="0" type="number" name="Neck" placeholder="Neck" onChange={(e) => handleMeasurementsChange(e, "Neck")} required />
                </div>
                <div>
                    <label htmlFor="">Bicepss</label>
                    <input step="0.1" min="0" type="number" name="Biceps Left" placeholder="Biceps Left" onChange={(e) => handleMeasurementsChange(e, "Biceps Left")} required />
                    <input step="0.1" min="0" type="number" name="Biceps Right" placeholder="Biceps Right" onChange={(e) => handleMeasurementsChange(e, "Biceps Right")} required />

                </div>
                <div>
                    <label htmlFor="">Apakšdelms</label>
                    <input step="0.1" min="0" type="number" name="Forearm Left" placeholder="Forearm Left" onChange={(e) => handleMeasurementsChange(e, "Forearm Left")} required />
                    <input step="0.1" min="0" type="number" name="Forearm Right" placeholder="Forearm Right" onChange={(e) => handleMeasurementsChange(e, "Forearm Right")} required />

                </div>
                <div>
                    <label htmlFor="">Krūšu apjoms</label>
                    <input step="0.1" min="0" type="number" name="Bust volume" placeholder="Bust volume" onChange={(e) => handleMeasurementsChange(e, "Bust volume")} required />
                </div>
                <div>
                    <label htmlFor="">Vidukļa izmērs</label>
                    <input step="0.1" min="0" type="number" name="Waist size" placeholder="Waist size" onChange={(e) => handleMeasurementsChange(e, "Waist size")} required />
                </div>
                <div>
                    <label htmlFor="">Vēdera apjoms</label>
                    <input step="0.1" min="0" type="number" name="Abdominal volume" placeholder="Abdominal volume" onChange={(e) => handleMeasurementsChange(e, "Abdominal volume")} required />
                </div>
                <div>
                    <label htmlFor="">Gurnu apjoms</label>
                    <input step="0.1" min="0" type="number" name="Hips" placeholder="Hips" onChange={(e) => handleMeasurementsChange(e, "Hips")} required />
                </div>
                <div>
                    <label htmlFor="">Augšstilba apjoms</label>
                    <input step="0.1" min="0" type="number" name="Hip volume Left" placeholder="Hip volume Left" onChange={(e) => handleMeasurementsChange(e, "Hip volume Left")} required />
                    <input step="0.1" min="0" type="number" name="Hip volume Right" placeholder="Hip volume Right" onChange={(e) => handleMeasurementsChange(e, "Hip volume Right")} required />
                </div>
                <div>
                    <label htmlFor="">ikru apjoms</label>
                    <input step="0.1" min="0" type="number" name="Caviar volume Left" placeholder="Caviar volume Left" onChange={(e) => handleMeasurementsChange(e, "Caviar volume Left")} required />
                    <input step="0.1" min="0" type="number" name="Caviar volume Right" placeholder="Caviar volume Right" onChange={(e) => handleMeasurementsChange(e, "Caviar volume Right")} required />
                </div>
                <button type="submit">Register</button>
            </form>
        </div>
    );
};

export default Register;
