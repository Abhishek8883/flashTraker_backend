const express = require('express');
const router = express.Router();
const {
  getTopicsBySubject,
  createTopic,
  updateTopic,
  incrementRevision,
  deleteTopic,
} = require('../controllers/topics');
const { protect } = require('../middleware/auth');

// Apply auth protection to all routes
router.use(protect);

router.get('/subject/:subjectId', getTopicsBySubject);
router.post('/subject/:subjectId', createTopic);
router.put('/:id', updateTopic);
router.post('/:id/revise', incrementRevision);
router.delete('/:id', deleteTopic);

module.exports = router;
