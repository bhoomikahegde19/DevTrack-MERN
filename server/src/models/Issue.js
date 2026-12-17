const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot be longer than 120 characters']
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot be longer than 2000 characters']
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Priority must be Low, Medium or High'
      },
      default: 'Medium'
    },
    status: {
      type: String,
      enum: {
        values: ['Open', 'In Progress', 'Resolved'],
        message: 'Status must be Open, In Progress or Resolved'
      },
      default: 'Open'
    }
  },
  { timestamps: true } // createdAt and updatedAt are managed automatically
);

issueSchema.index({ createdAt: -1 });
issueSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Issue', issueSchema);
