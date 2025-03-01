const pool = require('../db');
// const admin = require('../firebaseAdmin');

// Создать активность
const createActivity = async (req, res) => {
    const { title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, coach, is_marathon } = req.body;
    const userId = req.user.id;

    try {
        const role = req.user.role;

        if (!['admin', 'coach', 'moderator', 'superadmin'].includes(role)) {
            return res.status(403).json({ message: 'Permission denied' });
        }

        const result = await pool.query(
            `INSERT INTO activities (title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, coach, created_by, is_marathon)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
            [title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, coach, userId, is_marathon || false]
        );

        res.status(201).json({ message: 'Activity created successfully', activity: result.rows[0] });
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

const getUserStatistics = async (req, res) => {
    const userId = parseInt(req.query.userId, 10);
if (isNaN(userId)) {
    return res.status(400).json({ message: '❌ Некорректный userId!' });
}

    try {
        const stats = await pool.query(`
            SELECT trainings_count, competitions_count, events_count
            FROM users
            WHERE id = $1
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
        // console.log('Activity:', activity.rows[0]);

        // Проверяем максимальное количество участников
        if (activity.rows[0].max_participants && activity.rows[0].participants_count >= activity.rows[0].max_participants) {
            return res.status(400).json({ message: 'Максимальное количество участников достигнуто' });
        }

        // Проверяем, есть ли уже запись для данного пользователя
        const checkIfAlreadyJoined = await pool.query(
            `SELECT * FROM activity_participants WHERE activity_id = $1 AND user_id = $2`,
            [activity_id, userId]
        );
        // console.log('Already joined:', checkIfAlreadyJoined.rows);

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

        if (!userId || !activityId || attended === undefined) {
            return res.status(400).json({ message: 'Отсутствуют обязательные параметры' });
        }

        // Получаем данные активности
        const activityResult = await pool.query('SELECT * FROM activities WHERE id = $1', [activityId]);
        if (!activityResult.rows.length) {
            return res.status(404).json({ message: 'Активность не найдена' });
        }

        const activity = activityResult.rows[0];

        await pool.query(
            `UPDATE activity_participants 
            SET attended = $1 
            WHERE activity_id = $2 AND user_id = $3`,
            [attended, activityId, userId]
        );

        // Если это марафон и пользователь отмечен как присутствовавший, даем доступ к Maratons
        // ✅ Если это марафон, добавляем или убираем `marathon_user`
        if (activity.is_marathon) {
            if (attended) {
                await pool.query(
                    `UPDATE users 
                     SET extra_roles = array_append(extra_roles, 'marathon_user')
                     WHERE id = $1 AND NOT 'marathon_user' = ANY(extra_roles)`,
                    [userId]
                );
            } else {
                await pool.query(
                    `UPDATE users 
                     SET extra_roles = array_remove(extra_roles, 'marathon_user')
                     WHERE id = $1`,
                    [userId]
                );
            }
        }
        
        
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
        const updatedParticipants = await pool.query(
            `UPDATE activities 
             SET participants_count = GREATEST(participants_count - 1, 0) 
             WHERE id = $1 
             RETURNING participants_count`,
            [activity_id]
        );
        res.json({
            message: 'Вы успешно покинули активность',
            participants_count: updatedParticipants.rows[0].participants_count,
        });
        } catch (error) {
        console.error('Ошибка при выходе из активности:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

let activeFinalizationProcesses = new Set();

const finalizeActivity = async (req, res) => {
    const { activityId } = req.params;

    // Предотвращение повторного выполнения
    if (activeFinalizationProcesses.has(activityId)) {
        return res.status(400).json({ message: 'Процесс завершения уже выполняется для этой активности.' });
    }

    try {
        activeFinalizationProcesses.add(activityId);

        // Получаем данные активности
        const activityResult = await pool.query('SELECT * FROM activities WHERE id = $1', [activityId]);
        if (!activityResult.rows.length) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(404).json({ message: 'Активность не найдена.' });
        }

        const activity = activityResult.rows[0];

        // Проверяем статус активности
        const { rating_points: ratingPoints, currency_reward: currencyReward, status, end_time, is_finalized } = activity;

        if (!status || !['trainings', 'competitions', 'events'].includes(status.toLowerCase())) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Некорректный статус активности.' });
        }

        // Проверяем, завершилась ли активность
        if (new Date() < new Date(end_time)) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Активность ещё не завершилась.' });
        }

        // Проверяем, завершена ли активность
        if (is_finalized) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Активность уже завершена.' });
        }

        // Получаем список участников, которые присутствовали
        const participantsResult = await pool.query(`
            SELECT DISTINCT user_id FROM activity_participants WHERE activity_id = $1 AND attended = TRUE
        `, [activityId]);

        const participants = participantsResult.rows;

        if (participants.length === 0) {
            activeFinalizationProcesses.delete(activityId);
            return res.status(400).json({ message: 'Нет участников для обновления статистики.' });
        }

        // Обновляем статистику для каждого участника
        for (const participant of participants) {
            const userId = participant.user_id;

            try {
                await pool.query(`
                    UPDATE users 
                    SET rating = rating + $1,
                        currency = currency + $2,
                        ${status}_count = COALESCE(${status}_count, 0) + 1
                    WHERE id = $3
                `, [ratingPoints, currencyReward, userId]);

                // console.log(`Пользователь ${userId}: рейтинг +${ratingPoints}, валюта +${currencyReward}`);
            } catch (updateError) {
                console.error(`Ошибка обновления статистики для пользователя ${userId}:`, updateError);
            }
        }

        // Помечаем активность как завершенную
        await pool.query(`UPDATE activities SET is_finalized = TRUE WHERE id = $1`, [activityId]);
        // console.log(`Активность ${activityId} успешно завершена.`);

        activeFinalizationProcesses.delete(activityId);
        res.status(200).json({ message: 'Активность успешно завершена.' });
    } catch (error) {
        activeFinalizationProcesses.delete(activityId);
        console.error('Ошибка завершения активности:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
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

const updateParticipation = async (req, res) => {
    const { userId, activityId, attended } = req.body;

    try {
        const activity = await pool.query("SELECT is_marathon FROM activities WHERE id = $1", [activityId]);

        if (activity.rows.length === 0) {
            return res.status(404).json({ message: "Активность не найдена" });
        }

        // Если это марафон и пользователь был отмечен
        if (activity.rows[0].is_marathon && attended) {
            await pool.query(`
                UPDATE users 
                SET extra_roles = array_append(extra_roles, 'marathon_user')
                WHERE id = $1 AND NOT ('marathon_user' = ANY(extra_roles))
            `, [userId]);
        } else if (activity.rows[0].is_marathon && !attended) {
            await pool.query(`
                UPDATE users 
                SET extra_roles = array_remove(extra_roles, 'marathon_user')
                WHERE id = $1
            `, [userId]);
        }

        res.json({ message: "Участие обновлено" });

    } catch (error) {
        console.error("❌ Ошибка при обновлении участия:", error);
        res.status(500).json({ message: "Ошибка сервера" });
    }
};


const getMonthlyActivityStats = async (req, res) => {
    const userId = req.user.id;

    try {
        const result = await pool.query(`
            SELECT 
                TO_CHAR(a.start_time, 'YYYY-MM') AS month,
                COUNT(CASE WHEN a.status = 'Trainings' THEN 1 END) AS trainings_count,
                COUNT(CASE WHEN a.status = 'Competitions' THEN 1 END) AS competitions_count,
                COUNT(CASE WHEN a.status = 'Events' THEN 1 END) AS events_count,
                COUNT(*) AS total_count
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.attended = TRUE
            GROUP BY TO_CHAR(a.start_time, 'YYYY-MM')
            ORDER BY TO_CHAR(a.start_time, 'YYYY-MM') ASC
        `, [userId]);

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getStatistics = async (req, res) => {
const userId = req.query.userId || req.user.id;

    try {
        // Общая статистика
        const totalStats = await pool.query(`
            SELECT 
                COUNT(CASE WHEN a.status = 'Trainings' THEN 1 END) AS trainings_count,
                COUNT(CASE WHEN a.status = 'Competitions' THEN 1 END) AS competitions_count,
                COUNT(CASE WHEN a.status = 'Events' THEN 1 END) AS events_count
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.attended = TRUE
        `, [userId]);

        // Месячная статистика
        const monthlyStats = await pool.query(`
            SELECT 
                TO_CHAR(a.start_time, 'YYYY-MM') AS month,
                COUNT(CASE WHEN a.status = 'Trainings' THEN 1 END) AS trainings_count,
                COUNT(CASE WHEN a.status = 'Competitions' THEN 1 END) AS competitions_count,
                COUNT(CASE WHEN a.status = 'Events' THEN 1 END) AS events_count,
                COUNT(*) AS total_count
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.attended = TRUE
            GROUP BY TO_CHAR(a.start_time, 'YYYY-MM')
            ORDER BY TO_CHAR(a.start_time, 'YYYY-MM') ASC
        `, [userId]);

        res.json({
            total: totalStats.rows[0], // Общая статистика
            monthly: monthlyStats.rows // Месячная статистика
        });
    } catch (error) {
        console.error('Ошибка в getStatistics:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const getFullStatistics = async (req, res) => {
    const userId = req.user.id;

    try {
        const totalStats = await pool.query(`
            SELECT 
                COALESCE(trainings_count, 0) AS trainings_count,
                COALESCE(competitions_count, 0) AS competitions_count,
                COALESCE(events_count, 0) AS events_count
            FROM users
            WHERE id = $1
        `, [userId]);

        const monthlyStats = await pool.query(`
            SELECT 
                TO_CHAR(a.start_time, 'YYYY-MM') AS month,
                COUNT(CASE WHEN a.status = 'Trainings' THEN 1 END) AS trainings_count,
                COUNT(CASE WHEN a.status = 'Competitions' THEN 1 END) AS competitions_count,
                COUNT(CASE WHEN a.status = 'Events' THEN 1 END) AS events_count,
                COUNT(*) AS total_count
            FROM activity_participants ap
            JOIN activities a ON ap.activity_id = a.id
            WHERE ap.user_id = $1 AND ap.attended = TRUE
            GROUP BY TO_CHAR(a.start_time, 'YYYY-MM')
            ORDER BY TO_CHAR(a.start_time, 'YYYY-MM') ASC
        `, [userId]);

        res.json({
            total: totalStats.rows[0],
            monthly: monthlyStats.rows,
        });
    } catch (error) {
        console.error('Ошибка в getFullStatistics:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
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

const getParticipants = async (req, res) => {
    try {
        // console.log("🔍 [DEBUG] req.params:", req.params);
        // console.log("🔍 [DEBUG] req.query:", req.query);

        let { activityId } = req.params;

        // ✅ Преобразуем в число
        activityId = Number(activityId);

        // ✅ Проверяем, является ли activityId числом
        if (!activityId || isNaN(activityId)) {
            console.error("❌ Ошибка: activityId должен быть числом!", { activityId });
            return res.status(400).json({ message: "Некорректный ID активности" });
        }

        // ✅ Проверяем, существует ли активность
        const activityExists = await pool.query(`SELECT * FROM activities WHERE id = $1`, [activityId]);
        if (!activityExists.rows.length) {
            return res.status(404).json({ message: "Активность не найдена" });
        }

        // ✅ Получаем список участников
        const participants = await pool.query(`
            SELECT u.id, u.username, u.first_name, u.role, u.profile_picture, ap.attended
            FROM activity_participants ap
            JOIN users u ON ap.user_id = u.id
            WHERE ap.activity_id = $1
        `, [activityId]);

        if (!participants.rows.length) {
            return res.status(404).json({ message: "Участники не найдены." });
        }

        // ✅ Отправляем корректный JSON-ответ
        res.json(participants.rows);
    } catch (error) {
        console.error(`❌ Ошибка в ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: "Внутренняя ошибка сервера", details: error.message });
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
const sendNotification = async (title, body, tokens) => {
    if (!tokens || tokens.length === 0) return;

    const message = {
        notification: { title, body },
        tokens: tokens
    };

    try {
        await admin.messaging().sendMulticast(message);
        // console.log('Уведомления успешно отправлены');
    } catch (error) {
        console.error('Ошибка отправки уведомлений:', error);
    }
};

// Переключение состояния зала
const toggleGymState = async (req, res) => {
    try {
        const { isOpen } = req.body;
        const result = await pool.query(
            `UPDATE activities SET is_gym_open = $1 WHERE status = 'gym' RETURNING *`,
            [isOpen]
        );
        if (!result.rows.length) {
            return res.status(404).json({ message: 'Зал не найден.' });
        }
        const gym = result.rows[0];

        // Получаем все токены пользователей
        const users = await pool.query(`SELECT fcm_token FROM users WHERE fcm_token IS NOT NULL`);
        const tokens = users.rows.map(user => user.fcm_token);

        const notificationTitle = isOpen ? 'Зал открыт!' : 'Зал закрыт';
        const notificationBody = isOpen ? 'Вы можете посетить зал прямо сейчас!' : 'Зал временно недоступен.';

        sendNotification(notificationTitle, notificationBody, tokens);

        res.json({ gym });
    } catch (error) {
        console.error('Ошибка при переключении состояния зала:', error);
        res.status(500).json({ message: 'Ошибка при переключении состояния зала.' });
    }
};



// Регистрация посещения зала
const gymVisit = async (req, res) => {
    try {
        const userId = req.user.id;
        const gym = await pool.query(`SELECT * FROM activities WHERE status = 'gym' LIMIT 1`);
        if (!gym.rows.length) {
            return res.status(404).json({ message: 'Зал не найден.' });
        }

        if (!gym.rows[0].is_gym_open) {
            return res.status(400).json({ message: 'Зал закрыт.' });
        }

        const alreadyJoined = await pool.query(
            `SELECT * FROM activity_participants WHERE activity_id = $1 AND user_id = $2`,
            [gym.rows[0].id, userId]
        );
        if (alreadyJoined.rows.length) {
            return res.status(400).json({ message: 'Вы уже записаны в зал.' });
        }

        await pool.query(
            `INSERT INTO activity_participants (activity_id, user_id) VALUES ($1, $2)`,
            [gym.rows[0].id, userId]
        );
        await pool.query(
            `UPDATE activities SET participants_count = participants_count + 1 WHERE id = $1`,
            [gym.rows[0].id]
        );
        res.json({ message: 'Вы успешно записаны в зал.' });
    } catch (error) {
        console.error('Ошибка при записи в зал:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
    }
};

const getGymState = async (req, res) => {
    try {
        // console.log("🔍 [DEBUG] req.params:", req.params);
// console.log("🔍 [DEBUG] req.query:", req.query);
// console.log("🔍 [DEBUG] req.body:", req.body);
        const gym = await pool.query(`SELECT * FROM activities WHERE status = 'gym' LIMIT 1`);
        if (!gym.rows.length) {
            return res.status(404).json({ message: 'Зал не найден.' });
        }

        res.json({
            id: gym.rows[0].id,
            is_gym_open: gym.rows[0].is_gym_open,
            participants_count: gym.rows[0].participants_count,
        });
    } catch (error) {
        console.error('Ошибка при получении состояния зала:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
    }
};




const getGymActivity = async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM activities WHERE status = 'gym' LIMIT 1`);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Тренажерный зал не найден.' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка при получении данных о тренажерном зале:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
    }
  };

  const getGymParticipants = async (req, res) => {
    try {
        const gym = await pool.query(`SELECT id FROM activities WHERE status = 'gym' LIMIT 1`);
        if (!gym.rows.length) {
            return res.status(404).json({ message: 'Зал не найден.' });
        }

        const gymId = gym.rows[0].id;

        const participants = await pool.query(`
            SELECT u.id, u.username, u.profile_picture
            FROM activity_participants ap
            JOIN users u ON ap.user_id = u.id
            WHERE ap.activity_id = $1
        `, [gymId]);

        res.json(participants.rows);
    } catch (error) {
        console.error('Ошибка при получении списка посетителей зала:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
    }
};

const removeGymParticipant = async (req, res) => {
    const { userId } = req.body;

    try {
        const gym = await pool.query(`SELECT id FROM activities WHERE status = 'gym' LIMIT 1`);
        if (!gym.rows.length) {
            return res.status(404).json({ message: 'Зал не найден.' });
        }

        const gymId = gym.rows[0].id;

        const result = await pool.query(
            `DELETE FROM activity_participants WHERE activity_id = $1 AND user_id = $2 RETURNING *`,
            [gymId, userId]
        );

        if (!result.rowCount) {
            return res.status(400).json({ message: 'Пользователь не найден в списке посетителей.' });
        }

        await pool.query(
            `UPDATE activities SET participants_count = GREATEST(participants_count - 1, 0) WHERE id = $1`,
            [gymId]
        );

        res.json({ message: 'Пользователь удален из зала.' });
    } catch (error) {
        console.error('Ошибка при удалении пользователя из зала:', error);
        res.status(500).json({ message: 'Ошибка сервера.' });
    }
};


  const deleteOldActivities = async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM activities
            WHERE end_time IS NOT NULL
              AND end_time < NOW() - INTERVAL '7 days'
              AND (status IS NULL OR status != 'gym')
            RETURNING id, title, end_time;
        `);
        res.json({
            message: `Удалено старых активностей: ${result.rowCount}`,
            deletedActivities: result.rows,
        });
    } catch (error) {
        console.error('Ошибка при удалении старых активностей:', error);
        res.status(500).json({ message: 'Ошибка сервера при удалении старых активностей' });
    }
};



module.exports = { createActivity, getActivities, participateInActivity, confirmParticipation,
    getUserStatistics, getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getParticipants, getFullStatistics, getStatistics, toggleGymState, gymVisit,
    getGymState, getGymActivity, deleteOldActivities, getGymParticipants, removeGymParticipant,
    updateParticipation
 };
 