/**
 * Unified Document Analysis Module
 * 
 * Provides a single entry point for analyzing both PDF and image documents
 * for potential tampering or manipulation.
 */

import { analyzePDFStructure } from './pdf-structure-analysis';
import { analyzeImageForensics } from './image-forensics';
import { extractMetadata } from './pdf-processing';
import { processFileWithTesseract } from './tesseract';

/**
 * Analyze any document file (PDF or image) for potential tampering
 * @param {File} file - The document file to analyze
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeDocument(file) {
  try {
    console.log("Starting unified document analysis for:", file.name);
    
    // Determine file type and route to appropriate analyzer
    const fileType = getFileType(file);
    console.log("Detected file type:", fileType);
    
    if (fileType === 'pdf') {
      return await analyzePDFDocument(file);
    } else if (fileType === 'image') {
      return await analyzeImageDocument(file);
    } else {
      throw new Error(`Unsupported file type: ${file.type}`);
    }
  } catch (error) {
    console.error("Error in document analysis:", error);
    return {
      error: error.message,
      file_info: {
        name: file.name,
        type: file.type,
        size: file.size
      },
      analysis_type: "error",
      document_type: getFileType(file) || "unknown"
    };
  }
}

/**
 * Determine the general file type from a File object
 * @param {File} file - The file to analyze
 * @returns {string} File type category ('pdf', 'image', or 'unknown')
 */
function getFileType(file) {
  if (file.type === 'application/pdf') {
    return 'pdf';
  } else if (file.type.startsWith('image/')) {
    return 'image';
  } else {
    return 'unknown';
  }
}

/**
 * Analyze a PDF document for potential tampering
 * @param {File} file - The PDF file to analyze
 * @returns {Promise<Object>} Analysis results
 */
async function analyzePDFDocument(file) {
  try {
    console.log("Starting PDF document analysis...");
    
    // Step 1: Extract metadata using existing function
    const metadata = await extractMetadata(file);
    
    // Step 2: Perform PDF structure analysis
    console.log("Performing PDF structure analysis...");
    const arrayBuffer = await file.arrayBuffer();
    const structureAnalysis = await analyzePDFStructure(arrayBuffer);
    
    // Step 3: Extract text content using OCR
    console.log("Extracting text content with OCR...");
    const extractedText = await processFileWithTesseract(file);
    
    // Step 4: Calculate structure consistency score
    const structureConsistencyScore = calculateStructureConsistencyScore(structureAnalysis);
    
    // Step 5: Combine results
    const result = {
      document_type: 'pdf',
      analysis_type: 'structure',
      file_info: {
        name: file.name,
        type: file.type,
        size: file.size,
        last_modified: new Date(file.lastModified).toISOString()
      },
      metadata,
      structure_analysis: structureAnalysis,
      extracted_text: extractedText.substring(0, 1000) + (extractedText.length > 1000 ? '...' : ''),
      structure_consistency_score: structureConsistencyScore,
      tampering_indicators: calculateStructuralTamperingIndicators(structureAnalysis)
    };
    
    console.log("PDF document analysis completed");
    return result;
  } catch (error) {
    console.error("Error in PDF document analysis:", error);
    throw error;
  }
}

/**
 * Analyze an image document for potential tampering
 * @param {File} file - The image file to analyze
 * @returns {Promise<Object>} Analysis results
 */
async function analyzeImageDocument(file) {
  try {
    console.log("Starting image document analysis...");
    
    // Step 1: Perform image forensics analysis
    const forensicsResults = await analyzeImageForensics(file);
    
    // Step 2: Extract text content using enhanced OCR
    console.log("Extracting text content from image with enhanced OCR...");
    let extractedText = '';
    
    try {
      // For images, we call enhanced Tesseract processing
      extractedText = await processImageWithEnhancedTesseract(file);
    } catch (ocrError) {
      console.warn("Enhanced OCR failed, trying basic OCR:", ocrError.message);
      try {
        // Fallback to basic OCR
        extractedText = await processImageWithTesseract(file);
      } catch (fallbackError) {
        console.warn("All OCR methods failed:", fallbackError.message);
        extractedText = `OCR processing failed: ${fallbackError.message}. Image file: ${file.name} (${file.type})`;
      }
    }
    
    // Step 3: Combine results
    const result = {
      document_type: 'image',
      analysis_type: 'forensic',
      file_info: {
        name: file.name,
        type: file.type,
        size: file.size,
        last_modified: new Date(file.lastModified).toISOString()
      },
      forensics_analysis: forensicsResults,
      extracted_text: extractedText, // Don't truncate for better analysis
      structure_consistency_score: 100 - forensicsResults.overall_assessment.tampering_likelihood,
      tampering_indicators: forensicsResults.overall_assessment.tampering_indicators.map(indicator => ({
        type: indicator.category || indicator.type,
        severity: indicator.severity || "medium",
        description: indicator.description,
        score_impact: indicator.severity === "high" ? -25 : 
                     indicator.severity === "medium" ? -15 : -5
      }))
    };
    
    console.log("Image document analysis completed");
    return result;
  } catch (error) {
    console.error("Error in image document analysis:", error);
    throw error;
  }
}

