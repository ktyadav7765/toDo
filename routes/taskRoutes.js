const express = require('express');
const router = express.Router();

const {
  createTask,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

const { protect } = require('../middleware/auth');
const { taskValidator, mongoIdValidator } = require('../middleware/validators');

router.use(protect);

router.route('/')
  .get(getMyTasks)
  .post(taskValidator, createTask);

router.route('/:id')
  .get(mongoIdValidator, getTaskById)
  .put(mongoIdValidator, taskValidator, updateTask)
  .delete(mongoIdValidator, deleteTask);

module.exports = router;

