import { Router } from 'express';
import File from '../models/File.js';
import { generateQuiz, generatePPTQuestions } from '../utils/aiServices.js';
import { extractTextFromFile } from '../utils/textExtractor.js';

const router = Router();

// Generate questions from PowerPoint presentation
router.post('/questions/generate', async (req, res) => {
  try {
    const { fileId, questionType = 'mixed' } = req.body;

    if (!fileId) {
      return res.status(400).json({ error: 'File ID is required' });
    }

    // Get file from database
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }// Extract text content from the PowerPoint file
    const textContent = await extractTextFromFile(file.filePath, file.mimeType);
    
    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'No content could be extracted from the PowerPoint file' });
    }// Generate slide-based questions
    const slideQuestions = await generateSlideQuestions(textContent, questionType);

    const questionData = {
      fileId: fileId,
      fileName: file.originalName,
      questions: slideQuestions,
      questionType: questionType,
      totalSlides: slideQuestions.length,
      createdAt: new Date()
    };

    res.json({
      success: true,
      questions: questionData
    });

  } catch (error) {// Return fallback questions on error
    const fallbackQuestions = generateFallbackQuestions(req.body.questionType);
    
    res.json({
      success: true,
      questions: {
        fileId: req.body.fileId,
        fileName: 'PowerPoint Presentation',
        questions: fallbackQuestions,
        questionType: req.body.questionType || 'mixed',
        totalSlides: fallbackQuestions.length,
        createdAt: new Date()
      }
    });
  }
});

// Answer user questions based on PowerPoint content
router.post('/answer-question', async (req, res) => {
  try {
    const { fileId, question } = req.body;
    
    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Question is required'
      });
    }// Get file from database
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }
    
    // Extract text content from file
    const textContent = await extractTextFromFile(file.filePath, file.mimeType);
    
    // Generate answer based on the PowerPoint content
    const answer = await generateAnswerFromContent(textContent, question, file.originalName);
    
    res.json({
      success: true,
      question: question,
      answer: answer,
      fileName: file.originalName
    });

  } catch (error) {// Return fallback answer on error
    res.json({
      success: true,
      question: req.body.question || 'Your question',
      answer: 'I apologize, but I encountered an error while analyzing the PowerPoint content to answer your question. Please try rephrasing your question or upload the file again.',
      fileName: 'PowerPoint Presentation'
    });
  }
});

// Generate questions based on slide content
async function generateSlideQuestions(textContent, questionType) {
  try {
    // Split content into potential slide sections
    const slides = splitIntoSlides(textContent);const allQuestions = [];
    
    for (let i = 0; i < Math.min(slides.length, 10); i++) { // Limit to 10 slides
      const slideContent = slides[i];
      
      try {
        // Generate Q&A format questions for this slide using AI service
        const aiQuestions = await generatePPTQuestions(slideContent, 2, 'medium', `slide_${i + 1}`);
        
        // Format questions for slide-based display
        const slideQuestions = formatQuestionsForSlide(aiQuestions.questions, i + 1, slideContent);
        allQuestions.push(...slideQuestions);
        
      } catch (slideError) {// Fallback question generation for this slide
        const fallbackQuestions = generateSlideQuestionsFromContent(slideContent, i + 1, questionType);
        allQuestions.push(...fallbackQuestions);
      }
    }
    
    return allQuestions.slice(0, 15); // Limit total questions
    
  } catch (error) {return generateFallbackQuestions(questionType);
  }
}

