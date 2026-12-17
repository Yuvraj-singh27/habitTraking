import express from 'express';
import {
  createHabit,
  getHabits,
  toggleHabitCheckin,
  updateHabitStatus,
  getHabitReport,
  getDashboardSummary,
} from '../controllers/habitController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All habit routes require authentication
router.use(protect);

router.get('/dashboard', getDashboardSummary);
router.route('/').get(getHabits).post(createHabit);
router.post('/:id/toggle', toggleHabitCheckin);
router.patch('/:id/status', updateHabitStatus);
router.get('/:id/report', getHabitReport);

export default router;
