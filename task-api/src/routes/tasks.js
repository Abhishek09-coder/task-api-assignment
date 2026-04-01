const express = require('express');
const router = express.Router();
const taskService = require('../services/taskService');
const { validateCreateTask, validateUpdateTask, validateAssignTask } = require('../utils/validators');

router.get('/stats', (req, res) => {
  const stats = taskService.getStats();
  res.json(stats);
});

router.get('/', (req, res) => {
  const { status, page, limit } = req.query;

  // BUG FIX: Removed premature returns to allow filtering and pagination to work together.
  // Step 1: Filter by status if provided, otherwise get all tasks
  let resultTasks = status ? taskService.getByStatus(status) : taskService.getAll();

  // Step 2: Apply pagination on the resulting array if page or limit is provided
  if (page !== undefined || limit !== undefined) {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    
    // Applying the 1-based index pagination logic here
    const offset = (pageNum - 1) * limitNum;
    resultTasks = resultTasks.slice(offset, offset + limitNum);
  }

  // Step 3: Return the final processed array
  res.json(resultTasks);
});

router.post('/', (req, res) => {
  const error = validateCreateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.create(req.body);
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const error = validateUpdateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const task = taskService.update(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

router.delete('/:id', (req, res) => {
  const deleted = taskService.remove(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(204).send();
});

router.patch('/:id/complete', (req, res) => {
  const task = taskService.completeTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

// FEATURE: Assign Task Endpoint
router.patch('/:id/assign', (req, res) => {
  // 1. Validate the request body
  const error = validateAssignTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  // 2. Call the service to assign the task
  const task = taskService.assignTask(req.params.id, req.body.userId);
  
  // 3. Handle if task doesn't exist
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  // 4. Return the updated task
  res.json(task);
});

module.exports = router;