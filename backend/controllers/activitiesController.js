const pool = require('../db');

// Создать активность
const createActivity = async (req, res) => {
    const { title, description, start_time, end_time, max_participants, rating_points, currency_reward, status } = req.body;
    const userId = req.user.id;

    try {
        const role = req.user.role;

        if (!['admin', 'coach', 'moderator'].includes(role)) {
            return res.status(403).json({ message: 'Permission denied' });
        }

        const result = await pool.query(
            `INSERT INTO activities (title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, userId]
        );

        res.status(201).json({ message: 'Activity created successfully', activity: result.rows[0] });
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};


// Получить все активности
// const getParticipants = async (req, res) => {
//     const { activityId } = req.params;

//     try {
//         const result = await pool.query(`
//             SELECT u.id, u.username, u.role, u.profile_picture, ap.confirmed
//             FROM activity_participants ap
//             JOIN users u ON ap.user_id = u.id
//             WHERE ap.activity_id = $1
//         `, [activityId]);

//         res.json(result.rows);
//     } catch (error) {
//         console.error('Error fetching participants:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };



const getUserStatistics = async (req, res) => {
    const userId = req.user.id;

    try {
        const stats = await pool.query(`
            SELECT 
                COUNT(CASE WHEN a.status = 'Trainings' THEN 1 END) AS trainings,
                COUNT(CASE WHEN a.status = 'Competitions' THEN 1 END) AS competitions,
                COUNT(CASE WHEN a.status = 'Events' THEN 1 END) AS events
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.confirmed = TRUE
        `, [userId]);

        res.json(stats.rows[0]);
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

// Участвовать в активности
const participateInActivity = async (req, res) => {
    const { activity_id } = req.body;
    const userId = req.user.id;

    if (!activity_id) {
        return res.status(400).json({ message: 'Не указан ID активности' });
    }

    try {
        // Проверяем существование активности
        const activity = await pool.query(`SELECT * FROM activities WHERE id = $1`, [activity_id]);
        if (!activity.rows.length) {
            return res.status(404).json({ message: 'Активность не найдена' });
        }
        console.log('Activity:', activity.rows[0]);

        // Проверяем максимальное количество участников
        if (activity.rows[0].max_participants && activity.rows[0].participants_count >= activity.rows[0].max_participants) {
            return res.status(400).json({ message: 'Максимальное количество участников достигнуто' });
        }

        // Проверяем, есть ли уже запись для данного пользователя
        const checkIfAlreadyJoined = await pool.query(
            `SELECT * FROM activity_participants WHERE activity_id = $1 AND user_id = $2`,
            [activity_id, userId]
        );
        console.log('Already joined:', checkIfAlreadyJoined.rows);

        if (checkIfAlreadyJoined.rows.length) {
            return res.status(400).json({ message: 'Вы уже участвуете в этой активности' });
        }

        // Проверка времени
        const currentTime = new Date();
        if (new Date(activity.rows[0].start_time) - currentTime <= 3600000) {
            return res.status(400).json({ message: 'Нельзя присоединиться менее чем за 1 час до начала активности' });
        }

        // Добавление записи в `activity_participants`
        await pool.query(
            `INSERT INTO activity_participants (activity_id, user_id) VALUES ($1, $2)`,
            [activity_id, userId]
        );

        // Обновление счетчика участников
        await pool.query(
            `UPDATE activities 
             SET participants_count = COALESCE(participants_count, 0) + 1 
             WHERE id = $1`,
            [activity_id]
        );

        res.json({ message: 'Успешно присоединились к активности' });
    } catch (error) {
        console.error('Ошибка в participateInActivity:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};



// Подтвердить участие
const confirmParticipation = async (req, res) => {
    try {
        const { userId, activityId, attended } = req.body;

        await pool.query(
            `UPDATE activity_participants 
            SET attended = $1 
            WHERE activity_id = $2 AND user_id = $3`,
            [attended, activityId, userId]
        );

        res.json({ message: 'Статус участия обновлен' });
    } catch (error) {
        console.error('Ошибка при обновлении участия:', error);
        res.status(500).json({ message: 'Ошибка сервера при обновлении участия' });
    }
};






const leaveActivity = async (req, res) => {
    const { activity_id } = req.body;
    const userId = req.user.id;

    try {
        // Проверяем, существует ли активность
        const activity = await pool.query(`SELECT * FROM activities WHERE id = $1`, [activity_id]);
        if (!activity.rows.length) {
            return res.status(404).json({ message: 'Активность не найдена' });
        }

        // Удаляем запись о пользователе из участников
        const deleteResult = await pool.query(
            `DELETE FROM activity_participants WHERE activity_id = $1 AND user_id = $2 RETURNING *`,
            [activity_id, userId]
        );

        if (!deleteResult.rowCount) {
            return res.status(400).json({ message: 'Вы не участвуете в этой активности' });
        }

        // Уменьшаем количество участников
        await pool.query(
            `UPDATE activities 
             SET participants_count = GREATEST(COALESCE(participants_count, 0) - 1, 0) 
             WHERE id = $1`,
            [activity_id]
        );

        res.json({ message: 'Вы успешно покинули активность' });
    } catch (error) {
        console.error('Ошибка при выходе из активности:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

let activeFinalizationProcesses = new Set();

const finalizeActivity = async (req, res) => {
    const { activityId } = req.params;

    if (activeFinalizationProcesses.has(activityId)) {
        return res.status(400).json({ message: 'Процесс завершения уже выполняется для этой активности.' });
    }

    try {
        activeFinalizationProcesses.add(activityId);

        // Получаем данные активности
        const activity = await pool.query('SELECT * FROM activities WHERE id = $1', [activityId]);
        if (!activity.rows.length) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(404).json({ message: 'Активность не найдена.' });
        }

        const endTime = new Date(activity.rows[0].end_time);
        if (new Date() < endTime) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Активность ещё не завершилась.' });
        }

        if (activity.rows[0].is_finalized) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Активность уже завершена.' });
        }

        // Завершаем активность
        await pool.query('UPDATE activities SET is_finalized = TRUE WHERE id = $1', [activityId]);

        // Получаем участников, которые были отмечены
        const participants = await pool.query(
            `SELECT user_id FROM activity_participants WHERE activity_id = $1 AND attended = TRUE`,
            [activityId]
        );

        // Получаем очки и валюту из активности
        const ratingPoints = activity.rows[0].rating_points || 0;
        const currencyReward = activity.rows[0].currency_reward || 0;

        // Начисляем очки и валюту для каждого участника
        for (const participant of participants.rows) {
            const userId = participant.user_id;
            await pool.query(
                `UPDATE users 
                SET rating = rating + $1, 
                    currency = currency + $2 
                WHERE id = $3`,
                [ratingPoints, currencyReward, userId]
            );
        }

        activeFinalizationProcesses.delete(activityId);
        res.status(200).json({ message: 'Активность успешно завершена.' });
    } catch (error) {
        activeFinalizationProcesses.delete(activityId);
        console.error('Ошибка при завершении активности:', error);
        res.status(500).json({ message: 'Ошибка при завершении активности.' });
    }
};




const getStatuses = async (req, res) => {
    try {
        const statuses = await pool.query('SELECT DISTINCT status FROM activities');
        res.json(statuses.rows.map(row => row.status));
    } catch (error) {
        console.error('Error fetching statuses:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getMonthlyActivityStats = async (req, res) => {
    const userId = req.user.id;

    try {
        const result = await pool.query(`
            SELECT 
                TO_CHAR(a.start_time, 'Month') AS month,
                COUNT(*) AS activity_count
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.confirmed = TRUE
            GROUP BY TO_CHAR(a.start_time, 'Month')
            ORDER BY MIN(a.start_time) ASC
        `, [userId]);

        res.json(result.rows);
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};


const addStatus = async (req, res) => {
    const { status } = req.body;
    const role = req.user.role;

    if (role !== 'admin') {
        return res.status(403).json({ message: 'Permission denied' });
    }

    try {
        await pool.query('INSERT INTO activity_statuses (status) VALUES ($1)', [status]);
        res.status(201).json({ message: 'Status added' });
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

// const getParticipants = async (req, res) => {
//     const { activityId } = req.params;

//     try {
//         const result = await pool.query(`
//             SELECT u.id, u.username, u.role, u.profile_picture
//             FROM activity_participants ap
//             JOIN users u ON ap.user_id = u.id
//             WHERE ap.activity_id = $1
//         `, [activityId]);

//         res.json(result.rows);
//     } catch (error) {
//         console.error('Error fetching participants:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };

// Получить все активности
const getParticipants = async (req, res) => {
    const { activityId } = req.params; // Получаем ID активности из параметров маршрута

    try {
        // Проверяем, существует ли активность
        const activityExists = await pool.query(`SELECT * FROM activities WHERE id = $1`, [activityId]);
        if (!activityExists.rows.length) {
            return res.status(404).json({ message: 'Активность не найдена' });
        }

        // Получаем список участников
        const participants = await pool.query(`
            SELECT u.id, u.username, u.role, u.profile_picture, ap.attended
            FROM activity_participants ap
            JOIN users u ON ap.user_id = u.id
            WHERE ap.activity_id = $1
        `, [activityId]);

        // Отправляем только один ответ
        res.json(participants.rows);
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};





const getActivities = async (req, res) => {
    const userId = req.user.id; // ID текущего пользователя из токена

    try {
        const result = await pool.query(`
            SELECT a.*,
                   EXISTS (
                       SELECT 1 FROM activity_participants ap 
                       WHERE ap.activity_id = a.id AND ap.user_id = $1
                   ) AS "userJoined"
            FROM activities a
            ORDER BY a.start_time ASC
        `, [userId]);

        res.json(result.rows);
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};





module.exports = { createActivity, getActivities, participateInActivity, confirmParticipation,
    getUserStatistics, getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getParticipants
 };
 