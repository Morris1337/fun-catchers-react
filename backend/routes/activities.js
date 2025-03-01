const express = require('express');
const { createActivity, getActivities, participateInActivity, confirmParticipation, 
    getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getUserStatistics, joinActivity, getParticipants, getFullStatistics, getStatistics,
    toggleGymState, gymVisit, getGymState, getGymActivity, deleteOldActivities, getGymParticipants, removeGymParticipant   } = require('../controllers/activitiesController');
const authenticateToken = require('../middleware/authenticateToken');
const { checkPermission, requirePermission  } = require('../middleware/roleMiddleware');


const router = express.Router();

// Только администратор, тренер или модератор могут создавать активности
router.post('/create', authenticateToken, (req, res, next) => {
    console.log("[DEBUG] Проверяем пользователя:", req.user);
    console.log("[DEBUG] Разрешения пользователя:", req.user.permissions);
    next();
}, requirePermission(['create_activity']), createActivity);
// router.post('/create', async (req, res, next) => {
//     await requirePermission('create_activity')(req, res, next);
// }, async (req, res) => {
//         try {
//         // Логика создания активности...
//         res.json({ message: "✅ Активность успешно создана!" });
//     } catch (err) {
//         console.error("Ошибка при создании активности:", err);
//         res.status(500).json({ message: "Ошибка сервера" });
//     }
// });

// Только администратор может добавлять статусы
router.post('/add-status', authenticateToken, requirePermission(['add_status']), addStatus);

  
// Получить все активности
router.get('/', authenticateToken, getActivities);

// Участвовать в активности
router.post('/participate', authenticateToken, participateInActivity);
// router.get('/participants/:activityId', authenticateToken, checkPermission(['admin', 'coach', 'moderator']), getParticipants);
router.get('/participants/:activityId', authenticateToken, getParticipants);
// Обновление данных об участии
router.post('/confirm', authenticateToken, confirmParticipation);

// router.post('/api/activities/create', authenticateToken, checkPermission(['superadmin', 'admin', 'coach', 'moderator']), async (req, res) => {
//     const { title, description, start_time, end_time, max_participants, rating_points, currency_reward, status } = req.body;

//     if (!title || !description || !start_time || !end_time || !max_participants || !rating_points || !currency_reward || !status) {
//         return res.status(400).json({ message: 'All fields are required' });
//     }

//     try {
//         await pool.query(
//             `INSERT INTO activities (title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, created_by) 
//              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
//             [title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, req.user.id]
//         );
//         res.status(201).json({ message: 'Activity created successfully' });
//     } catch (error) {
//         console.error('Error creating activity:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// });


// Подтвердить участие (только для админов/тренеров)
router.post('/confirm', authenticateToken, requirePermission('confirm_participation'), confirmParticipation);

router.get('/statistics', authenticateToken, getUserStatistics);
// router.get('/statistics', authenticateToken, getStatistics);

router.get('/admin/statuses', authenticateToken, getStatuses);
router.post('/admin/statuses', authenticateToken, requirePermission('add_status'), addStatus);

router.post('/leave', authenticateToken, leaveActivity);

router.post('/finalize/:activityId', authenticateToken, requirePermission('finalize_activity'), finalizeActivity);

router.get('/statistics/monthly', authenticateToken, getMonthlyActivityStats);

router.get('/statistics/full', authenticateToken, getStatistics);

router.post('/gym-visit', authenticateToken, gymVisit);
router.get('/gym-state', authenticateToken, getGymState);
router.post('/toggle-gym', authenticateToken, requirePermission('toggle_gym'), toggleGymState);
router.get('/gym', authenticateToken, getGymActivity);

router.get('/gym-participants', authenticateToken, getGymParticipants);
router.post('/remove-gym-participant', authenticateToken, requirePermission('remove_gym_participant'), removeGymParticipant);


router.delete('/delete-old', authenticateToken, requirePermission('delete_old_activities'), deleteOldActivities);


module.exports = router;
