const mongoose = require('mongoose');

const FlashcardSchema = new mongoose.Schema(
  {
    front: {
      type: String,
      required: [true, 'Please provide the front content of the flashcard'],
      trim: true,
    },
    back: {
      type: String,
      required: [true, 'Please provide the back content of the flashcard'],
      trim: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Flashcard = mongoose.model('Flashcard', FlashcardSchema);

module.exports = { Flashcard };
