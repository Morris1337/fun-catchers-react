const express = require('express');
const router = express.Router();
const pool = require('../db'); // Подключение к базе данных
const multer = require('multer');
const path = require('path');

const jwt = require('jsonwebtoken');

// Middleware для проверки токена
const authenticateToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user; // Декодированные данные пользователя
        next();
    });
};

router.post('/', authenticateToken, async (req, res) => {
    const { title, content } = req.body;
    const userId = req.user.id; // Получение ID пользователя из токена
    const imageUrl = req.body.imageUrl || null; // Устанавливаем NULL, если изображения нет
    console.log('Received data:', { userId, title, content, imageUrl });

    try {
        const newPost = await pool.query(
            `INSERT INTO userPostProfile (user_id, title, content, image_url) 
             VALUES ($1, $2, $3, COALESCE($4, NULL)) RETURNING *`,
            [userId, title, content, imageUrl]
        );
        res.status(201).json(newPost.rows[0]);
    } catch (err) {
        console.error('Error inserting post:', err.message);
        res.status(500).json({ error: 'Ошибка при добавлении поста' });
    }
});

router.get('/', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.query;

        const posts = await pool.query(
            `SELECT id, user_id, title, content, created_at, 
             encode(file_data, 'base64') AS image_data 
             FROM userPostProfile WHERE user_id = $1`,
            [userId]
        );

        res.status(200).json(posts.rows);
    } catch (err) {
        console.error('Error fetching posts:', err.message);
        res.status(500).json({ error: 'Ошибка при получении постов' });
    }
});



// Настройка для хранения файлов
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, 'uploads/');
//     },
//     filename: (req, file, cb) => {
//         const uniqueName = `${Date.now()}-${file.originalname}`;
//         cb(null, uniqueName);
//     },
// });

// Настройка для сохранения файла в памяти
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Маршрут для загрузки изображений
router.post('/upload', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { title, content } = req.body; // Получаем title и content
        const userId = req.user.id; // Получаем user_id из токена

        console.log('Полученные данные:', { userId, title, content, file: req.file });

        // Проверяем, приходят ли title и content
        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required.' });
        }

        const fileBuffer = req.file ? req.file.buffer : null; // Сохраняем файл или null

        // Проверяем, есть ли файл, если нет — просто создаём запись без него
        const query = fileBuffer
        ? `INSERT INTO userPostProfile (user_id, title, content, file_data) VALUES ($1, $2, $3, $4) RETURNING *`
        : `INSERT INTO userPostProfile (user_id, title, content) VALUES ($1, $2, $3) RETURNING *`;

        const params = fileBuffer ? [userId, title, content, fileBuffer] : [userId, title, content];

        const result = await pool.query(query, params);

        res.status(201).json(result.rows[0]); // Отправляем обратно созданный пост
    } catch (err) {
        console.error('Ошибка сохранения поста:', err.message);
        res.status(500).json({ error: 'Ошибка при сохранении поста.' });
    }
});





router.get('/file/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT file_data FROM userPostProfile WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'File not found' });
        }

        const fileData = result.rows[0].file_data;

        res.setHeader('Content-Type', 'application/octet-stream');
        res.send(fileData);
    } catch (err) {
        console.error('Error retrieving file:', err.message);
        res.status(500).json({ error: 'Ошибка при получении файла' });
    }
});

router.delete('/:id', authenticateToken, async (req, res) => {
    const { id } = req.params; // ID новости
    const userId = req.user.id; // ID текущего пользователя из токена

    try {
        // Проверяем, существует ли новость и принадлежит ли она пользователю
        const post = await pool.query(
            `SELECT * FROM userPostProfile WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (post.rows.length === 0) {
            return res.status(404).json({ message: 'Новость не найдена или у вас нет прав на её удаление' });
        }

        // Удаляем новость
        await pool.query(`DELETE FROM userPostProfile WHERE id = $1`, [id]);

        res.status(200).json({ message: 'Новость успешно удалена' });
    } catch (error) {
        console.error('Ошибка при удалении новости:', error.message);
        res.status(500).json({ error: 'Ошибка сервера при удалении новости' });
    }
});


module.exports = router;
