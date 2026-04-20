const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.body,
    user: req.user.id
  });

  res.status(201).json({
    success: true,
    data: task
  });
});


const getMyTasks = asyncHandler(async (req, res) => {
  const filter = { user: req.user.id };

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;

  if (req.query.search) {
    filter.title = { $regex: req.query.search, $options: 'i' };
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  let query = Task.find(filter);

  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  const tasks = await query.skip(skip).limit(limit);
  const total = await Task.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: tasks.length,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalTasks: total
    },
    data: tasks
  });
});


  const tasks = await Task.find(filter).sort('-createdAt');

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.user.toString() !== req.user.id) {
    throw new AppError('Not authorized to access this task', 403);
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.user.toString() !== req.user.id) {
    throw new AppError('Not authorized to update this task', 403);
  }

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: updatedTask
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.user.toString() !== req.user.id) {
    throw new AppError('Not authorized to delete this task', 403);
  }

  await Task.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
});

module.exports = {
  createTask,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask
};
