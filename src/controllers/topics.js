const { Subject } = require('../models/Subject');
const { Topic } = require('../models/Topic');
const { Flashcard } = require('../models/Flashcard');

// @route   GET /api/topics/subject/:subjectId
// @desc    Get all topics for a subject
// @access  Private
const getTopicsBySubject = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Ensure subject exists and belongs to user
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user.id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found or unauthorized' });
    }

    const topics = await Topic.find({ subjectId: subject._id }).sort({ createdAt: 1 });
    
    // Add count of cards for each topic
    const topicsWithCardCount = await Promise.all(
      topics.map(async (topic) => {
        const cardCount = await Flashcard.countDocuments({ topicId: topic._id });
        return {
          ...topic.toObject(),
          cardCount,
        };
      })
    );

    return res.json(topicsWithCardCount);
  } catch (error) {
    console.error('Fetch topics error:', error.message);
    return res.status(500).json({ message: 'Server error fetching topics' });
  }
};

// @route   POST /api/topics/subject/:subjectId
// @desc    Create a topic under a subject
// @access  Private
const createTopic = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Topic name is required' });
    }

    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Verify subject ownership
    const subject = await Subject.findOne({ _id: req.params.subjectId, userId: req.user.id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found or unauthorized' });
    }

    const topic = await Topic.create({
      name,
      description,
      subjectId: subject._id,
      userId: req.user.id,
      isCompleted: false,
      revisionCount: 0,
    });

    return res.status(201).json({
      ...topic.toObject(),
      cardCount: 0,
    });
  } catch (error) {
    console.error('Create topic error:', error.message);
    return res.status(500).json({ message: 'Server error creating topic' });
  }
};

// @route   PUT /api/topics/:id
// @desc    Update topic details (rename or toggle completion)
// @access  Private
const updateTopic = async (req, res) => {
  try {
    const { name, description, isCompleted } = req.body;
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    let topic = await Topic.findOne({ _id: req.params.id, userId: req.user.id });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found or unauthorized' });
    }

    if (name !== undefined) topic.name = name;
    if (description !== undefined) topic.description = description;
    if (isCompleted !== undefined) topic.isCompleted = isCompleted;

    await topic.save();

    const cardCount = await Flashcard.countDocuments({ topicId: topic._id });

    return res.json({
      ...topic.toObject(),
      cardCount,
    });
  } catch (error) {
    console.error('Update topic error:', error.message);
    return res.status(500).json({ message: 'Server error updating topic' });
  }
};

// @route   POST /api/topics/:id/revise
// @desc    Increment topic revision count by one
// @access  Private
const incrementRevision = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    let topic = await Topic.findOne({ _id: req.params.id, userId: req.user.id });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found or unauthorized' });
    }

    topic.revisionCount += 1;
    await topic.save();

    const cardCount = await Flashcard.countDocuments({ topicId: topic._id });

    return res.json({
      ...topic.toObject(),
      cardCount,
    });
  } catch (error) {
    console.error('Increment revision error:', error.message);
    return res.status(500).json({ message: 'Server error incrementing revision count' });
  }
};

// @route   DELETE /api/topics/:id
// @desc    Delete a topic and all nested flashcards
// @access  Private
const deleteTopic = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const topic = await Topic.findOne({ _id: req.params.id, userId: req.user.id });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found or unauthorized' });
    }

    // Cascade delete cards
    await Flashcard.deleteMany({ topicId: topic._id });
    await Topic.deleteOne({ _id: topic._id });

    return res.json({ message: 'Topic and associated flashcards deleted successfully' });
  } catch (error) {
    console.error('Delete topic error:', error.message);
    return res.status(500).json({ message: 'Server error deleting topic' });
  }
};

module.exports = {
  getTopicsBySubject,
  createTopic,
  updateTopic,
  incrementRevision,
  deleteTopic,
};