/**
 * Enhanced image processing with Tesseract OCR
 * @param {File} file - The image file to process
 * @returns {Promise<string>} The extracted text from the image
 */
async function processImageWithEnhancedTesseract(file) {
  try {
    console.log("Starting enhanced OCR processing for image...");
    
    // Import Tesseract dynamically
    const { createWorker } = await import('tesseract.js');
    
    // Create multiple workers for different OCR configurations
    const results = [];
    
    // Configuration 1: Standard academic document processing
    console.log("Running OCR with academic document configuration...");
    const worker1 = await createWorker();
    await worker1.loadLanguage('eng');
    await worker1.initialize('eng');
    await worker1.setParameters({
      tessedit_pageseg_mode: '1', // Automatic page segmentation with OSD
      tessedit_ocr_engine_mode: '1', // LSTM engine
      preserve_interword_spaces: '1',
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;()&/-+% ',
    });
    
    const result1 = await worker1.recognize(file);
    results.push(result1.data.text);
    await worker1.terminate();
    
    // Configuration 2: Table/structured data processing
    console.log("Running OCR with table-optimized configuration...");
    const worker2 = await createWorker();
    await worker2.loadLanguage('eng');
    await worker2.initialize('eng');
    await worker2.setParameters({
      tessedit_pageseg_mode: '6', // Uniform block of text
      tessedit_ocr_engine_mode: '1',
      preserve_interword_spaces: '1',
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;()&/-+% ',
    });
    
    const result2 = await worker2.recognize(file);
    results.push(result2.data.text);
    await worker2.terminate();
    
    // Configuration 3: Mixed content processing
    console.log("Running OCR with mixed content configuration...");
    const worker3 = await createWorker();
    await worker3.loadLanguage('eng');
    await worker3.initialize('eng');
    await worker3.setParameters({
      tessedit_pageseg_mode: '3', // Fully automatic page segmentation
      tessedit_ocr_engine_mode: '1',
      preserve_interword_spaces: '1',
    });
    
    const result3 = await worker3.recognize(file);
    results.push(result3.data.text);
    await worker3.terminate();
    
    // Combine and enhance results
    const combinedText = combineOCRResults(results);
    const enhancedText = enhanceTextForAcademicContent(combinedText);
    
    console.log("Enhanced OCR processing complete");
    console.log("Total extracted text length:", enhancedText.length);
    console.log("Sample extracted text:", enhancedText.substring(0, 800));
    
    return enhancedText || `No text could be extracted from the image: ${file.name}`;
  } catch (error) {
    console.error('Error in enhanced image OCR processing:', error);
    throw new Error(`Enhanced image OCR processing failed: ${error.message}`);
  }
}

/**
 * Basic image processing with Tesseract OCR (fallback)
 * @param {File} file - The image file to process
 * @returns {Promise<string>} The extracted text from the image
 */
async function processImageWithTesseract(file) {
  try {
    console.log("Starting basic OCR processing for image...");
    
    const { createWorker } = await import('tesseract.js');
    
    const worker = await createWorker();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    await worker.setParameters({
      tessedit_pageseg_mode: '1',
      preserve_interword_spaces: '1',
    });
    
    const { data: { text } } = await worker.recognize(file);
    await worker.terminate();
    
    console.log("Basic OCR processing complete, extracted text length:", text.length);
    return enhanceTextForAcademicContent(text) || `No text could be extracted from the image: ${file.name}`;
  } catch (error) {
    console.error('Error in basic image OCR processing:', error);
    throw new Error(`Basic image OCR processing failed: ${error.message}`);
  }
}

