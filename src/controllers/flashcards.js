const { Topic } = require('../models/Topic');
const { Flashcard } = require('../models/Flashcard');

// @route   GET /api/flashcards/pinned
// @desc    Get all pinned flashcards for the user across subjects
// @access  Private
const getPinnedFlashcards = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Find pinned flashcards and populate topic + subject details
    const pinnedCards = await Flashcard.find({
      userId: req.user.id,
      isPinned: true,
    }).populate({
      path: 'topicId',
      select: 'name subjectId',
      populate: {
        path: 'subjectId',
        select: 'name',
      },
    });

    return res.json(pinnedCards);
  } catch (error) {
    console.error('Fetch pinned cards error:', error.message);
    return res.status(500).json({ message: 'Server error fetching pinned cards' });
  }
};

// @route   GET /api/flashcards/topic/:topicId
// @desc    Get all flashcards for a specific topic
// @access  Private
const getFlashcardsByTopic = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Verify topic ownership
    const topic = await Topic.findOne({ _id: req.params.topicId, userId: req.user.id });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found or unauthorized' });
    }

    const cards = await Flashcard.find({ topicId: topic._id }).sort({ createdAt: 1 });
    return res.json(cards);
  } catch (error) {
    console.error('Fetch flashcards error:', error.message);
    return res.status(500).json({ message: 'Server error fetching flashcards' });
  }
};

// @route   POST /api/flashcards/topic/:topicId
// @desc    Create a new flashcard under a topic
// @access  Private
const createFlashcard = async (req, res) => {
  try {
    const { front, back } = req.body;
    if (!front || !back) {
      return res.status(400).json({ message: 'Front and back card contents are required' });
    }

    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Verify topic ownership
    const topic = await Topic.findOne({ _id: req.params.topicId, userId: req.user.id });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found or unauthorized' });
    }

    const card = await Flashcard.create({
      front,
      back,
      topicId: topic._id,
      userId: req.user.id,
      isPinned: false,
    });

    return res.status(201).json(card);
  } catch (error) {
    console.error('Create flashcard error:', error.message);
    return res.status(500).json({ message: 'Server error creating flashcard' });
  }
};

// @route   PUT /api/flashcards/:id
// @desc    Update a flashcard (content or pin status)
// @access  Private
const updateFlashcard = async (req, res) => {
  try {
    const { front, back, isPinned } = req.body;
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    let card = await Flashcard.findOne({ _id: req.params.id, userId: req.user.id });
    if (!card) {
      return res.status(404).json({ message: 'Flashcard not found or unauthorized' });
    }

    if (front !== undefined) card.front = front;
    if (back !== undefined) card.back = back;
    if (isPinned !== undefined) card.isPinned = isPinned;

    await card.save();

    // If it was populated or we just want the clean card, return it.
    // Let's populate the topic/subject if it's pinned to keep the client store updated.
    if (card.isPinned) {
      const populatedCard = await Flashcard.findById(card._id).populate({
        path: 'topicId',
        select: 'name subjectId',
        populate: {
          path: 'subjectId',
          select: 'name',
        },
      });
      return res.json(populatedCard);
    }

    return res.json(card);
  } catch (error) {
    console.error('Update flashcard error:', error.message);
    return res.status(500).json({ message: 'Server error updating flashcard' });
  }
};

// @route   DELETE /api/flashcards/:id
// @desc    Delete a flashcard
// @access  Private
const deleteFlashcard = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const card = await Flashcard.findOne({ _id: req.params.id, userId: req.user.id });
    if (!card) {
      return res.status(404).json({ message: 'Flashcard not found or unauthorized' });
    }

    await Flashcard.deleteOne({ _id: card._id });

    return res.json({ message: 'Flashcard deleted successfully' });
  } catch (error) {
    console.error('Delete flashcard error:', error.message);
    return res.status(500).json({ message: 'Server error deleting flashcard' });
  }
};

module.exports = {
  getPinnedFlashcards,
  getFlashcardsByTopic,
  createFlashcard,
  updateFlashcard,
  deleteFlashcard,
};
