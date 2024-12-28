import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function UserPostProfile({ userId }) {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                const response = await axios.get(`http://localhost:3001/api/posts?userId=${userId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
    
                const sortedPosts = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                setPosts(sortedPosts);
            } catch (err) {
                console.error('Error fetching posts:', err);
            }
        };
    
        fetchPosts();
    }, [userId]);

    return (
        <div>
            {posts.map((post) => (
                <div key={post.id}>
                    <div>
                        <h3>{post.title}</h3>
                        <p>{new Date(post.created_at).toLocaleDateString()}</p>
                        {post.image_data ? (
                            <img 
                                src={`data:image/jpeg;base64,${post.image_data}`} 
                                alt={post.title} 
                                style={{ width: '300px', height: 'auto' }} 
                            />
                        ) : (
                            <p>No image available</p>
                        )}
                    </div>
                    <p>{post.content}</p>
                </div>
            ))}
        </div>
    );
}