/**
 * Combine multiple OCR results to get the best text extraction
 * @param {Array<string>} results - Array of OCR results
 * @returns {string} Combined and optimized text
 */
function combineOCRResults(results) {
  // Find the longest result as the base
  const baseResult = results.reduce((a, b) => a.length > b.length ? a : b, '');
  
  // Extract unique lines from all results
  const allLines = new Set();
  
  results.forEach(result => {
    const lines = result.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    lines.forEach(line => allLines.add(line));
  });
  
  // Combine unique lines
  const combinedLines = Array.from(allLines);
  
  // Sort lines to maintain document structure (simple heuristic)
  combinedLines.sort((a, b) => {
    // Prioritize lines that appear in the base result
    const aInBase = baseResult.includes(a);
    const bInBase = baseResult.includes(b);
    
    if (aInBase && !bInBase) return -1;
    if (!aInBase && bInBase) return 1;
    
    // Otherwise, sort by position in base result
    if (aInBase && bInBase) {
      return baseResult.indexOf(a) - baseResult.indexOf(b);
    }
    
    return 0;
  });
  
  return combinedLines.join('\n');
}

/**
 * Enhance extracted text specifically for academic content detection
 * @param {string} text - Raw OCR text
 * @returns {string} Enhanced text
 */
function enhanceTextForAcademicContent(text) {
  if (!text) return text;
  
  let enhanced = text
    // Fix common academic terms
    .replace(/[Nn][Aa][Nn][Yy][Aa][Nn][Gg]/gi, 'NANYANG')
    .replace(/[Tt][Ee][Cc][Hh][Nn][Oo][Ll][Oo][Gg][Ii][Cc][Aa][Ll]/gi, 'TECHNOLOGICAL')
    .replace(/[Uu][Nn][Ii][Vv][Ee][Rr][Ss][Ii][Tt][Yy]/gi, 'UNIVERSITY')
    .replace(/[Ee][Xx][Aa][Mm][Ii][Nn][Aa][Tt][Ii][Oo][Nn]/gi, 'EXAMINATION')
    .replace(/[Rr][Ee][Ss][Uu][Ll][Tt][Ss]/gi, 'RESULTS')
    
    // Fix GPA-related terms
    .replace(/[Gg][Pp][Aa]/gi, 'GPA')
    .replace(/[Cc][Gg][Pp][Aa]/gi, 'CGPA')
    .replace(/[Cc]umulative[^\w]*[Gg]rade[^\w]*[Pp]oint[^\w]*[Aa]verage/gi, 'Cumulative Grade Point Average')
    .replace(/[Gg]rade[^\w]*[Pp]oint[^\w]*[Aa]verage/gi, 'Grade Point Average')
    
    // Fix common course-related terms
    .replace(/[Cc][Oo][Uu][Rr][Ss][Ee]/gi, 'Course')
    .replace(/[Ss][Ee][Mm][Ee][Ss][Tt][Ee][Rr]/gi, 'SEMESTER')
    .replace(/[Aa][Cc][Aa][Dd][Ee][Mm][Ii][Cc]/gi, 'Academic')
    .replace(/[Uu][Nn][Ii][Tt][Ss]/gi, 'Units')
    
    // Fix grade letters
    .replace(/\bA\+/g, 'A+')
    .replace(/\bB\+/g, 'B+')
    .replace(/\bC\+/g, 'C+')
    .replace(/\bD\+/g, 'D+')
    .replace(/\bA-/g, 'A-')
    .replace(/\bB-/g, 'B-')
    .replace(/\bC-/g, 'C-')
    
    // Fix decimal numbers
    .replace(/(\d)\s*\.\s*(\d)/g, '$1.$2')
    .replace(/(\d)\s*,\s*(\d)/g, '$1.$2') // Sometimes OCR confuses . and ,
    
    // Fix course codes (common patterns)
    .replace(/([A-Z]{2})(\d{4})/g, '$1$2')
    .replace(/([A-Z]{2})(\d{3})/g, '$1$2')
    .replace(/([A-Z]{3})(\d{3})/g, '$1$2')
    
    // Fix common OCR errors
    .replace(/[Il1]\s*\.\s*([0-9])/g, '1.$1') // I or l mistaken for 1
    .replace(/[Oo]\s*\.\s*([0-9])/g, '0.$1') // O mistaken for 0
    .replace(/[Ss]\s*\.\s*([0-9])/g, '5.$1') // S mistaken for 5
    
    // Improve spacing around key terms
    .replace(/(GPA|CGPA|Grade Point Average)\s*:?\s*(\d+\.?\d*)/gi, '$1: $2')
    .replace(/(Total Academic Units|Academic Units)\s*:?\s*(\d+)/gi, '$1: $2')
    
    // Clean up excessive whitespace
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n');
  
  return enhanced.trim();
}

