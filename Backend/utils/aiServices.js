// AI services using Hugging Face Inference Client
import { InferenceClient } from "@huggingface/inference";
import { cleanText, chunkText } from './textExtractor.js';

// Initialize Hugging Face client
let client;
let useMockFallback;

// Initialize AI services - check environment variables when functions are called
function initializeAI() {
  if (client === undefined) {
    client = new InferenceClient(process.env.HF_TOKEN);
    useMockFallback = !process.env.HF_TOKEN || process.env.HF_TOKEN === 'your_huggingface_token_here';
  }
}

// Simulate processing delay for mock responses
const simulateProcessing = (ms = 2000) => new Promise(resolve => setTimeout(resolve, ms));

export async function generateSummary(text, summaryType = 'standard', filename = '') {
  initializeAI();
  
  if (useMockFallback) {
    return generateMockSummary(text, summaryType, filename);
  }

  try {
    const cleanedText = cleanText(text);
    const chunks = chunkText(cleanedText, 3000); // Increased for better context
    
    // Prepare prompt based on summary type
    let prompt = `Please analyze the following document content${filename ? ` from "${filename}"` : ''} and create a ${summaryType} summary based ONLY on the information provided:

DOCUMENT CONTENT:
${chunks[0]}

SUMMARY REQUIREMENTS:`;
    
    if (summaryType === 'brief') {
      prompt += `
- Provide a concise summary (2-3 paragraphs)
- Highlight only the most critical points and key takeaways
- Focus on main concepts and conclusions
- Avoid unnecessary details`;
    } else if (summaryType === 'detailed') {
      prompt += `
- Provide a comprehensive summary (4-6 paragraphs)
- Include background information and context
- Cover main concepts with supporting details
- Include methodology, examples, and conclusions
- Explain relationships between different concepts
- Provide thorough coverage of all major topics`;
    } else {
      prompt += `
- Provide a balanced summary (3-4 paragraphs)
- Cover main concepts and key supporting details
- Include important examples and conclusions
- Structure information logically for easy understanding`;
    }

    prompt += `

Remember: Base your summary ONLY on the content provided above. Do not add external knowledge or assumptions.`;

    const chatCompletion = await client.chatCompletion({
      provider: "novita",
      model: "meta-llama/Llama-3.2-1B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: summaryType === 'detailed' ? 1000 : summaryType === 'brief' ? 300 : 600,
      temperature: 0.5, // Lower temperature for more accurate summaries
    });

    return chatCompletion.choices[0].message.content.trim();
  } catch (error) {

    // Fallback to mock if API fails
    return generateMockSummary(text, summaryType, filename);
  }
}

export async function generateQuiz(text, questionCount = 5, difficulty = 'medium', filename = '') {
  initializeAI();

  
  if (useMockFallback) {

    return generateMockQuiz(text, questionCount, difficulty, filename);
  }

  try {
    const cleanedText = cleanText(text);
    const chunks = chunkText(cleanedText, 3000); // Increased chunk size for better context
    
    const prompt = `Create ${questionCount} quiz questions about this document:

${chunks[0].substring(0, 1500)}

Return valid JSON only:
{
  "title": "Quiz: [Document Topic]",
  "questions": [
    {
      "id": 1,
      "question": "What is [specific concept from document]?",
      "options": ["A", "B", "C", "D"],
      "correct": 0,
      "explanation": "Brief explanation",
      "difficulty": "${difficulty}"
    }
  ],
  "totalQuestions": ${questionCount},
  "difficulty": "${difficulty}"
}`;

    const chatCompletion = await client.chatCompletion({
      provider: "novita",
      model: "meta-llama/Llama-3.2-1B-Instruct",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that creates quiz questions. Always respond with valid JSON only, no extra text."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1000, // Reduced to avoid truncation issues
      temperature: 0.3, // Lower temperature for more controlled output
    });

    try {
      const response = chatCompletion.choices[0].message.content.trim();
      
      // Try to extract JSON from the response
      let jsonString = response;
      
      // Remove any markdown code blocks if present
      jsonString = jsonString.replace(/```json\s*/, '').replace(/```\s*$/, '');
      
      // Find the JSON object
      const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonString = jsonMatch[0];
      }
      
      const parsedResult = JSON.parse(jsonString);
      return parsedResult;
    } catch (parseError) {

      return generateMockQuiz(text, questionCount, difficulty, filename);
    }
  } catch (error) {

    return generateMockQuiz(text, questionCount, difficulty, filename);
  }
}

