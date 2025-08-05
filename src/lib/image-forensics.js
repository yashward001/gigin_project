/**
 * Image Forensics Entry Point
 * 
 * This file provides backward compatibility while utilizing the new advanced system.
 */

// Import the advanced forensics integration
export { analyzeImageForensics } from './advanced-forensics-integration';

// Also export advanced functions for direct access
export { 
  analyzeImageForensicsAdvanced, 
  batchAnalyzeImages, 
  ForensicsConfig, 
  ForensicsUtils 
} from './advanced-forensics-integration';

// For backward compatibility, also export as default
import { analyzeImageForensics } from './advanced-forensics-integration';
export default analyzeImageForensics;