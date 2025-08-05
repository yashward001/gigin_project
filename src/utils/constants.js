/**
 * Application constants with updated thresholds for better GPA fraud detection
 */

// Status definitions
export const VERIFICATION_STATUS = {
  AUTHENTIC: 'AUTHENTIC',
  SUSPICIOUS: 'SUSPICIOUS',
  LIKELY_FRAUDULENT: 'LIKELY FRAUDULENT',
  ERROR: 'ERROR',
};

// Status thresholds - Updated to be more sensitive to GPA inconsistencies
export const STATUS_THRESHOLDS = {
  AUTHENTIC: 75, // Lowered from 80 to require better GPA consistency
  SUSPICIOUS: 40, // Increased from 30 to flag more documents with moderate issues
  LIKELY_FRAUDULENT: 0, // Authenticity score < 40 is considered likely fraudulent
};

// Define weights for different verification aspects
export const VERIFICATION_WEIGHTS = {
  EDUCATIONAL_CONTENT: 0.25, // Educational content consistency
  GPA_VERIFICATION: 0.45,    // Increased GPA verification weight (was 0.33)
  METADATA_VERIFICATION: 0.30, // Metadata consistency
};

// Threshold for GPA discrepancy severity
export const GPA_DISCREPANCY_THRESHOLDS = {
  SEVERE: 0.5,  // More than 0.5 difference is severe (was 1.0)
  MAJOR: 0.3,   // More than 0.3 difference is major (was 0.5)
  MODERATE: 0.2, // More than 0.2 difference is moderate (was 0.3)
  MINOR: 0.1     // More than 0.1 difference is minor
};

// Define impact on overall score for GPA discrepancies
export const GPA_SCORE_IMPACTS = {
  SEVERE: -70,   // Severe discrepancy reduces score substantially
  MAJOR: -50,    // Major discrepancy significantly reduces score
  MODERATE: -30, // Moderate discrepancy moderately reduces score  
  MINOR: -10     // Minor discrepancy slightly reduces score
};

// Typical grades for academic transcripts
export const COMMON_GRADES = [
  'A+', 'A', 'A-',
  'B+', 'B', 'B-',
  'C+', 'C', 'C-',
  'D+', 'D', 'D-',
  'F', 'Pass', 'Fail',
  'Incomplete', 'Withdrawn',
  'P', 'NP', 'CR', 'NC', // Additional common grade types
  'S', 'U', 'W', 'WP', 'WF', // Additional common grade types
];

// GPA scale mapping (for calculating GPA)
export const GPA_SCALE = {
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D+': 1.3,
  'D': 1.0,
  'D-': 0.7,
  'F': 0.0,
};

// Common editing software names
export const EDITING_SOFTWARE = [
  'Adobe Acrobat',
  'Adobe Photoshop',
  'Microsoft Word',
  'LibreOffice',
  'GIMP',
  'Foxit',
  'PDFsam',
  'PDF-XChange',
  'Nitro PDF',
  'Google Docs',
];

// Threshold for recent modification (in days)
export const RECENT_MODIFICATION_THRESHOLD = 30;

// Error messages
export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: 'The selected file is too large. Maximum allowed size is 10MB.',
  INVALID_FILE_TYPE: 'Please select a valid PDF file.',
  OCR_FAILED: 'Failed to extract text from the document. Please try again with a clearer PDF.',
  API_ERROR: 'An error occurred while communicating with the analysis server. Please try again later.',
  GENERAL_ERROR: 'An unexpected error occurred. Please try again later.',
};

// Claude models
export const CLAUDE_MODELS = {
  OPUS: 'claude-3-opus-20240229',
  SONNET: 'claude-3-sonnet-20240229',
  HAIKU: 'claude-3-haiku-20240307',
};