const request = require('supertest');
const app = require('../src/app');
const taskService = require('../src/services/taskService');

describe('Task API Endpoints', () => {
  // Har test se pehle database (array) ko clear kar do taaki tests ek dusre ko affect na karein
  beforeEach(() => {
    taskService._reset();
  });

  describe('POST /tasks', () => {
    it('should create a new task with valid data', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: 'Learn Jest', priority: 'high' });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('Learn Jest');
      expect(res.body.status).toBe('pending'); // Checking our fixed default status
    });

    it('should return 400 if invalid status is provided (Edge Case Fix)', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: 'Bad Task', status: 'invalid_status' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toMatch(/status must be one of/);
    });

    it('should return 400 if priority is an empty string (Falsy Bypass Fix)', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: 'Sneaky Task', priority: '' });

      expect(res.statusCode).toEqual(400);
    });
  });

  describe('GET /tasks (Pagination & Filtering Fix)', () => {
    beforeEach(() => {
      // Setup some dummy data
      taskService.create({ title: 'Task 1', status: 'pending' });
      taskService.create({ title: 'Task 2', status: 'pending' });
      taskService.create({ title: 'Task 3', status: 'completed' });
    });

    it('should apply both status filter and pagination correctly', async () => {
      // We want pending tasks, but only 1 per page, and we want page 1
      const res = await request(app).get('/tasks?status=pending&limit=1&page=1');
      
      expect(res.statusCode).toEqual(200);
      expect(res.body.length).toBe(1); // Should only return 1 item due to limit
      expect(res.body[0].title).toBe('Task 1');
      expect(res.body[0].status).toBe('pending');
    });
  });

  describe('PATCH /tasks/:id/complete (Priority Mutation Fix)', () => {
    it('should mark task as completed without changing original priority', async () => {
      const task = taskService.create({ title: 'Important Task', priority: 'high' });

      const res = await request(app).patch(`/tasks/${task.id}/complete`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toBe('completed');
      expect(res.body.priority).toBe('high'); // Priority should NOT drop to medium
      expect(res.body.completedAt).not.toBeNull();
    });
  });

  describe('PATCH /tasks/:id/assign (New Feature)', () => {
    it('should assign a task to a user successfully', async () => {
      const task = taskService.create({ title: 'Task to Assign' });

      const res = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({ userId: 'user_123' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.assignedTo).toBe('user_123');
    });

    it('should return 400 if userId is missing', async () => {
      const task = taskService.create({ title: 'Task to Assign' });

      const res = await request(app)
        .patch(`/tasks/${task.id}/assign`)
        .send({}); // Missing userId

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toMatch(/userId is required/);
    });

    it('should return 404 if task does not exist', async () => {
      const res = await request(app)
        .patch('/tasks/fake-id-999/assign')
        .send({ userId: 'user_123' });

      expect(res.statusCode).toEqual(404);
    });
  });
});