/**
 * Calculate structure consistency score from PDF structure analysis
 * @param {Object} structureAnalysis - Results from PDF structure analysis
 * @returns {number} Consistency score (0-100)
 */
function calculateStructureConsistencyScore(structureAnalysis) {
  // Start with perfect score and subtract based on issues
  let score = 100;
  
  // Deduct points for suspicious object references
  const refCount = structureAnalysis.object_references.suspicious_reassignments.length;
  if (refCount > 0) {
    score -= Math.min(refCount * 5, 25);
  }
  
  // Deduct points for suspicious numbering patterns
  const patternCount = structureAnalysis.numbering_patterns.suspicious_patterns.length;
  if (patternCount > 0) {
    score -= Math.min(patternCount * 5, 15);
  }
  
  // Deduct points for suspicious new objects
  const newObjCount = structureAnalysis.new_objects.suspicious_new_objects.length;
  if (newObjCount > 0) {
    score -= Math.min(newObjCount * 5, 30);
  }
  
  // Deduct points for suspicious XREF modifications
  const xrefCount = structureAnalysis.xref_analysis.suspicious_modifications.length;
  if (xrefCount > 0) {
    score -= Math.min(xrefCount * 10, 30);
  }
  
  // Ensure score doesn't go below 0
  return Math.max(0, score);
}

/**
 * Calculate tampering indicators based on structural analysis
 * @param {Object} structureAnalysis - Results from PDF structure analysis
 * @returns {Array} Array of tampering indicators
 */
function calculateStructuralTamperingIndicators(structureAnalysis) {
  const indicators = [];
  
  // 1. Check for suspicious object references
  if (structureAnalysis.object_references.suspicious_reassignments.length > 0) {
    indicators.push({
      type: "object_references",
      severity: structureAnalysis.object_references.suspicious_reassignments.length > 3 ? "high" : "medium",
      description: `Found ${structureAnalysis.object_references.suspicious_reassignments.length} suspicious object reference reassignments, indicating possible content replacement`,
      score_impact: -15
    });
  }
  
  // 2. Check for numbering pattern disruptions
  if (structureAnalysis.numbering_patterns.suspicious_patterns.length > 0) {
    indicators.push({
      type: "numbering_patterns",
      severity: "medium",
      description: `Found ${structureAnalysis.numbering_patterns.suspicious_patterns.length} suspicious object numbering patterns, indicating possible document editing`,
      score_impact: -10
    });
  }
  
  // 3. Check for suspicious new objects
  if (structureAnalysis.new_objects.suspicious_new_objects.length > 0) {
    indicators.push({
      type: "new_objects",
      severity: structureAnalysis.new_objects.suspicious_new_objects.length > 5 ? "high" : "medium",
      description: `Found ${structureAnalysis.new_objects.suspicious_new_objects.length} suspicious new objects, potentially replacing original content`,
      score_impact: -20
    });
  }
  
  // 4. Check for XREF table modifications
  if (structureAnalysis.xref_analysis.suspicious_modifications.length > 0) {
    indicators.push({
      type: "xref_modifications",
      severity: "high",
      description: `Found ${structureAnalysis.xref_analysis.suspicious_modifications.length} suspicious cross-reference table modifications, strong indicator of document tampering`,
      score_impact: -25
    });
  }
  
  // 5. Overall tampering likelihood
  if (structureAnalysis.overall_assessment.tampering_likelihood > 50) {
    indicators.push({
      type: "structural_tampering",
      severity: structureAnalysis.overall_assessment.tampering_likelihood > 75 ? "critical" : "high",
      description: `Document structure analysis indicates ${structureAnalysis.overall_assessment.tampering_likelihood}% likelihood of tampering`,
      score_impact: -30
    });
  }
  
  return indicators;
}