const Issue = require('../models/Issue');

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
const VALID_STATUSES = ['Open', 'In Progress', 'Resolved'];

/**
 * Escape special regex characters so user search input is matched literally.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Get all issues with optional search, priority/status filters, and sorting.
 * Query params:
 *   - search:   case-insensitive match on title or description
 *   - priority: filter by Low / Medium / High
 *   - status:   filter by Open / In Progress / Resolved
 *   - sort:     'newest' (default) or 'oldest'
 */
exports.getAllIssues = async (req, res, next) => {
  try {
    const { search = '', priority = '', status = '', sort = 'newest' } = req.query;

    const filter = {};
    const trimmedSearch = typeof search === 'string' ? search.trim() : '';

    if (trimmedSearch) {
      const safePattern = escapeRegex(trimmedSearch);
      filter.$or = [
        { title: { $regex: safePattern, $options: 'i' } },
        { description: { $regex: safePattern, $options: 'i' } }
      ];
    }

    if (priority && VALID_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (status && VALID_STATUSES.includes(status)) {
      filter.status = status;
    }

    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const issues = await Issue.find(filter).sort(sortOrder).lean();

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get aggregated dashboard statistics directly from MongoDB records.
 */
exports.getIssueStats = async (req, res, next) => {
  try {
    const [statusAgg, priorityAgg, recentIssues] = await Promise.all([
      Issue.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Issue.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Issue.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    const statusCounts = { Open: 0, 'In Progress': 0, Resolved: 0 };
    for (const item of statusAgg) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, item._id)) {
        statusCounts[item._id] = item.count;
      }
    }

    const priorityDistribution = { High: 0, Medium: 0, Low: 0 };
    for (const item of priorityAgg) {
      if (Object.prototype.hasOwnProperty.call(priorityDistribution, item._id)) {
        priorityDistribution[item._id] = item.count;
      }
    }

    const total = statusCounts.Open + statusCounts['In Progress'] + statusCounts.Resolved;
    const resolutionRate = total > 0
      ? Math.round((statusCounts.Resolved / total) * 100)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        open: statusCounts.Open,
        inProgress: statusCounts['In Progress'],
        resolved: statusCounts.Resolved,
        resolutionRate,
        priorityDistribution,
        recentIssues
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single issue by its MongoDB ID.
 */
exports.getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id).lean();
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: issue
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Create a new issue.
 */
exports.createIssue = async (req, res, next) => {
  try {
    const {
      title,
      description = '',
      priority = 'Medium',
      status = 'Open'
    } = req.body;

    const newIssue = new Issue({
      title,
      description,
      priority,
      status
    });

    const savedIssue = await newIssue.save();
    res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      data: savedIssue
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing issue by ID (supports partial updates).
 */
exports.updateIssue = async (req, res, next) => {
  try {
    const { title, description, priority, status } = req.body;

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    if (title !== undefined) issue.title = title;
    if (description !== undefined) issue.description = description;
    if (priority !== undefined) issue.priority = priority;
    if (status !== undefined) issue.status = status;

    const updatedIssue = await issue.save();
    return res.status(200).json({
      success: true,
      message: 'Issue updated successfully',
      data: updatedIssue
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete an issue by ID.
 */
exports.deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Issue deleted successfully',
      data: { _id: issue._id }
    });
  } catch (error) {
    return next(error);
  }
};