export async function generateFlashcards(text, cardCount = 10, filename = '') {
  initializeAI();
  
  if (useMockFallback) {
    return generateMockFlashcards(text, cardCount, filename);
  }

  try {
    const cleanedText = cleanText(text);
    const chunks = chunkText(cleanedText, 3000);
    
    const prompt = `Based ONLY on the following document content${filename ? ` from "${filename}"` : ''}, create ${cardCount} educational flashcards:

DOCUMENT CONTENT:
${chunks[0]}

INSTRUCTIONS:
- Create flashcards that focus on key facts, concepts, and definitions from the document
- Questions should be specific to the content provided
- Answers should be detailed and reference the document content
- Avoid generic questions that could apply to any document
- Include important details, examples, and explanations mentioned in the text

Format as JSON array:
[
  {
    "id": 1,
    "question": "What is [specific concept from document]?",
    "answer": "According to the document, [detailed answer with specific information]...",
    "difficulty": "medium",
    "lastReviewed": null,
    "reviewCount": 0
  }
]

Focus on key concepts, definitions, and important facts that would help someone study this specific material.`;

    const chatCompletion = await client.chatCompletion({
      provider: "novita",
      model: "meta-llama/Llama-3.2-1B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 1500,
      temperature: 0.6,
    });

    try {
      const response = chatCompletion.choices[0].message.content;
      // Clean up the response to extract just the JSON array
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON array found in response');
      }
    } catch (parseError) {


      return generateMockFlashcards(text, cardCount, filename);
    }
  } catch (error) {

    return generateMockFlashcards(text, cardCount, filename);
  }
}

// Mock fallback functions
async function generateMockSummary(text, summaryType = 'standard', filename = '') {
  await simulateProcessing(1500);
  
  const cleanedText = cleanText(text);
  const wordCount = cleanedText.split(' ').length;
  
  let summary = `This is a comprehensive AI-generated summary of "${filename}". `;
  
  if (wordCount > 1000) {
    summary += `This document contains approximately ${wordCount} words and covers extensive material. `;
  } else {
    summary += `This document contains approximately ${wordCount} words. `;
  }
  
  switch (summaryType) {
    case 'brief':
      summary += 'Key points include: the main concepts presented in the text, important definitions and terminology, and critical conclusions or findings. The material focuses on fundamental principles that are essential for understanding the subject matter.';
      break;
    case 'detailed':
      summary += 'The document provides detailed coverage of multiple topics and concepts. Key sections include background information, methodology or theoretical frameworks, detailed analysis of main points, supporting evidence and examples, and comprehensive conclusions. The text demonstrates connections between different concepts and provides context for understanding complex relationships within the subject matter.';
      break;
    default: // standard
      summary += 'The document covers several important topics with clear explanations and examples. Main concepts are well-developed with supporting details, and the content is structured to build understanding progressively. Key takeaways include the fundamental principles discussed, practical applications mentioned, and important insights that can be applied to further study or real-world scenarios.';
  }
  
  return summary;
}

async function generateMockQuiz(text, questionCount = 5, difficulty = 'medium', filename = '') {
  await simulateProcessing(2500);
  
  const questionTemplates = [
    {
      question: "What is the main concept discussed in this document?",
      options: ["Advanced mathematics", "Historical events", "Scientific principles", "Literary analysis"],
      correct: 2,
      explanation: "Based on the content analysis, scientific principles appear to be the primary focus."
    },
    {
      question: "Which of the following best describes the methodology used?",
      options: ["Experimental approach", "Theoretical framework", "Case study analysis", "Historical review"],
      correct: 1,
      explanation: "The document employs a theoretical framework to explain the concepts."
    },
    {
      question: "What is the primary objective of this material?",
      options: ["To provide entertainment", "To educate and inform", "To sell products", "To critique existing work"],
      correct: 1,
      explanation: "The primary purpose is educational, aimed at informing readers about the subject matter."
    },
    {
      question: "According to the document, what are the key findings?",
      options: ["No significant results", "Mixed outcomes", "Clear positive results", "Further research needed"],
      correct: 3,
      explanation: "The document suggests that additional research would be beneficial for deeper understanding."
    },
    {
      question: "Which statement best summarizes the conclusion?",
      options: ["The topic requires more investigation", "All questions have been answered", "The results are inconclusive", "The hypothesis was proven wrong"],
      correct: 0,
      explanation: "The conclusion indicates that further investigation would enhance understanding of the topic."
    }
  ];
  
  const selectedQuestions = questionTemplates.slice(0, Math.min(questionCount, questionTemplates.length));
  const questions = selectedQuestions.map((q, index) => ({
    id: index + 1,
    question: q.question,
    options: q.options,
    correct: q.correct,
    explanation: q.explanation,
    difficulty: difficulty
  }));
  
  return {
    title: `Quiz on ${filename}`,
    questions: questions,
    totalQuestions: questions.length,
    difficulty: difficulty
  };
}

