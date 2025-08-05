import { createWorker } from 'tesseract.js';

/**
 * Process a file using Tesseract OCR with improved settings
 * @param {File} file - The file to process (PDF)
 * @returns {Promise<string>} The extracted text from the file
 */
export async function processFileWithTesseract(file) {
  try {
    console.log("Starting OCR processing...");
    
    // Import the PDF processing function dynamically to avoid circular dependencies
    const { convertPDFToImages } = await import('./pdf-processing');
    
    // Convert PDF to images
    console.log("Converting PDF to images...");
    const images = await convertPDFToImages(file);
    console.log(`Got ${images.length} images for OCR processing`);
    
    if (images.length === 0) {
      throw new Error('No images available for OCR processing');
    }
    
    // Initialize Tesseract worker with improved settings
    console.log("Initializing Tesseract worker...");
    const worker = await createWorker();
    
    // Load the English language model
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    // Set Tesseract to recognize text in table formats better
    await worker.setParameters({
      tessedit_pageseg_mode: '6', // Assume a single uniform block of vertically aligned text
      preserve_interword_spaces: '1',
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,-+():;/%$@#& ', // Add more characters relevant for transcripts
    });
    
    // Process each image with a timeout protection
    let fullText = '';
    const timeoutDuration = 90000; // 90 seconds timeout per page (increased from 60)
    
    for (let i = 0; i < images.length; i++) {
      try {
        console.log(`Starting OCR on image ${i + 1}/${images.length}`);
        
        // Use Promise.race to implement timeout
        const processingPromise = worker.recognize(images[i], {
          // Additional options specific to transcript recognition
          tessjs_create_hocr: '1',
          tessjs_create_tsv: '1',
        });
        
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error(`OCR timed out for page ${i + 1}`)), timeoutDuration);
        });
        
        const result = await Promise.race([processingPromise, timeoutPromise]);
        
        // Try to identify table structures in the page
        const hasTable = result.data.hocr && (
          result.data.hocr.includes('<table') || 
          (result.data.lines && result.data.lines.length > 5)
        );
        
        // For pages with tables, preserve the formatting better
        if (hasTable) {
          // Get lines from result and maintain their positioning
          let tableText = '';
          const lines = result.data.lines || [];
          let lastY = -1;
          
          for (const line of lines) {
            // Add newlines between different vertical positions
            if (lastY !== -1 && Math.abs(line.bbox.y0 - lastY) > 15) {
              tableText += '\n';
            }
            tableText += line.text + '\n';
            lastY = line.bbox.y0;
          }
          
          fullText += `---- PAGE ${i + 1} ----\n${tableText}\n\n`;
        } else {
          fullText += `---- PAGE ${i + 1} ----\n${result.data.text}\n\n`;
        }
        
        console.log(`Completed OCR on image ${i + 1}, extracted ${result.data.text.length} characters`);
      } catch (ocrError) {
        console.error(`OCR error on page ${i + 1}:`, ocrError);
        fullText += `---- PAGE ${i + 1} ----\n[OCR processing error: ${ocrError.message}]\n\n`;
      }
    }
    
    // Terminate the worker
    console.log("Terminating Tesseract worker...");
    await worker.terminate();
    
    // Post-process the text to better handle academic transcripts
    const processedText = postProcessTranscriptText(fullText);
    
    // Return the processed text
    console.log("OCR processing complete, text processed");
    return processedText || 'No text could be extracted from the document.';
  } catch (error) {
    console.error('Error in OCR processing:', error);
    throw new Error(`OCR processing failed: ${error.message}`);
  }
}

/**
 * Post-process extracted text to better handle academic transcript formats
 * @param {string} text - Raw extracted text
 * @returns {string} Processed text
 */
function postProcessTranscriptText(text) {
  if (!text) return text;
  
  // 1. Fix common OCR errors in transcripts
  let processed = text
    // Fix common grade characters
    .replace(/[oO](?=\s|$)/g, '0') // Replace 'o' or 'O' at end of line or before space with '0'
    .replace(/l(?=\.\d)/g, '1') // Replace 'l' before decimals with '1'
    .replace(/[Ii](?=\.\d)/g, '1') // Replace 'I' or 'i' before decimals with '1'
    .replace(/[B](?=\+)/g, 'B') // Ensure 'B+' is correctly identified
    .replace(/[Aa](?=\+)/g, 'A') // Ensure 'A+' is correctly identified
    .replace(/[Cc](?=\+)/g, 'C') // Ensure 'C+' is correctly identified
    .replace(/[Dd](?=\+)/g, 'D') // Ensure 'D+' is correctly identified
    
    // Fix common academic terms
    .replace(/[Gg][Pp][Aa]/g, 'GPA')
    .replace(/[Cc][Uu][Mm]/g, 'CUM')
    .replace(/[Ss][Ee][Mm][Ee][Ss][Tt][Ee][Rr]/g, 'SEMESTER')
    .replace(/[Cc][Oo][Uu][Rr][Ss][Ee]/g, 'COURSE')
    .replace(/[Gg][Rr][Aa][Dd][Ee]/g, 'GRADE')
    .replace(/[Cc][Rr][Ee][Dd][Ii][Tt]/g, 'CREDIT');
  
  // 2. Clean up excessive whitespace while preserving table structure
  processed = processed
    .replace(/\n{3,}/g, '\n\n') // Replace 3+ consecutive newlines with just 2
    .replace(/[ \t]+/g, ' ') // Normalize horizontal whitespace
    .trim();
  
  // 3. Try to detect and preserve table columns
  // Look for patterns like course codes followed by titles and grades
  const coursePattern = /([A-Z]{2,}\s?\d{3,})\s+([A-Za-z\s&]+)\s+(\d\.\d)\s+([A-F][+-]?|PASS|FAIL)/g;
  processed = processed.replace(coursePattern, '$1\t$2\t$3\t$4');
  
  // 4. Make sure common transcript sections are clearly identified
  const sectionKeywords = [
    'TRANSCRIPT', 'ACADEMIC RECORD', 'STUDENT', 'UNIVERSITY', 'COLLEGE', 
    'SEMESTER', 'TERM', 'COURSE', 'GRADE', 'CREDIT', 'GPA', 'CUMULATIVE'
  ];
  
  for (const keyword of sectionKeywords) {
    // Use word boundary regex to match whole words only
    const pattern = new RegExp(`\\b${keyword}\\b`, 'gi');
    processed = processed.replace(pattern, keyword.toUpperCase());
  }
  
  return processed;
}