import { Router } from 'express';
import File from '../models/File.js';
import { generateSummary } from '../utils/aiServices.js';
import { extractTextFromFile } from '../utils/textExtractor.js';

const router = Router();

// Generate ASCII art mind map from uploaded file
router.post('/generate', async (req, res) => {
  try {
    const { fileId } = req.body;

    if (!fileId) {
      return res.status(400).json({ error: 'File ID is required' });
    }

    // Get file from database
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }// Extract text content from the file
    const textContent = await extractTextFromFile(file.filePath, file.mimeType);
    
    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'No text content could be extracted from the file' });
    }// Extract key concepts from the file content
    const concepts = await extractKeyConcepts(textContent);
    
    // Generate ASCII art mind map
    const asciiMindMap = generateASCIIMindMap(concepts);

    // Save the mind map (you can create a MindMap model if needed)
    const mindMapData = {
      fileId: fileId,
      content: asciiMindMap,
      concepts: concepts,
      createdAt: new Date()
    };

    res.json({
      success: true,
      mindMap: mindMapData
    });

  } catch (error) {// Return a fallback mind map on error
    const fallbackMindMap = generateASCIIMindMap({
      mainTopic: "Error Processing Document",
      concepts: [{
        name: "Processing Failed",
        subtopics: ["Unable to analyze document content", "Please try uploading a different file"]
      }]
    });
    
    res.json({
      success: true,
      mindMap: {
        fileId: req.body.fileId,
        content: fallbackMindMap,
        concepts: {
          mainTopic: "Error Processing Document",
          concepts: [{
            name: "Processing Failed",
            subtopics: ["Unable to analyze document content", "Please try uploading a different file"]
          }]
        },
        createdAt: new Date()
      }
    });
  }
});

// Extract key concepts from text content
async function extractKeyConcepts(textContent) {
  try {
    // Use AI service to extract key concepts via summary generation
    const prompt = `Extract the main concepts and relationships from this text as a summary with key topics:`;
    
    const summaryResponse = await generateSummary(textContent, 'detailed', 'mindmap');
    
    // Parse the summary to extract concepts
    return parseConceptsFromSummary(summaryResponse, textContent);
  } catch (error) {return extractConceptsFallback(textContent);
  }
}

// Parse concepts from AI-generated summary
function parseConceptsFromSummary(summary, originalText) {
  try {
    // Extract sentences from summary
    const sentences = summary.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const words = originalText.toLowerCase().match(/\b\w{4,}\b/g) || [];
    
    // Count word frequency
    const wordCount = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    // Get top keywords
    const topWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 6)
      .map(([word]) => word);
    
    // Create concept structure
    const mainTopic = topWords[0]?.charAt(0).toUpperCase() + topWords[0]?.slice(1) || "Document Analysis";
    
    return {
      mainTopic,
      concepts: sentences.slice(0, 5).map((sentence, index) => {
        const conceptName = topWords[index + 1]?.charAt(0).toUpperCase() + topWords[index + 1]?.slice(1) || `Concept ${index + 1}`;
        return {
          name: conceptName,
          subtopics: [
            sentence.trim().substring(0, 40) + "...",
            `Related to ${mainTopic.toLowerCase()}`
          ]
        };
      })
    };
  } catch (error) {return extractConceptsFallback(originalText);
  }
}

// Fallback concept extraction using simple text analysis
function extractConceptsFallback(textContent) {
  // Check if textContent is valid
  if (!textContent || typeof textContent !== 'string') {return {
      mainTopic: "Document Analysis",
      concepts: [{
        name: "Content Error",
        subtopics: ["Unable to extract text from document", "Please try a different file format"]
      }]
    };
  }

  const sentences = textContent.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const words = textContent.toLowerCase().match(/\b\w{4,}\b/g) || [];
  
  // Count word frequency
  const wordCount = {};
  words.forEach(word => {
    if (word.length > 3) { // Only count meaningful words
      wordCount[word] = (wordCount[word] || 0) + 1;
    }
  });
  
  // Get top keywords, excluding common words
  const commonWords = ['this', 'that', 'with', 'have', 'will', 'from', 'they', 'been', 'were', 'said', 'each', 'which', 'their', 'time', 'more', 'very', 'what', 'know', 'just', 'first', 'into', 'over', 'than', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'way', 'may', 'new', 'years', 'much', 'any', 'these', 'give', 'day', 'most', 'us'];
  
  const topWords = Object.entries(wordCount)
    .filter(([word]) => !commonWords.includes(word))
    .sort(([,a], [,b]) => b - a)
    .slice(0, 8)
    .map(([word]) => word);
  
  // Ensure we have at least one word
  if (topWords.length === 0) {
    return {
      mainTopic: "Document Summary",
      concepts: [{
        name: "Text Analysis",
        subtopics: ["Document contains limited extractable content", "Consider uploading a more detailed file"]
      }]
    };
  }

  const mainTopic = topWords[0]?.charAt(0).toUpperCase() + topWords[0]?.slice(1) || "Document Summary";
  
  return {
    mainTopic,
    concepts: topWords.slice(1, 6).map((word, index) => ({
      name: word.charAt(0).toUpperCase() + word.slice(1),
      subtopics: sentences
        .filter(s => s.toLowerCase().includes(word))
        .slice(0, 2)
        .map(s => s.trim().substring(0, 35) + "...")
        .concat([`Frequency: ${wordCount[word]} mentions`])
    }))
  };
}

