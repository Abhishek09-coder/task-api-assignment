// BUG FIX: Updated VALID_STATUSES to match the assignment requirements
const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

const validateCreateTask = (body) => {
  if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
    return 'title is required and must be a non-empty string';
  }
  
  // BUG FIX: Changed truthy check (body.status) to strict undefined check 
  // This prevents empty strings ("") or false from bypassing the validation
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    return `status must be one of: ${VALID_STATUSES.join(', ')}`;
  }
  
  // BUG FIX: Applied same strict undefined check for priority
  if (body.priority !== undefined && !VALID_PRIORITIES.includes(body.priority)) {
    return `priority must be one of: ${VALID_PRIORITIES.join(', ')}`;
  }
  
  // BUG FIX: Explicitly allowed null (as per requirements), but blocked empty strings from bypassing
  if (body.dueDate !== undefined && body.dueDate !== null && isNaN(Date.parse(body.dueDate))) {
    return 'dueDate must be a valid ISO date string';
  }
  
  return null;
};

const validateUpdateTask = (body) => {
  if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim() === '')) {
    return 'title must be a non-empty string';
  }
  
  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    return `status must be one of: ${VALID_STATUSES.join(', ')}`;
  }
  
  if (body.priority !== undefined && !VALID_PRIORITIES.includes(body.priority)) {
    return `priority must be one of: ${VALID_PRIORITIES.join(', ')}`;
  }
  
  if (body.dueDate !== undefined && body.dueDate !== null && isNaN(Date.parse(body.dueDate))) {
    return 'dueDate must be a valid ISO date string';
  }
  
  return null;
};

// FEATURE: Validator for assigning a task
const validateAssignTask = (body) => {
  if (!body.userId || typeof body.userId !== 'string' || body.userId.trim() === '') {
    return 'userId is required and must be a non-empty string';
  }
  return null;
};
module.exports = { validateCreateTask, validateUpdateTask, validateAssignTask };