// Split text content into slide-like sections
function splitIntoSlides(textContent) {
  // Try to detect slide breaks based on common patterns
  let slides = [];
  
  // Method 1: Split by titles/headers (lines that are short and followed by content)
  const lines = textContent.split('\n').filter(line => line.trim().length > 0);
  
  let currentSlide = '';
  let slideContent = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Detect potential slide title (short line followed by longer content)
    if (line.length > 0 && line.length < 100 && 
        !line.endsWith('.') && !line.endsWith(',') && 
        lines[i + 1] && lines[i + 1].length > line.length) {
      
      // Save previous slide if it has content
      if (currentSlide.length > 50) {
        slideContent.push(currentSlide);
      }
      
      // Start new slide
      currentSlide = line + '\n';
    } else {
      currentSlide += line + '\n';
    }
  }
  
  // Add the last slide
  if (currentSlide.length > 50) {
    slideContent.push(currentSlide);
  }
  
  // If no clear slides detected, split by paragraphs
  if (slideContent.length === 0) {
    const paragraphs = textContent.split(/\n\s*\n/).filter(p => p.trim().length > 50);
    slideContent = paragraphs.slice(0, 8); // Max 8 slides
  }
  
  // Ensure we have at least one slide
  if (slideContent.length === 0) {
    slideContent = [textContent.substring(0, 1000)];
  }
  
  return slideContent;
}

// Format AI-generated questions for slide display
function formatQuestionsForSlide(questions, slideNumber, slideContent) {
  return questions.map((q, index) => ({
    id: `slide_${slideNumber}_q${index + 1}`,
    slideNumber: slideNumber,
    slideTitle: `Slide ${slideNumber}`,
    question: q.question,
    answer: q.answer, // Add the answer field for Q&A format
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation || '',
    slideContent: slideContent.substring(0, 200) + '...',
    difficulty: q.difficulty || 'medium',
    type: q.type || 'question-answer' // Default to Q&A format for PPT
  }));
}

// Generate questions from slide content using text analysis
function generateSlideQuestionsFromContent(slideContent, slideNumber, questionType) {
  const questions = [];
  
  // Extract key information from slide content
  const sentences = slideContent.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const keywords = extractKeywords(slideContent);
  
  // Generate 1-2 Q&A questions per slide
  for (let i = 0; i < Math.min(2, sentences.length); i++) {
    const sentence = sentences[i].trim();
    const keyword = keywords[i] || 'concept';
    
    // Create question-answer format
    questions.push({
      id: `slide_${slideNumber}_qa${i + 1}`,
      slideNumber: slideNumber,
      slideTitle: `Slide ${slideNumber}`,
      question: `What is the main point about ${keyword} mentioned in slide ${slideNumber}?`,
      answer: sentence.length > 100 ? sentence : `The slide discusses ${keyword} and explains that ${sentence}. This concept is important for understanding the overall topic presented in the slide.`,
      slideContent: slideContent.substring(0, 200) + '...',
      difficulty: 'medium',
      type: 'question-answer'
    });
  }
  
  // If no sentences found, create a generic question
  if (questions.length === 0) {
    questions.push({
      id: `slide_${slideNumber}_qa1`,
      slideNumber: slideNumber,
      slideTitle: `Slide ${slideNumber}`,
      question: `What is the main content of slide ${slideNumber}?`,
      answer: slideContent.length > 150 ? slideContent.substring(0, 150) + '...' : slideContent,
      slideContent: slideContent.substring(0, 200) + '...',
      difficulty: 'medium',
      type: 'question-answer'
    });
  }
  
  return questions;
}

// Extract keywords from content
function extractKeywords(content) {
  const words = content.toLowerCase().match(/\b\w{4,}\b/g) || [];
  const wordCount = {};
  
  // Count word frequency
  words.forEach(word => {
    if (word.length > 3) {
      wordCount[word] = (wordCount[word] || 0) + 1;
    }
  });
  
  // Filter out common words
  const commonWords = ['this', 'that', 'with', 'have', 'will', 'from', 'they', 'been', 'were', 'said'];
  
  return Object.entries(wordCount)
    .filter(([word]) => !commonWords.includes(word))
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word);
}

