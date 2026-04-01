const { v4: uuidv4 } = require('uuid');

let tasks = [];

const getAll = () => [...tasks];

const findById = (id) => tasks.find((t) => t.id === id);

// BUG FIX 1: Changed .includes() to strict equality === to prevent partial matches (e.g., 'in' matching 'in-progress')
const getByStatus = (status) => tasks.filter((t) => t.status === status);

const getPaginated = (page, limit) => {
  // BUG FIX 2: Changed (page * limit) to ((page - 1) * limit) for correct 1-based pagination indexing
  const offset = (page - 1) * limit;
  return tasks.slice(offset, offset + limit);
};

const getStats = () => {
  const now = new Date();
  // BUG FIX 3: Updated status keys to match the requirements ('pending', 'in-progress', 'completed') instead of ('todo', 'done')
  const counts = { pending: 0, 'in-progress': 0, completed: 0 };
  let overdue = 0;

  tasks.forEach((t) => {
    if (counts[t.status] !== undefined) counts[t.status]++;

    // Updated 'done' to 'completed'
    if (t.dueDate && t.status !== 'completed' && new Date(t.dueDate) < now) {
      overdue++;
    }
  });

  return { ...counts, overdue };
};

//Updated default status from 'todo' to 'pending'
const create = ({ title, description = '', status = 'pending', priority = 'medium', dueDate = null }) => {
  const task = {
    id: uuidv4(),
    title,
    description,
    status,
    priority,
    dueDate,
    completedAt: null,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
};

const update = (id, fields) => {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated = { ...tasks[index], ...fields };
  tasks[index] = updated;
  return updated;
};

const remove = (id) => {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasks.splice(index, 1);
  return true;
};

const completeTask = (id) => {
  const task = findById(id);
  if (!task) return null;

  const updated = {
    ...task,
    // BUG FIX 4: Removed "priority: 'medium'" to prevent unintended side effects on the task's original priority
    status: 'completed', //Changed status from 'done' to 'completed'
    completedAt: new Date().toISOString(),
  };

  const index = tasks.findIndex((t) => t.id === id);
  tasks[index] = updated;
  return updated;
};

// FEATURE: Assign task to a user
const assignTask = (id, userId) => {
  const task = findById(id);
  if (!task) return null;

  // Design Decision: Adding a new 'assignedTo' field to track the user
  const updated = {
    ...task,
    assignedTo: userId,
  };

  const index = tasks.findIndex((t) => t.id === id);
  tasks[index] = updated;
  return updated;
};

const _reset = () => {
  tasks = [];
};

module.exports = {
  getAll,
  findById,
  getByStatus,
  getPaginated,
  getStats,
  create,
  update,
  remove,
  completeTask,
  assignTask, // Added
  _reset,
};
