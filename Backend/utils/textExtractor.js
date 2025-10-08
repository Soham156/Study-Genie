import fs from 'fs-extra';
import path from 'path';
import mammoth from 'mammoth';
import officeParser from 'officeparser';

// For PDF parsing, we'll implement a basic extraction
// You can replace this with a more robust PDF library later

export async function extractTextFromFile(filePath, mimeType) {
  try {
    switch (mimeType) {
      case 'application/pdf':
        return await extractFromPDF(filePath);
      
      case 'application/msword':
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return await extractFromWord(filePath);
      
      case 'application/vnd.ms-powerpoint':
      case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        return await extractFromPowerPoint(filePath);
      
      case 'text/plain':
        return await extractFromText(filePath);
      
      default:
        throw new Error(`Unsupported file type: ${mimeType}`);
    }
  } catch (error) {
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
}

async function extractFromPDF(filePath) {
  try {
    // PDF extraction is currently not available due to library compatibility issues
    // For now, return a placeholder message
    
    const filename = path.basename(filePath);
    throw new Error(`PDF text extraction is currently unavailable. Please upload a .txt file instead of "${filename}" to test the AI question generation.`);
    
  } catch (error) {

    const filename = path.basename(filePath);
    throw new Error(`Could not extract text from "${filename}": ${error.message}. Please try uploading a .txt file instead.`);
  }
}

async function extractFromWord(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    throw new Error(`Word document extraction failed: ${error.message}`);
  }
}

async function extractFromPowerPoint(filePath) {
  try {
    
    return new Promise((resolve, reject) => {
      officeParser.parseOffice(filePath, (data, err) => {
        if (err) {

          reject(new Error(`PowerPoint extraction failed: ${err.message || err}`));
        } else if (data) {

          resolve(data);
        } else {
          reject(new Error('No text content found in PowerPoint file'));
        }
      });
    });
  } catch (error) {

    throw new Error(`PowerPoint extraction failed: ${error.message}`);
  }
}

async function extractFromText(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Text file reading failed: ${error.message}`);
  }
}

// Clean and normalize extracted text
export function cleanText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Split text into chunks for processing
export function chunkText(text, maxLength = 2000, overlap = 200) {
  const chunks = [];
  let startIndex = 0;
  
  while (startIndex < text.length) {
    let endIndex = startIndex + maxLength;
    
    // Try to break at a sentence boundary
    if (endIndex < text.length) {
      const lastPeriod = text.lastIndexOf('.', endIndex);
      const lastExclamation = text.lastIndexOf('!', endIndex);
      const lastQuestion = text.lastIndexOf('?', endIndex);
      
      const lastSentenceEnd = Math.max(lastPeriod, lastExclamation, lastQuestion);
      
      if (lastSentenceEnd > startIndex + maxLength / 2) {
        endIndex = lastSentenceEnd + 1;
      }
    }
    
    chunks.push(text.slice(startIndex, endIndex).trim());
    startIndex = endIndex - overlap;
    
    if (startIndex >= text.length) break;
  }
  
  return chunks;
}