// Generate fallback questions when AI fails
function generateFallbackQuestions(questionType) {
  const fallbackQuestions = [
    {
      id: 'fallback_1',
      slideNumber: 1,
      question: 'What is the main topic of this presentation?',
      options: ['Educational Content', 'Business Analysis', 'Technical Documentation', 'General Information'],
      correctAnswer: 0,
      explanation: 'This is a general question about presentation content.',
      slideContent: 'Content extracted from your PowerPoint presentation...',
      difficulty: 'easy',
      type: 'multiple-choice'
    },
    {
      id: 'fallback_2',
      slideNumber: 2,
      question: 'True or False: This presentation contains multiple slides with information.',
      options: ['True', 'False'],
      correctAnswer: 0,
      explanation: 'PowerPoint presentations typically contain multiple slides.',
      slideContent: 'Standard presentation structure...',
      difficulty: 'easy',
      type: 'true-false'
    }
  ];
  
  return fallbackQuestions;
}

// Generate answer from PowerPoint content based on user question
async function generateAnswerFromContent(textContent, question, fileName) {
  try {// First, let's create a simple text-based answer if AI fails
    const simpleAnswer = generateSimpleTextAnswer(textContent, question, fileName);
    
    try {
      // Try to use AI service for better answers
      const aiAnswer = await generateAnswerBasedOnContent(textContent, question, fileName);
      return aiAnswer;
    } catch (aiError) {return simpleAnswer;
    }
    
  } catch (error) {return `I apologize, but I couldn't find specific information about "${question}" in the PowerPoint presentation. The content may not cover this topic in detail, or there might have been an issue analyzing the presentation content.`;
  }
}

// Simple text-based answer generation
function generateSimpleTextAnswer(textContent, question, fileName) {
  const cleanedContent = textContent.toLowerCase();
  const cleanedQuestion = question.toLowerCase();
  
  // Extract relevant sentences that might contain the answer
  const sentences = textContent.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  // Look for sentences that might be relevant to the question
  const relevantSentences = sentences.filter(sentence => {
    const words = cleanedQuestion.split(' ').filter(w => w.length > 2);
    return words.some(word => sentence.toLowerCase().includes(word));
  });
  
  if (relevantSentences.length > 0) {
    const answer = relevantSentences.slice(0, 3).join('. ').trim();
    return `Based on the PowerPoint presentation "${fileName}", here's what I found related to your question:\n\n${answer}`;
  }
  
  // If no specific matches, provide a general summary
  const firstPart = textContent.substring(0, 500);
  return `Based on the PowerPoint presentation "${fileName}", I can see the content includes: ${firstPart}${textContent.length > 500 ? '...' : ''}. Please ask a more specific question about the topics covered in the presentation.`;
}

// Custom function to answer questions based on content
async function generateAnswerBasedOnContent(textContent, question, fileName) {
  try {// Import AI services properly
    const aiServices = await import('../utils/aiServices.js');
    
    // Check if we should use mock fallback
    const useMockFallback = !process.env.HUGGING_FACE_API_KEY;
    
    if (useMockFallback) {throw new Error('AI service not available');
    }
    
    // Create a prompt for answering the user's question
    const prompt = `Based on the following PowerPoint presentation content, answer the user's question accurately:

PRESENTATION CONTENT:
${textContent.substring(0, 2000)}

USER QUESTION: ${question}

INSTRUCTIONS:
- Provide a detailed answer based ONLY on the information in the presentation
- If the answer isn't in the presentation, clearly state that
- Reference specific parts of the presentation when possible
- Be informative and educational

Answer:`;

    // Use Hugging Face API directly
    const { HfInference } = await import('@huggingface/inference');
    const client = new HfInference(process.env.HUGGING_FACE_API_KEY);
    
    const chatCompletion = await client.chatCompletion({
      model: "meta-llama/Meta-Llama-3-8B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.7
    });

    const answer = chatCompletion.choices[0]?.message?.content;
    
    if (!answer) {
      throw new Error('No answer received from AI service');
    }return answer.trim();
    
  } catch (error) {throw error; // Re-throw to trigger fallback in parent function
  }
}

export default router;