// Generate ASCII art mind map
function generateASCIIMindMap(concepts) {
  const { mainTopic, concepts: conceptList } = concepts;
  
  let ascii = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                              🧠 ASCII MIND MAP 🧠                           ║
╚══════════════════════════════════════════════════════════════════════════════╝

                    ┌─────────────────────────────────────────┐
                    │        ${centerText(mainTopic.toUpperCase(), 30)}       │
                    │             (MAIN TOPIC)                │
                    └─────────────────┬───────────────────────┘
                                      │
                    ┌─────────────────┴───────────────────┐
                    │           CONCEPT BRANCHES          │
                    └─────────────────────────────────────┘
                                      │
`;

  const totalConcepts = Math.min(conceptList.length, 5); // Limit to 5 concepts for cleaner display
  conceptList.slice(0, totalConcepts).forEach((concept, index) => {
    const isLast = index === totalConcepts - 1;
    const connector = isLast ? '└─' : '├─';
    const verticalLine = isLast ? '  ' : '│ ';
    
    // Add concept with decorative box
    ascii += `                        ${connector}─┬─ ┌────────────────────────┐\n`;
    ascii += `                        ${verticalLine} │  │ ${centerText(concept.name, 20)} │\n`;
    ascii += `                        ${verticalLine} │  └────────────────────────┘\n`;
    ascii += `                        ${verticalLine} │\n`;
    
    // Add subtopics
    concept.subtopics.forEach((subtopic, subIndex) => {
      const isLastSub = subIndex === concept.subtopics.length - 1;
      const subConnector = isLastSub ? '└─' : '├─';
      const subLine = isLastSub ? '  ' : '│ ';
      
      ascii += `                        ${verticalLine} ${subConnector}─ • ${subtopic}\n`;
      if (!isLastSub && subIndex < concept.subtopics.length - 1) {
        ascii += `                        ${verticalLine} ${subLine}\n`;
      }
    });
    
    if (!isLast) {
      ascii += `                        │\n`;
      ascii += `                        │\n`;
    }
  });

  // Add decorative footer
  ascii += `
                                      │
                        ┌─────────────┴─────────────┐
                        │     📊 ANALYSIS COMPLETE  │
                        │    Generated by Study     │
                        │         Genie AI          │
                        └───────────────────────────┘

╔══════════════════════════════════════════════════════════════════════════════╗
║  🎯 Total Concepts: ${totalConcepts.toString().padStart(2, '0')}  │  📈 Relationships Mapped  │  ⚡ AI-Powered      ║
╚══════════════════════════════════════════════════════════════════════════════╝
`;

  return ascii;
}

// Alternative ASCII mind map style - more visual
function generateVisualASCIIMindMap(concepts) {
  const { mainTopic, concepts: conceptList } = concepts;
  
  let ascii = `
    ┌─────────────────────────────────────────────────────────────────────┐
    │                            ${centerText(mainTopic, 40)}                            │
    └─────────────────────┬───────────────────────────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         │                │                │
`;

  // Arrange concepts in a more visual tree structure
  const leftConcepts = conceptList.slice(0, Math.ceil(conceptList.length / 2));
  const rightConcepts = conceptList.slice(Math.ceil(conceptList.length / 2));
  
  // Add left branch
  leftConcepts.forEach((concept, index) => {
    ascii += `    ┌─────────────────┐    │    \n`;
    ascii += `    │  ${centerText(concept.name, 15)}  │    │    \n`;
    ascii += `    └─────────────────┘    │    \n`;
    
    concept.subtopics.forEach(subtopic => {
      ascii += `         │                │    \n`;
      ascii += `      ┌──┴──┐             │    \n`;
      ascii += `      │${centerText(subtopic.substring(0, 5), 5)}│             │    \n`;
      ascii += `      └─────┘             │    \n`;
    });
  });
  
  return ascii;
}

// Helper function to center text
function centerText(text, width) {
  if (text.length >= width) return text.substring(0, width);
  const padding = Math.floor((width - text.length) / 2);
  return ' '.repeat(padding) + text + ' '.repeat(width - padding - text.length);
}

export default router;
