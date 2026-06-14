const mongoose = require('mongoose');

const TopicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a topic name'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    revisionCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Topic = mongoose.model('Topic', TopicSchema);

module.exports = { Topic };
