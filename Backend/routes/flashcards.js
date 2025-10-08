import express from 'express';
import { File, Flashcard } from '../database/init.js';
import { extractTextFromFile } from '../utils/textExtractor.js';
import { generateFlashcards } from '../utils/aiServices.js';

const router = express.Router();

// Generate flashcards from uploaded file
router.post('/generate', async (req, res) => {
  try {
    const { fileId, cardCount = 10 } = req.body;

    if (!fileId) {
      return res.status(400).json({
        error: 'File ID is required'
      });
    }

    // Get file info
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    // Check if flashcards already exist
    const existingFlashcards = await Flashcard.findOne({ fileId: fileId });

    if (existingFlashcards) {
      return res.json({
        success: true,
        flashcards: {
          id: existingFlashcards._id,
          cards: existingFlashcards.cards,
          createdDate: existingFlashcards.createdAt
        }
      });
    }

    // Extract text from file
    const text = await extractTextFromFile(file.filePath, file.mimeType);
    
    // Generate flashcards using AI mock
    const flashcardsData = await generateFlashcards(text, cardCount, file.originalName);

    // Save flashcards to database
    const newFlashcard = new Flashcard({
      fileId: fileId,
      cards: flashcardsData
    });

    const savedFlashcard = await newFlashcard.save();

    res.json({
      success: true,
      flashcards: {
        id: savedFlashcard._id,
        cards: savedFlashcard.cards,
        createdDate: savedFlashcard.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to generate flashcards',
      message: error.message
    });
  }
});

// Get existing flashcards
router.get('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    const flashcards = await Flashcard.findOne({ fileId: fileId });

    if (!flashcards) {
      return res.status(404).json({
        error: 'Flashcards not found'
      });
    }

    res.json({
      success: true,
      flashcards: {
        id: flashcards._id,
        cards: flashcards.cards,
        createdDate: flashcards.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to get flashcards',
      message: error.message
    });
  }
});

// Update flashcard progress (for spaced repetition)
router.post('/:flashcardId/progress', async (req, res) => {
  try {
    const { flashcardId } = req.params;
    const { cardId, difficulty, lastReviewed } = req.body;

    // Find the flashcard document
    const flashcard = await Flashcard.findById(flashcardId);
    if (!flashcard) {
      return res.status(404).json({
        error: 'Flashcard set not found'
      });
    }

    // Find and update the specific card
    const card = flashcard.cards.id(cardId);
    if (!card) {
      return res.status(404).json({
        error: 'Card not found'
      });
    }

    // Update card progress
    card.lastReviewed = lastReviewed || new Date();
    card.reviewCount += 1;
    
    // Calculate next review date based on difficulty
    const daysToAdd = difficulty === 'easy' ? 7 : difficulty === 'medium' ? 3 : 1;
    card.nextReview = new Date(Date.now() + (daysToAdd * 24 * 60 * 60 * 1000));

    await flashcard.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      progress: {
        cardId: cardId,
        difficulty: difficulty,
        lastReviewed: card.lastReviewed,
        nextReview: card.nextReview,
        reviewCount: card.reviewCount
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to update progress',
      message: error.message
    });
  }
});

// Delete flashcards
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedFlashcard = await Flashcard.findByIdAndDelete(id);

    if (!deletedFlashcard) {
      return res.status(404).json({
        error: 'Flashcards not found'
      });
    }

    res.json({
      success: true,
      message: 'Flashcards deleted successfully'
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to delete flashcards',
      message: error.message
    });
  }
});

export default router;
