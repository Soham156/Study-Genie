import express from 'express';
import { File, Quiz } from '../database/init.js';
import { extractTextFromFile } from '../utils/textExtractor.js';
import { generateQuiz } from '../utils/aiServices.js';

const router = express.Router();

// Generate quiz from uploaded file
router.post('/generate', async (req, res) => {
  try {
    const { fileId, questionCount = 5, difficulty = 'medium' } = req.body;if (!fileId) {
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
    }// Check if quiz already exists - ALWAYS regenerate for testing
    const existingQuiz = await Quiz.findOne({ fileId: fileId });

    if (existingQuiz) {await Quiz.findByIdAndDelete(existingQuiz._id);
    }

    // Extract text from file
    const text = await extractTextFromFile(file.filePath, file.mimeType);
    
    // Generate quiz using AI
    const quizData = await generateQuiz(text, questionCount, difficulty, file.originalName);
    
    // Save quiz to database
    const newQuiz = new Quiz({
      fileId: fileId,
      title: quizData.title,
      questions: quizData.questions,
      difficulty: difficulty
    });

    const savedQuiz = await newQuiz.save();

    res.json({
      success: true,
      quiz: {
        id: savedQuiz._id,
        title: savedQuiz.title,
        questions: savedQuiz.questions,
        createdDate: savedQuiz.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to generate quiz',
      message: error.message
    });
  }
});

// Get existing quiz
router.get('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    const quiz = await Quiz.findOne({ fileId: fileId });

    if (!quiz) {
      return res.status(404).json({
        error: 'Quiz not found'
      });
    }

    res.json({
      success: true,
      quiz: {
        id: quiz._id,
        title: quiz.title,
        questions: quiz.questions,
        createdDate: quiz.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to get quiz',
      message: error.message
    });
  }
});

// Submit quiz answers and get results
router.post('/:quizId/submit', async (req, res) => {
  try {
    const { quizId } = req.params;
    const { answers } = req.body;

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({
        error: 'Answers are required'
      });
    }

    // Get quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        error: 'Quiz not found'
      });
    }

    const questions = quiz.questions;
    let correctCount = 0;
    const results = [];

    // Calculate score
    questions.forEach((question, index) => {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correct;
      
      if (isCorrect) {
        correctCount++;
      }

      results.push({
        questionId: question.id,
        question: question.question,
        userAnswer: userAnswer,
        correctAnswer: question.correct,
        isCorrect: isCorrect,
        explanation: question.explanation || ''
      });
    });

    const score = Math.round((correctCount / questions.length) * 100);

    res.json({
      success: true,
      results: {
        score: score,
        correctCount: correctCount,
        totalQuestions: questions.length,
        details: results
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to submit quiz',
      message: error.message
    });
  }
});

// Delete quiz
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedQuiz = await Quiz.findByIdAndDelete(id);

    if (!deletedQuiz) {
      return res.status(404).json({
        error: 'Quiz not found'
      });
    }

    res.json({
      success: true,
      message: 'Quiz deleted successfully'
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to delete quiz',
      message: error.message
    });
  }
});

export default router;
