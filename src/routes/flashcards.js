const express = require('express');
const router = express.Router();
const {
  getPinnedFlashcards,
  getFlashcardsByTopic,
  createFlashcard,
  updateFlashcard,
  deleteFlashcard,
} = require('../controllers/flashcards');
const { protect } = require('../middleware/auth');

// Apply auth protection to all routes
router.use(protect);

// NOTE: MUST define this route before /:id to prevent route parameter collision!
router.get('/pinned', getPinnedFlashcards);
router.get('/topic/:topicId', getFlashcardsByTopic);
router.post('/topic/:topicId', createFlashcard);
router.put('/:id', updateFlashcard);
router.delete('/:id', deleteFlashcard);

module.exports = router;
