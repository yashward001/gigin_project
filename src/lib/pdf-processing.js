/**
 * Enhanced PDF-to-Image conversion for better OCR results
 */
import * as pdfjs from 'pdfjs-dist';
import { v4 as uuidv4 } from 'uuid';

// Initialize PDF.js worker properly for browser environment
if (typeof window !== 'undefined') {
  // Use a CDN-hosted worker file to avoid import issues
  pdfjs.GlobalWorkerOptions.workerSrc = 
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
}

/**
 * Convert a PDF file to an array of high-quality images for OCR
 * @param {File} file - The PDF file to convert
 * @returns {Promise<Array<string>>} Array of image data URLs
 */
export async function convertPDFToImages(file) {
  try {
    console.log("Starting enhanced PDF conversion...");
    const arrayBuffer = await file.arrayBuffer();
    console.log("File loaded as ArrayBuffer:", arrayBuffer.byteLength, "bytes");
    
    // Load the PDF document
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    console.log(`PDF loaded with ${pdf.numPages} pages`);
    
    const images = [];
    
    // Process each page with more detailed error handling
    for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 20); pageNum++) {
      // Process up to 20 pages, increased from 10
      try {
        console.log(`Processing page ${pageNum}...`);
        const page = await pdf.getPage(pageNum);
        
        // Use a higher scale for better OCR results
        const scale = 2.0; // Increased from 1.0 to improve text recognition
        const viewport = page.getViewport({ scale });
        
        // Create a canvas element
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        const context = canvas.getContext('2d', { alpha: false });
        
        // Set white background for better OCR
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Enhance rendering for text clarity
        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          // Enable text rendering options
          renderInteractiveForms: true,
          textLayer: true
        };
        
        // Render the page to canvas
        await page.render(renderContext).promise;
        
        console.log(`Page ${pageNum} rendered to canvas`);
        
        // Try to detect if this page contains tables (common in transcripts)
        // and optimize the image accordingly
        try {
          const textContent = await page.getTextContent();
          const hasTabularContent = detectTabularContent(textContent);
          
          // If tabular content detected, use a higher quality JPEG
          const imageQuality = hasTabularContent ? 0.95 : 0.9;
          const imageData = canvas.toDataURL('image/jpeg', imageQuality);
          images.push(imageData);
          
          console.log(`Page ${pageNum} converted to image${hasTabularContent ? ' (table detected)' : ''}`);
        } catch (textError) {
          // Fall back to standard image if text extraction fails
          const imageData = canvas.toDataURL('image/jpeg', 0.9);
          images.push(imageData);
          console.log(`Page ${pageNum} converted to image (fallback)`);
        }
      } catch (pageError) {
        console.error(`Error processing page ${pageNum}:`, pageError);
        // Continue with other pages even if one fails
      }
    }
    
    if (images.length === 0) {
      throw new Error('Could not convert any PDF pages to images');
    }
    
    console.log(`Successfully converted ${images.length} pages to images`);
    return images;
  } catch (error) {
    console.error('Error in convertPDFToImages:', error);
    throw new Error(`PDF conversion failed: ${error.message}`);
  }
}

/**
 * Detect if text content likely contains tables
 * @param {Object} textContent - Text content from PDF.js
 * @returns {boolean} True if tabular content is detected
 */
function detectTabularContent(textContent) {
  if (!textContent || !textContent.items || textContent.items.length === 0) {
    return false;
  }
  
  const items = textContent.items;
  
  // Count items that appear to be in columns (same x position)
  const xPositions = {};
  for (const item of items) {
    const xPos = Math.round(item.transform[4] / 5) * 5; // Round to nearest 5 units
    xPositions[xPos] = (xPositions[xPos] || 0) + 1;
  }
  
  // Count columns that have multiple items
  let columnCount = 0;
  for (const pos in xPositions) {
    if (xPositions[pos] >= 3) { // At least 3 items in the same column
      columnCount++;
    }
  }
  
  // Check for common transcript keywords
  const text = items.map(item => item.str).join(' ').toLowerCase();
  const hasTranscriptKeywords = 
    text.includes('grade') || 
    text.includes('course') || 
    text.includes('credit') || 
    text.includes('gpa') || 
    text.includes('semester');
  
  // Return true if we have multiple columns and transcript keywords
  return columnCount >= 3 && hasTranscriptKeywords;
}

/**
 * Extract basic metadata from a PDF file
 * @param {File} file - The PDF file to analyze
 * @returns {Promise<Object>} Object containing metadata information
 */
export async function extractMetadata(file) {
  try {
    console.log("Starting metadata extraction...");
    
    // Basic file metadata
    const metadata = {
      filename: file.name,
      filesize: file.size,
      filetype: file.type,
      last_modified: new Date(file.lastModified).toISOString(),
      analysis_id: uuidv4(),
      analysis_timestamp: new Date().toISOString()
    };
    
    // Calculate days since last modification
    const currentTime = new Date().getTime();
    const fileModTime = file.lastModified;
    const timeDifference = currentTime - fileModTime;
    metadata.days_since_modification = Math.round(timeDifference / (1000 * 60 * 60 * 24) * 100) / 100;
    
    // Try to extract PDF-specific metadata
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      
      try {
        const pdfInfo = await pdf.getMetadata();
        if (pdfInfo && pdfInfo.info) {
          metadata.pdf_info = {};
          
          // Copy relevant metadata
          const infoFields = [
            'Author', 'CreationDate', 'Creator', 'ModDate', 
            'Producer', 'Title', 'Subject', 'Keywords'
          ];
          
          for (const field of infoFields) {
            if (pdfInfo.info[field] !== undefined) {
              metadata.pdf_info[field] = pdfInfo.info[field].toString();
            }
          }
          
          // Check for editing software
          const metadataString = JSON.stringify(metadata.pdf_info).toLowerCase();
          const editingSoftware = [
            'adobe', 'acrobat', 'photoshop', 'illustrator', 'indesign',
            'microsoft word', 'word', 'excel', 'powerpoint',
            'libreoffice', 'openoffice',
            'foxit', 'nitro', 'pdf-xchange'
          ];
          
          metadata.detected_software = [];
          for (const software of editingSoftware) {
            if (metadataString.includes(software)) {
              metadata.detected_software.push(software);
            }
          }
        }
        
        // Get document info
        metadata.num_pages = pdf.numPages;
        
        console.log("PDF metadata extracted successfully");
      } catch (metadataError) {
        console.warn("Error extracting PDF metadata:", metadataError);
      }
    } catch (pdfError) {
      console.warn("Error loading PDF for metadata:", pdfError);
    }
    
    console.log("Metadata extraction complete");
    return metadata;
  } catch (error) {
    console.error('Error extracting metadata:', error);
    return {
      error: error.message,
      analysis_id: uuidv4(),
      analysis_timestamp: new Date().toISOString()
    };
  }
}