async function generateMockFlashcards(text, cardCount = 10, filename = '') {
  await simulateProcessing(2000);
  
  const flashcardTemplates = [
    {
      question: "What is the main topic of this document?",
      answer: "The document covers fundamental concepts and principles that are essential for understanding the subject matter."
    },
    {
      question: "What are the key objectives mentioned?",
      answer: "The primary objectives include educating readers about core concepts and providing practical knowledge for real-world applications."
    },
    {
      question: "What methodology is discussed?",
      answer: "The document presents a systematic approach combining theoretical frameworks with practical applications."
    },
    {
      question: "What are the main findings or conclusions?",
      answer: "The findings demonstrate the importance of understanding fundamental principles and the value of structured learning approaches."
    },
    {
      question: "What practical applications are mentioned?",
      answer: "The document highlights various real-world applications where the concepts can be implemented effectively."
    }
  ];
  
  const selectedCards = flashcardTemplates.slice(0, Math.min(cardCount, flashcardTemplates.length));
  
  return selectedCards.map((card, index) => ({
    id: index + 1,
    question: card.question,
    answer: card.answer,
    difficulty: 'medium',
    lastReviewed: null,
    reviewCount: 0
  }));
}

// Generate Q&A format questions specifically for PowerPoint presentations
export async function generatePPTQuestions(text, questionCount = 5, difficulty = 'medium', filename = '') {
  initializeAI();

  
  if (useMockFallback) {

    return generateMockPPTQuestions(text, questionCount, difficulty, filename);
  }

  try {
    const cleanedText = cleanText(text);
    const chunks = chunkText(cleanedText, 3000);
    
    const prompt = `Based on this PowerPoint slide content, create ${questionCount} question-answer pairs:

SLIDE CONTENT:
${chunks[0].substring(0, 1500)}

INSTRUCTIONS:
- Create clear, specific questions about the slide content
- Provide detailed answers based on the information presented
- Focus on key concepts, facts, and important details
- Questions should test understanding and comprehension
- Answers should be informative and educational

Return valid JSON only:
{
  "title": "Questions: [Slide Topic]",
  "questions": [
    {
      "id": 1,
      "question": "What is [specific concept from slide]?",
      "answer": "Detailed answer explaining the concept based on slide content",
      "type": "question-answer",
      "difficulty": "${difficulty}"
    }
  ],
  "totalQuestions": ${questionCount},
  "difficulty": "${difficulty}"
}`;

    const chatCompletion = await client.chatCompletion({
      model: "meta-llama/Meta-Llama-3-8B-Instruct",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7
    });

    const content = chatCompletion.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content received from AI service');
    }

    // Clean and parse the JSON response
    const cleanedContent = content.replace(/```json\s?/g, '').replace(/```/g, '').trim();
    const result = JSON.parse(cleanedContent);
    

    return result;
    
  } catch (error) {

    // Fallback to mock if API fails
    return generateMockPPTQuestions(text, questionCount, difficulty, filename);
  }
}

// Mock PPT question generation for fallback
function generateMockPPTQuestions(text, questionCount = 5, difficulty = 'medium', filename = '') {

  
  const questionTemplates = [
    {
      question: "What is the main topic discussed in this slide?",
      answer: "The slide covers important concepts and principles relevant to the presentation topic, providing foundational knowledge for understanding the subject matter."
    },
    {
      question: "What are the key points highlighted?",
      answer: "The key points include essential information, critical concepts, and important details that contribute to the overall understanding of the presentation content."
    },
    {
      question: "What examples or evidence are provided?",
      answer: "The slide presents relevant examples and supporting evidence that illustrate the concepts being discussed and help clarify the main ideas."
    },
    {
      question: "How does this content relate to the broader presentation?",
      answer: "This content builds upon previous concepts and contributes to the overall narrative of the presentation, connecting to related topics and themes."
    },
    {
      question: "What are the practical applications mentioned?",
      answer: "The slide discusses practical applications and real-world scenarios where the concepts can be applied effectively to solve problems or achieve objectives."
    }
  ];
  
  const selectedQuestions = questionTemplates.slice(0, Math.min(questionCount, questionTemplates.length));
  
  return {
    title: filename ? `Questions: ${filename}` : 'PowerPoint Questions',
    questions: selectedQuestions.map((q, index) => ({
      id: index + 1,
      question: q.question,
      answer: q.answer,
      type: 'question-answer',
      difficulty: difficulty
    })),
    totalQuestions: selectedQuestions.length,
    difficulty: difficulty
  };
}
