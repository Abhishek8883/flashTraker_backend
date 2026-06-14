const { Subject } = require('../models/Subject');
const { Topic } = require('../models/Topic');
const { Flashcard } = require('../models/Flashcard');

// @route   GET /api/subjects
// @desc    Get all subjects for current user with progress info
// @access  Private
const getSubjects = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const subjects = await Subject.find({ userId: req.user.id }).sort({ createdAt: -1 });

    const subjectsWithProgress = await Promise.all(
      subjects.map(async (subject) => {
        const totalTopics = await Topic.countDocuments({ subjectId: subject._id });
        const completedTopics = await Topic.countDocuments({
          subjectId: subject._id,
          isCompleted: true,
        });

        const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

        return {
          ...subject.toObject(),
          totalTopics,
          completedTopics,
          progress,
        };
      })
    );

    return res.json(subjectsWithProgress);
  } catch (error) {
    console.error('Fetch subjects error:', error.message);
    return res.status(500).json({ message: 'Server error fetching subjects' });
  }
};

// @route   POST /api/subjects
// @desc    Create a new subject
// @access  Private
const createSubject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Subject name is required' });
    }

    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const subject = await Subject.create({
      name,
      description,
      userId: req.user.id,
    });

    return res.status(201).json({
      ...subject.toObject(),
      totalTopics: 0,
      completedTopics: 0,
      progress: 0,
    });
  } catch (error) {
    console.error('Create subject error:', error.message);
    return res.status(500).json({ message: 'Server error creating subject' });
  }
};

// @route   PUT /api/subjects/:id
// @desc    Update a subject
// @access  Private
const updateSubject = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    let subject = await Subject.findOne({ _id: req.params.id, userId: req.user.id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    subject.name = name || subject.name;
    subject.description = description !== undefined ? description : subject.description;

    await subject.save();

    // Recalculate progress for response
    const totalTopics = await Topic.countDocuments({ subjectId: subject._id });
    const completedTopics = await Topic.countDocuments({
      subjectId: subject._id,
      isCompleted: true,
    });
    const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    return res.json({
      ...subject.toObject(),
      totalTopics,
      completedTopics,
      progress,
    });
  } catch (error) {
    console.error('Update subject error:', error.message);
    return res.status(500).json({ message: 'Server error updating subject' });
  }
};

// @route   DELETE /api/subjects/:id
// @desc    Delete a subject and all nested topics & flashcards
// @access  Private
const deleteSubject = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const subject = await Subject.findOne({ _id: req.params.id, userId: req.user.id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Cascade delete: delete all flashcards for all topics under this subject
    const topics = await Topic.find({ subjectId: subject._id });
    const topicIds = topics.map((t) => t._id);

    await Flashcard.deleteMany({ topicId: { $in: topicIds } });
    await Topic.deleteMany({ subjectId: subject._id });
    await Subject.deleteOne({ _id: subject._id });

    return res.json({ message: 'Subject and all associated topics/cards deleted successfully' });
  } catch (error) {
    console.error('Delete subject error:', error.message);
    return res.status(500).json({ message: 'Server error deleting subject' });
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
};
