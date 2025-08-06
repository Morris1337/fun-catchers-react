const express = require('express');
const { createActivity, getActivities, participateInActivity, confirmParticipation, 
    getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getUserStatistics, joinActivity, getParticipants, getFullStatistics, getStatistics,
    toggleGymState, gymVisit, getGymState, getGymActivity, deleteOldActivities, getGymParticipants,
     removeGymParticipant, saveTemplate, getTemplates, createMultipleActivities, minecraftActivitiesDisplay,
    getUpcomingActivitiesPublic, getPublicActivities, getActivityById   } = require('../controllers/activitiesController');
const authenticateToken = require('../middleware/authenticateToken');
const { checkPermission, requirePermission  } = require('../middleware/roleMiddleware');


const router = express.Router();

// Только администратор, тренер или модератор могут создавать активности
router.post('/create', authenticateToken, (req, res, next) => {
    console.log("[DEBUG] Проверяем пользователя:", req.user);
    console.log("[DEBUG] Разрешения пользователя:", req.user.permissions);
    next();
}, requirePermission(['create_activity']), createActivity);

router.post('/save-template', authenticateToken, saveTemplate);
router.get('/templates', authenticateToken, getTemplates);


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


// Подтвердить участие (только для админов/тренеров)
router.post('/confirm', authenticateToken, requirePermission('confirm_participation'), confirmParticipation);

router.get('/statistics', authenticateToken, getUserStatistics);
// router.get('/statistics', authenticateToken, getStatistics);

router.get('/admin/statuses', authenticateToken, getStatuses);
router.post('/admin/statuses', authenticateToken, requirePermission('add_status'), addStatus);

router.post('/leave', authenticateToken, leaveActivity);

router.post('/finalize/:activityId', authenticateToken, requirePermission('finalize_activity'), finalizeActivity);

router.get('/public', getUpcomingActivitiesPublic);
router.get('/main/public', getPublicActivities);

router.get('/statistics/monthly', authenticateToken, getMonthlyActivityStats);

router.get('/statistics/full', authenticateToken, getStatistics);

router.post('/gym-visit', authenticateToken, gymVisit);
router.get('/gym-state', authenticateToken, getGymState);
router.post('/toggle-gym', authenticateToken, requirePermission('toggle_gym'), toggleGymState);
router.get('/gym', authenticateToken, getGymActivity);

router.get('/gym-participants', authenticateToken, getGymParticipants);
router.post('/remove-gym-participant', authenticateToken, requirePermission('remove_gym_participant'), removeGymParticipant);

router.post('/create-multiple', authenticateToken, requirePermission(['create_activity']), createMultipleActivities);

router.delete('/delete-old', authenticateToken, requirePermission('delete_old_activities'), deleteOldActivities);

router.get('/upcoming-activities', minecraftActivitiesDisplay);

router.get('/:id', getActivityById); // для ActivityDetails

module.exports = router;
