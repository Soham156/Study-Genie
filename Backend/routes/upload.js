import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import { v4 as uuidv4 } from 'uuid';
import { File } from '../database/init.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    await fs.ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = `${uniqueId}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not supported. Please upload PDF, DOC, DOCX, PPT, PPTX, or TXT files.'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

// Upload file endpoint
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded'
      });
    }

    // Save file info to database
    const newFile = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype
    });

    const savedFile = await newFile.save();

    res.json({
      success: true,
      file: {
        id: savedFile._id,
        filename: savedFile.filename,
        originalName: savedFile.originalName,
        size: savedFile.fileSize,
        mimeType: savedFile.mimeType,
        uploadDate: savedFile.createdAt
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to upload file',
      message: error.message
    });
  }
});

// Get file info endpoint
router.get('/:id', async (req, res) => {
  try {
    const fileId = req.params.id;
    const file = await File.findById(fileId);
    
    if (!file) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    res.json({
      success: true,
      file: {
        id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        size: file.fileSize,
        mimeType: file.mimeType,
        uploadDate: file.createdAt,
        processed: file.processed
      }
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to get file info',
      message: error.message
    });
  }
});

// Delete file endpoint
router.delete('/:id', async (req, res) => {
  try {
    const fileId = req.params.id;
    const file = await File.findById(fileId);
    
    if (!file) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    // Delete physical file
    await fs.remove(file.filePath);

    // Delete from database along with related data
    await Promise.all([
      File.findByIdAndDelete(fileId),
      // Import models dynamically to avoid circular dependencies
      (await import('../models/Summary.js')).default.deleteMany({ fileId }),
      (await import('../models/Quiz.js')).default.deleteMany({ fileId }),
      (await import('../models/Flashcard.js')).default.deleteMany({ fileId })
    ]);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {res.status(500).json({
      error: 'Failed to delete file',
      message: error.message
    });
  }
});

export default router;
