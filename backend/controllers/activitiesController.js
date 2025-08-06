const pool = require('../db');
const fs = require('fs');
const path = require('path');
// const admin = require('../firebaseAdmin');

// Создать активность
const createActivity = async (req, res) => {
    const { title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, is_marathon } = req.body;
    const userId = req.user.id;

    try {
        const role = req.user.role;

        if (!['admin', 'coach', 'moderator', 'superadmin'].includes(role)) {
            return res.status(403).json({ message: 'Permission denied' });
        }

        const result = await pool.query(
            `INSERT INTO activities (title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, created_by, is_marathon)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
            [title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, userId, is_marathon || false]
        );

        res.status(201).json({ message: 'Activity created successfully', activity: result.rows[0] });
    } catch (error) {
        console.error(`Ошибка в функции ${req.method} ${req.originalUrl}:`, error.message, error.stack);
        res.status(500).json({ message: 'Внутренняя ошибка сервера', details: error.message });
    }
};

const saveTemplate = async (req, res) => {
    let { title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, is_marathon } = req.body;
    const userId = req.user.id;

    try {
        // ✅ Преобразуем start_time и end_time в формат TIME (HH:mm:ss)
        start_time = new Date(start_time).toISOString().split('T')[1].slice(0, 8);
        end_time = new Date(end_time).toISOString().split('T')[1].slice(0, 8);

        const result = await pool.query(
            `INSERT INTO activity_templates (title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, is_marathon, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
            [title, description, start_time, end_time, max_participants, exp_points, currency_reward, status, coach, is_marathon, userId]
        );

        res.status(201).json({ message: 'Шаблон сохранён успешно', template: result.rows[0] });
    } catch (error) {
        console.error('Ошибка сохранения шаблона:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};


const getTemplates = async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM activity_templates`);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения шаблонов:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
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

  const checkFinalized = await pool.query(`SELECT is_finalized FROM activities WHERE id = $1`, [activityId]);
    if (checkFinalized.rows[0].is_finalized) {
    return res.status(400).json({ message: 'Активность уже завершена.' });
    }


  if (activeFinalizationProcesses.has(activityId)) {
    return res.status(400).json({ message: 'Процесс завершения уже выполняется для этой активности.' });
  }

  try {
    activeFinalizationProcesses.add(activityId);

    const activityResult = await pool.query('SELECT * FROM activities WHERE id = $1', [activityId]);
    if (!activityResult.rows.length) {
      activeFinalizationProcesses.delete(activityId);
      return res.status(404).json({ message: 'Активность не найдена.' });
    }

    const activity = activityResult.rows[0];
    const { exp_points: expPoints, currency_reward: currencyReward, status, end_time } = activity;

    if (!status || !['trainings', 'competitions', 'events'].includes(status.toLowerCase())) {
      activeFinalizationProcesses.delete(activityId);
      return res.status(400).json({ message: 'Некорректный статус активности.' });
    }

    // ⚠️ Удаляем проверку is_finalized
    if (new Date() < new Date(end_time)) {
      activeFinalizationProcesses.delete(activityId);
      return res.status(400).json({ message: 'Активность ещё не завершилась.' });
    }

    // Получаем всех участников, кто еще не получил награду
    const participantsResult = await pool.query(`
      SELECT DISTINCT user_id 
      FROM activity_participants 
      WHERE activity_id = $1 AND attended = TRUE AND reward_given = FALSE
    `, [activityId]);

    const participants = participantsResult.rows;

    if (participants.length === 0) {
      activeFinalizationProcesses.delete(activityId);
      return res.status(200).json({ message: 'Награды уже выданы всем участникам.' });
    }

    for (const participant of participants) {
      const userId = participant.user_id;

      try {
        await pool.query(`
          UPDATE users 
          SET exp = COALESCE(exp, 0) + $1,
              currency = currency + $2,
              ${status}_count = COALESCE(${status}_count, 0) + 1
          WHERE id = $3
        `, [expPoints, currencyReward, userId]);

        await pool.query(`
          UPDATE activity_participants
          SET reward_given = TRUE
          WHERE activity_id = $1 AND user_id = $2
        `, [activityId, userId]);

      } catch (updateError) {
        console.error(`❌ Ошибка начисления для пользователя ${userId}:`, updateError);
      }
    }

    // ⛔ НЕ отмечаем is_finalized — можно будет вызывать повторно
    await pool.query(`UPDATE activities SET isfinalized = TRUE WHERE id = $1`, [activityId]);

    activeFinalizationProcesses.delete(activityId);
    res.status(200).json({ message: `✅ Начислено ${participants.length} участникам.` });
  } catch (error) {
    activeFinalizationProcesses.delete(activityId);
    console.error('❌ Ошибка finalizeActivity:', error);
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
            SELECT u.id, u.username, u.first_name, u.role, u.class, u.profile_picture, ap.attended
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
  const userId = req.user.id;
  try {
    const result = await pool.query(`
      SELECT 
        a.*,
        COALESCE(
          (SELECT json_agg(json_build_object('user_id', ap.user_id)) 
           FROM activity_participants ap WHERE ap.activity_id = a.id
          ), '[]'
        ) as participants,
        EXISTS (
          SELECT 1 FROM activity_participants ap WHERE ap.activity_id = a.id AND ap.user_id = $1
        ) AS "userJoined"
      FROM activities a
      ORDER BY a.start_time ASC
    `, [userId]);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка', details: error.message });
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
        console.log("🔍 [DEBUG] Запрос состояния зала...");
        console.log("🔍 [DEBUG] req.user:", req.user);

        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Ошибка авторизации: пользователь не найден' });
        }

        // Проверяем, есть ли активный зал
        const gym = await pool.query(`
            SELECT id, is_gym_open 
            FROM activities 
            WHERE status = 'gym' 
            LIMIT 1
        `);

        if (!gym.rows.length) {
            console.log("❌ Зал не найден.");
            return res.status(404).json({ message: 'Зал не найден.' });
        }

        const gymId = gym.rows[0].id;

        // Проверяем, записан ли пользователь в зал
        const participant = await pool.query(`
            SELECT COUNT(*) AS count 
            FROM activity_participants 
            WHERE activity_id = $1 AND user_id = $2
        `, [gymId, req.user.id]);

        const isJoined = participant.rows[0].count > 0;

        res.json({
            id: gymId,
            is_gym_open: gym.rows[0].is_gym_open,
            is_user_in_gym: isJoined,  // ✅ Новое поле
            participants_count: participant.rows[0].count
        });

        console.log("✅ [DEBUG] Состояние зала отправлено:", {
            id: gymId,
            is_gym_open: gym.rows[0].is_gym_open,
            is_user_in_gym: isJoined,
            participants_count: participant.rows[0].count
        });

    } catch (error) {
        console.error('❌ Ошибка при получении состояния зала:', error);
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

const createMultipleActivities = async (req, res) => {
  try {
    const form = req.body;

    const {
      title,
      description,
      coach,
      location,
      duration,
      exp_points,
      currency_reward,
      max_participants,
      status,
      is_marathon,
      show_on_main
    } = form;

    const userId = req.user.id;
    const dates = JSON.parse(form.dates); // Даты приходят как JSON строка

    let image_url = null;

    // Обработка изображения
    if (req.files && req.files.image) {
      const image = req.files.image;

      const uploadDir = path.join(__dirname, '..', 'uploads', 'activities');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

      const filename = `${Date.now()}_${image.name}`;
      const filepath = path.join(uploadDir, filename);

      await image.mv(filepath);
      image_url = `/uploads/activities/${filename}`;
    }

    const created = [];

    for (const date of dates) {
      const startTime = new Date(date);
      const endTime = new Date(startTime);
      endTime.setMinutes(startTime.getMinutes() + parseInt(duration));

      const result = await pool.query(
        `INSERT INTO activities 
        (title, description, coach, location, duration, exp_points, currency_reward, max_participants, start_time, end_time, status, is_marathon, show_on_main, image_url, created_by)
        VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *`,
        [
          title,
          description,
          coach,
          location || null,
          duration,
          exp_points,
          currency_reward,
          max_participants,
          startTime.toISOString(),
          endTime.toISOString(),
          status || 'planned',
          is_marathon === 'true' || is_marathon === true,
          show_on_main === 'true' || show_on_main === true,
          image_url,
          userId
        ]
      );

      created.push(result.rows[0]);
    }

    res.status(201).json({ message: `Создано активностей: ${created.length}`, activities: created });
  } catch (error) {
    console.error('❌ Ошибка при создании активностей:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании активностей', details: error.message });
  }
};

const getUpcomingActivitiesPublic = async (req, res) => {
    try {
        const now = new Date().toISOString();

        const result = await pool.query(`
            SELECT id, title, coach, description, start_time, exp_points, currency_reward 
            FROM activities
            WHERE start_time > $1
            ORDER BY start_time ASC
            LIMIT 3
        `, [now]);

        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка при получении публичных активностей:', error.message);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

const minecraftActivitiesDisplay = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, title, start_time
      FROM activities
      WHERE start_time > NOW()
      ORDER BY start_time ASC
      LIMIT 5
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Ошибка при получении ближайших активностей:", error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getPublicActivities = async (req, res) => {
  try {
    const result = await pool.query(`
        SELECT id, title, description, status, image_url, show_on_main
        FROM activities 
        WHERE show_on_main = true AND status IN ('events', 'competitions')
        ORDER BY start_time ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка при получении публичных активностей:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
// controllers/activitiesController.js

const getActivityById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(`
            SELECT id, title, description, coach, start_time, end_time,
                   exp_points, currency_reward, location, image_url
            FROM activities
            WHERE id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Aktivitāte nav atrasta' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Kļūda pieprasot aktivitāti:', error);
        res.status(500).json({ message: 'Servera kļūda' });
    }
};

module.exports = { createActivity, getActivities, participateInActivity, confirmParticipation,
    getUserStatistics, getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getParticipants, getFullStatistics, getStatistics, toggleGymState, gymVisit,
    getGymState, getGymActivity, deleteOldActivities, getGymParticipants, removeGymParticipant,
    updateParticipation, saveTemplate, getTemplates, createMultipleActivities, minecraftActivitiesDisplay, // ← 🟢 Добавить сюда!
    getUpcomingActivitiesPublic, getPublicActivities, getActivityById
 };
 