import React, { useState } from 'react';
import API from '../../../utils/api';
import '../profile/profile.scss'

export default function Publikacija() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('accessToken');

            const formData = new FormData();
            formData.append('image', image); // Файл
            formData.append('title', title); // Заголовок
            formData.append('content', content); // Текст

            const response = await API.post('/posts/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`,
                },
            });

            console.log('Post created:', response.data);
            // Перезагрузка страницы после успешной отправки
        window.location.reload();
        } catch (err) {
            console.error('Error creating post:', err);
        }
    };

    return (
        <div className="profile-publikacija-container">
            <form onSubmit={handleSubmit} className=''>
                <div>
                    <label htmlFor="image">Image</label>
                    <input
                        type="file"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                setImage(e.target.files[0]);
                            } else {
                                console.error('No file selected');
                            }
                        }}
                    />
                    <label htmlFor="title">Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>
                <div>
                    {/* <label htmlFor="content">Content</label> */}
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    ></textarea>
                </div>
                <button type="submit">Publish</button>
            </form>
        </div>
    );
}
