import express from 'express';
import { File, Summary } from '../database/init.js';
import { extractTextFromFile } from '../utils/textExtractor.js';
import { generateSummary } from '../utils/aiServices.js';

const router = express.Router();

// Generate summary from uploaded file
router.post('/generate', async (req, res) => {
  try {
    const { fileId, summaryType = 'standard' } = req.body;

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

    // Check if summary already exists
    const existingSummary = await Summary.findOne({
      fileId: fileId,
      summaryType: summaryType
    });

    if (existingSummary) {
      return res.json({
        success: true,
        summary: {
          id: existingSummary._id,
          content: existingSummary.content,
          summaryType: existingSummary.summaryType,
          createdDate: existingSummary.createdAt
        }
      });
    }

    // Extract text from file
    const text = await extractTextFromFile(file.filePath, file.mimeType);
    
    // Generate summary using AI mock
    const summaryContent = await generateSummary(text, summaryType, file.originalName);

    // Save summary to database
    const newSummary = new Summary({
      fileId: fileId,
      content: summaryContent,
      summaryType: summaryType
    });

    const savedSummary = await newSummary.save();

    res.json({
      success: true,
      summary: {
        id: savedSummary._id,
        content: savedSummary.content,
        summaryType: savedSummary.summaryType,
        createdDate: savedSummary.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to generate summary',
      message: error.message
    });
  }
});

// Get existing summary
router.get('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { summaryType = 'standard' } = req.query;

    const summary = await Summary.findOne({
      fileId: fileId,
      summaryType: summaryType
    });

    if (!summary) {
      return res.status(404).json({
        error: 'Summary not found'
      });
    }

    res.json({
      success: true,
      summary: {
        id: summary._id,
        content: summary.content,
        summaryType: summary.summaryType,
        createdDate: summary.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to get summary',
      message: error.message
    });
  }
});

// Delete summary
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSummary = await Summary.findByIdAndDelete(id);

    if (!deletedSummary) {
      return res.status(404).json({
        error: 'Summary not found'
      });
    }

    res.json({
      success: true,
      message: 'Summary deleted successfully'
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to delete summary',
      message: error.message
    });
  }
});

export default router;
