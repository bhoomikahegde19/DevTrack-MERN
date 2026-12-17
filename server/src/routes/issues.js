const express = require('express');
const router = express.Router();
const {
  getAllIssues,
  getIssueStats,
  getIssueById,
  createIssue,
  updateIssue,
  deleteIssue
} = require('../controllers/IssueController');
const {
  validateObjectId,
  createIssueValidationRules,
  updateIssueValidationRules,
  validate
} = require('../middleware/validation');

// Dashboard statistics derived from database records
// GET /api/issues/stats (must be registered before /:id)
router.get('/stats', getIssueStats);

// Get all issues (with search, filters, and sorting)
// GET /api/issues?search=term&priority=High&status=Open&sort=newest
router.get('/', getAllIssues);

// Get single issue by ID
// GET /api/issues/:id
router.get('/:id', validateObjectId, getIssueById);

// Create new issue
// POST /api/issues
router.post('/', createIssueValidationRules, validate, createIssue);

// Update issue (full or partial update)
// PUT /api/issues/:id
router.put('/:id', validateObjectId, updateIssueValidationRules, validate, updateIssue);

// Delete issue
// DELETE /api/issues/:id
router.delete('/:id', validateObjectId, deleteIssue);

module.exports = router;
