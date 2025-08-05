/**
 * Gemini Pro Hybrid Forensics System
 * 
 * Combines lightweight technical extraction with Gemini Pro Vision AI
 * 4 Components: Metadata + ELA + Compression + Gemini Vision
 */

// Configuration
const GEMINI_CONFIG = {
  apiKey: 'AIzaSyCfvrXWGw9jyYzJ62TWH-lrNbDhrADjbfU', // Will be set via configureGemini()
  model: 'gemini-2.5-flash-preview-05-20',
  endpoint: 'https://generativelanguage.googleapis.com/v1beta2/models/gemini-pro-vision:generateMessage',
  maxImageSize: 10 * 1024 * 1024, // 10MB
  timeout: 30000
};


/**
 * Main Hybrid Forensics Analyzer
 */
class GeminiHybridForensics {
  constructor() {
    this.metadataExtractor = new MetadataExtractor();
    this.elaCalculator = new SimpleELACalculator();
    this.compressionAnalyzer = new CompressionAnalyzer();
  }

  /**
   * Complete hybrid analysis
   */
  async analyzeDocument(file) {
    try {
      console.log('🚀 Starting Gemini Hybrid Forensics Analysis...');
      const startTime = Date.now();

      // Step 1: Extract technical data (lightweight, fast)
      console.log('📊 Extracting technical data...');
      
      const [metadata, elaData, compressionData, imageData] = await Promise.all([
        this.metadataExtractor.extract(file),
        this.elaCalculator.calculate(file),
        this.compressionAnalyzer.analyze(file),
        this.prepareImageForGemini(file)
      ]);

      console.log('✅ Technical extraction completed');
      console.log(`- Metadata: ${JSON.stringify(metadata)}`);
      console.log(`- ELA: avg=${elaData.averageError}, regions=${elaData.suspiciousRegions}`);
      console.log(`- Compression: quality=${compressionData.qualityLevel}%, artifacts=${compressionData.blockArtifacts}`);

      // Step 2: Gemini Pro Vision analysis with technical context
      console.log('🤖 Running Gemini Pro Vision analysis...');
      const geminiResult = await this.analyzeWithGemini(imageData, metadata, elaData, compressionData);

      // Step 3: Combine results
      const finalResult = this.combineResults(metadata, elaData, compressionData, geminiResult, file);
      
      const totalTime = (Date.now() - startTime) / 1000;
      console.log(`✅ Hybrid analysis completed in ${totalTime.toFixed(2)}s`);
      
      return finalResult;

    } catch (error) {
      console.error('💥 Hybrid analysis failed:', error);
      return this.generateErrorResult(error, file);
    }
  }

  /**
   * Prepare image for Gemini API
   */
  async prepareImageForGemini(file) {
    return new Promise((resolve, reject) => {
      // Check file size
      if (file.size > GEMINI_CONFIG.maxImageSize) {
        reject(new Error(`File too large: ${file.size} bytes. Max: ${GEMINI_CONFIG.maxImageSize} bytes`));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target.result.split(',')[1];
        resolve({
          base64: base64,
          mimeType: file.type,
          size: file.size
        });
      };
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Analyze with Gemini Pro Vision + technical context
   */
  async analyzeWithGemini(imageData, metadata, elaData, compressionData) {
    try {
      if (!GEMINI_CONFIG.apiKey) {
        throw new Error('Gemini API key not configured. Call configureGemini(apiKey) first.');
      }

      const prompt = this.buildGeminiPrompt(metadata, elaData, compressionData);
      
      const requestBody = {
        contents: [{
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: imageData.mimeType,
                data: imageData.base64
              }
            }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1000,
        }
      };

      const response = await fetch(`${GEMINI_CONFIG.endpoint}?key=${GEMINI_CONFIG.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
         body: JSON.stringify({
          model: GEMINI_CONFIG.model,
          messages: [
          { role: 'system', content: 'You are an image forensics analyst. Analyze the image.' },
          { role: 'user',   content: contentBase64 }],
          temperature:     0.1,
          candidateCount:  1
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (!result.candidates || !result.candidates[0]?.content?.parts?.[0]?.text) {
        throw new Error('Invalid response from Gemini API');
      }

      const content = result.candidates[0].content.parts[0].text;
      console.log('🤖 Gemini raw response:', content);

      // Parse JSON response
      return this.parseGeminiResponse(content);

    } catch (error) {
      console.error('Gemini analysis failed:', error);
      throw error;
    }
  }

  /**
   * Build comprehensive prompt for Gemini
   */
  buildGeminiPrompt(metadata, elaData, compressionData) {
    return `You are a forensic document analysis expert. Analyze this image for authenticity and potential tampering.

TECHNICAL DATA EXTRACTED:
📅 FILE METADATA:
- Created: ${new Date(metadata.created).toLocaleDateString()}
- Modified: ${new Date(metadata.modified).toLocaleDateString()} 
- Days since modification: ${metadata.daysSinceModification.toFixed(1)}
- File size: ${(metadata.filesize / 1024).toFixed(1)} KB
- Dimensions: ${metadata.width || 'unknown'}x${metadata.height || 'unknown'}

🔍 ERROR LEVEL ANALYSIS (ELA):
- Average error: ${elaData.averageError.toFixed(1)} (normal: <15, suspicious: >20)
- Maximum error: ${elaData.maxError.toFixed(1)}
- Suspicious regions detected: ${elaData.suspiciousRegions}
- Quality estimate: ${elaData.qualityEstimate}%

📦 COMPRESSION ANALYSIS:
- JPEG quality level: ${compressionData.qualityLevel}%
- Block artifacts detected: ${compressionData.blockArtifacts}
- Recompression detected: ${compressionData.recompressionDetected ? 'YES' : 'NO'}
- Noise level: ${compressionData.noiseLevel}

ANALYSIS INSTRUCTIONS:
1. Examine the image visually for signs of tampering, editing, or inconsistencies
2. Correlate your visual findings with the technical data above
3. Look specifically for:
   - Inconsistent fonts, spacing, or formatting
   - Signs of text replacement or grade modifications
   - Visual artifacts that align with high ELA error regions
   - Quality differences between different parts of the document
   - Any evidence supporting or contradicting the technical findings

4. For academic transcripts specifically check:
   - Professional formatting and layout consistency
   - Logical academic progression and course codes
   - GPA calculations and grade consistency
   - Official document characteristics

RESPOND ONLY IN THIS EXACT JSON FORMAT:
{
  "fraud_probability": 25,
  "confidence": 85,
  "status": "AUTHENTIC",
  "visual_findings": {
    "document_quality": "professional/amateur/suspicious",
    "formatting_consistency": "consistent/inconsistent",
    "text_quality": "uniform/varied/suspicious",
    "layout_integrity": "intact/questionable/compromised"
  },
  "technical_correlation": {
    "ela_visual_match": "confirms/contradicts/neutral",
    "compression_artifacts_visible": true,
    "quality_inconsistencies": ["list", "of", "issues"]
  },
  "evidence": {
    "red_flags": ["suspicious", "findings"],
    "green_flags": ["authentic", "indicators"]
  },
  "detailed_analysis": "Comprehensive explanation of findings and reasoning"
}

STATUS OPTIONS: "AUTHENTIC", "SUSPICIOUS", "LIKELY_FRAUDULENT"
FRAUD_PROBABILITY: 0-100 (higher = more likely fraudulent)
CONFIDENCE: 0-100 (higher = more certain of assessment)`;
  }

  /**
   * Parse Gemini response and extract JSON
   */
  parseGeminiResponse(content) {
    try {
      // Look for JSON block
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // Fallback: try to parse entire content
      return JSON.parse(content);

    } catch (parseError) {
      console.warn('Failed to parse Gemini JSON response:', content);
      
      // Generate fallback response
      return {
        fraud_probability: 50,
        confidence: 30,
        status: "UNCERTAIN",
        visual_findings: {
          document_quality: "uncertain",
          formatting_consistency: "uncertain",
          text_quality: "uncertain",
          layout_integrity: "uncertain"
        },
        technical_correlation: {
          ela_visual_match: "neutral",
          compression_artifacts_visible: false,
          quality_inconsistencies: []
        },
        evidence: {
          red_flags: ["Unable to parse AI response"],
          green_flags: []
        },
        detailed_analysis: content,
        parse_error: true
      };
    }
  }

  /**
   * Combine all results into final assessment
   */
  combineResults(metadata, elaData, compressionData, geminiResult, file) {
    // Calculate weighted fraud probability
    const technicalWeight = 0.3;
    const geminiWeight = 0.7;

    // Technical score based on extracted data
    let technicalScore = 0;
    
    // Metadata red flags
    if (metadata.daysSinceModification < 1) technicalScore += 30;
    else if (metadata.daysSinceModification < 7) technicalScore += 15;
    
    // ELA red flags
    if (elaData.averageError > 20) technicalScore += 25;
    else if (elaData.averageError > 15) technicalScore += 10;
    
    if (elaData.suspiciousRegions > 5) technicalScore += 20;
    else if (elaData.suspiciousRegions > 2) technicalScore += 10;
    
    // Compression red flags
    if (compressionData.recompressionDetected) technicalScore += 15;
    if (compressionData.blockArtifacts > 20) technicalScore += 10;

    technicalScore = Math.min(100, technicalScore);

    // Combined fraud probability
    const combinedFraudProb = (technicalScore * technicalWeight) + 
                             (geminiResult.fraud_probability * geminiWeight);

    // Determine final status
    let finalStatus = 'AUTHENTIC';
    let riskLevel = 'LOW';
    
    if (combinedFraudProb >= 70) {
      finalStatus = 'LIKELY_FRAUDULENT';
      riskLevel = 'HIGH';
    } else if (combinedFraudProb >= 35) {
      finalStatus = 'SUSPICIOUS';
      riskLevel = 'MEDIUM';
    }

    // Collect all evidence
    const allTamperingIndicators = [];
    const allGreenFlags = [];

    // Technical evidence
    if (metadata.daysSinceModification < 7) {
      allTamperingIndicators.push({
        type: 'metadata',
        severity: metadata.daysSinceModification < 1 ? 'high' : 'medium',
        description: `File modified ${metadata.daysSinceModification.toFixed(1)} days after creation`,
        source: 'technical_analysis'
      });
    }

    if (elaData.averageError > 15) {
      allTamperingIndicators.push({
        type: 'ela_analysis',
        severity: elaData.averageError > 20 ? 'high' : 'medium',
        description: `High ELA error level: ${elaData.averageError.toFixed(1)} (normal: <15)`,
        source: 'technical_analysis'
      });
    }

    if (compressionData.recompressionDetected) {
      allTamperingIndicators.push({
        type: 'compression',
        severity: 'medium',
        description: 'JPEG recompression detected (typical in edited images)',
        source: 'technical_analysis'
      });
    }

    // Gemini evidence
    if (geminiResult.evidence?.red_flags) {
      geminiResult.evidence.red_flags.forEach(flag => {
        allTamperingIndicators.push({
          type: 'visual_analysis',
          severity: 'medium',
          description: flag,
          source: 'gemini_vision'
        });
      });
    }

    if (geminiResult.evidence?.green_flags) {
      geminiResult.evidence.green_flags.forEach(flag => {
        allGreenFlags.push({
          type: 'visual_analysis',
          description: flag,
          source: 'gemini_vision'
        });
      });
    }

    // Add technical green flags
    if (metadata.daysSinceModification > 30) {
      allGreenFlags.push({
        type: 'metadata',
        description: 'File age suggests authentic creation timeline',
        source: 'technical_analysis'
      });
    }

    if (elaData.averageError < 10) {
      allGreenFlags.push({
        type: 'ela_analysis', 
        description: 'Low ELA error levels indicate minimal editing',
        source: 'technical_analysis'
      });
    }

    return {
      basic_info: {
        filename: file.name,
        filesize: file.size,
        filetype: file.type,
        analysis_timestamp: new Date().toISOString(),
        analysis_type: 'gemini_hybrid_forensics'
      },

      overall_assessment: {
        tampering_likelihood: Math.round(combinedFraudProb),
        authenticity_score: Math.round(100 - combinedFraudProb),
        confidence_level: geminiResult.confidence > 80 ? 'high' : 
                         geminiResult.confidence > 60 ? 'medium' : 'low',
        status: finalStatus,
        tampering_indicators: allTamperingIndicators,
        green_flags: allGreenFlags
      },

      technical_analysis: {
        metadata: metadata,
        ela_analysis: elaData,
        compression_analysis: compressionData,
        technical_score: Math.round(technicalScore)
      },

      gemini_analysis: {
        ...geminiResult,
        model: 'gemini-pro-vision',
        provider: 'google'
      },

      ensemble_result: {
        final_fraud_probability: Math.round(combinedFraudProb) / 100,
        final_confidence: geminiResult.confidence / 100,
        status: finalStatus,
        risk_level: riskLevel,
        technical_weight: technicalWeight,
        ai_weight: geminiWeight
      },

      performance_metrics: {
        total_models: 4,
        processing_components: ['metadata', 'ela', 'compression', 'gemini_vision'],
        analysis_method: 'hybrid_technical_ai'
      }
    };
  }

  /**
   * Generate error result
   */
  generateErrorResult(error, file) {
    return {
      error: true,
      error_message: error.message,
      basic_info: {
        filename: file?.name || 'unknown',
        filesize: file?.size || 0,
        filetype: file?.type || 'unknown',
        analysis_timestamp: new Date().toISOString()
      },
      overall_assessment: {
        tampering_likelihood: 0,
        authenticity_score: 0,
        confidence_level: 'none',
        status: 'ERROR',
        tampering_indicators: [`Analysis failed: ${error.message}`],
        green_flags: []
      }
    };
  }
}

/**
 * Component 1: Metadata Extractor (Simple)
 */
class MetadataExtractor {
  async extract(file) {
    try {
      const currentTime = Date.now();
      const fileModTime = file.lastModified;
      const daysSinceModification = (currentTime - fileModTime) / (1000 * 60 * 60 * 24);

      // Try to get image dimensions
      let width, height;
      try {
        const dimensions = await this.getImageDimensions(file);
        width = dimensions.width;
        height = dimensions.height;
      } catch (e) {
        console.warn('Could not get image dimensions:', e.message);
      }

      return {
        filename: file.name,
        filesize: file.size,
        filetype: file.type,
        created: fileModTime, // Note: browser only gives lastModified
        modified: fileModTime,
        daysSinceModification: daysSinceModification,
        width: width,
        height: height,
        hasRecentModification: daysSinceModification < 7
      };
    } catch (error) {
      console.error('Metadata extraction failed:', error);
      return {
        filename: file.name,
        filesize: file.size,
        filetype: file.type,
        created: file.lastModified,
        modified: file.lastModified,
        daysSinceModification: 0,
        error: error.message
      };
    }
  }

  getImageDimensions(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => reject(new Error('Failed to load image for dimensions'));
      img.src = URL.createObjectURL(file);
    });
  }
}

/**
 * Component 2: Simple ELA Calculator (Moderate)
 */
class SimpleELACalculator {
  async calculate(file) {
    try {
      console.log('🔍 Calculating ELA...');
      
      // Load image to canvas
      const originalCanvas = await this.loadImageToCanvas(file);
      
      // Compress at different quality levels
      const quality90Canvas = await this.compressImage(originalCanvas, 0.90);
      const quality75Canvas = await this.compressImage(originalCanvas, 0.75);
      
      // Calculate error levels
      const ela90 = this.calculateErrorLevel(originalCanvas, quality90Canvas);
      const ela75 = this.calculateErrorLevel(originalCanvas, quality75Canvas);
      
      // Combine results
      const averageError = (ela90.average + ela75.average) / 2;
      const maxError = Math.max(ela90.max, ela75.max);
      
      // Count suspicious regions (simplified)
      const suspiciousRegions = this.countSuspiciousRegions(originalCanvas, quality75Canvas);
      
      // Estimate image quality
      const qualityEstimate = this.estimateImageQuality(originalCanvas);
      
      console.log(`✅ ELA completed: avg=${averageError.toFixed(1)}, max=${maxError.toFixed(1)}, regions=${suspiciousRegions}`);
      
      return {
        averageError: averageError,
        maxError: maxError,
        suspiciousRegions: suspiciousRegions,
        qualityEstimate: qualityEstimate,
        ela90: ela90.average,
        ela75: ela75.average
      };
      
    } catch (error) {
      console.error('ELA calculation failed:', error);
      return {
        averageError: 0,
        maxError: 0,
        suspiciousRegions: 0,
        qualityEstimate: 50,
        error: error.message
      };
    }
  }

  loadImageToCanvas(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  compressImage(canvas, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        const img = new Image();
        img.onload = () => {
          const newCanvas = document.createElement('canvas');
          const ctx = newCanvas.getContext('2d');
          newCanvas.width = canvas.width;
          newCanvas.height = canvas.height;
          ctx.drawImage(img, 0, 0);
          resolve(newCanvas);
        };
        img.src = URL.createObjectURL(blob);
      }, 'image/jpeg', quality);
    });
  }

  calculateErrorLevel(originalCanvas, compressedCanvas) {
    const original = originalCanvas.getContext('2d').getImageData(0, 0, originalCanvas.width, originalCanvas.height);
    const compressed = compressedCanvas.getContext('2d').getImageData(0, 0, compressedCanvas.width, compressedCanvas.height);
    
    let totalError = 0;
    let maxError = 0;
    const pixelCount = original.data.length / 4;
    
    for (let i = 0; i < original.data.length; i += 4) {
      // Calculate grayscale difference
      const origGray = (original.data[i] + original.data[i + 1] + original.data[i + 2]) / 3;
      const compGray = (compressed.data[i] + compressed.data[i + 1] + compressed.data[i + 2]) / 3;
      const error = Math.abs(origGray - compGray);
      
      totalError += error;
      maxError = Math.max(maxError, error);
    }
    
    return {
      average: totalError / pixelCount,
      max: maxError
    };
  }

  countSuspiciousRegions(originalCanvas, compressedCanvas) {
    const blockSize = 16;
    let suspiciousBlocks = 0;
    
    const ctx1 = originalCanvas.getContext('2d');
    const ctx2 = compressedCanvas.getContext('2d');
    
    for (let y = 0; y < originalCanvas.height - blockSize; y += blockSize) {
      for (let x = 0; x < originalCanvas.width - blockSize; x += blockSize) {
        const block1 = ctx1.getImageData(x, y, blockSize, blockSize);
        const block2 = ctx2.getImageData(x, y, blockSize, blockSize);
        
        let blockError = 0;
        for (let i = 0; i < block1.data.length; i += 4) {
          const gray1 = (block1.data[i] + block1.data[i + 1] + block1.data[i + 2]) / 3;
          const gray2 = (block2.data[i] + block2.data[i + 1] + block2.data[i + 2]) / 3;
          blockError += Math.abs(gray1 - gray2);
        }
        
        blockError /= (blockSize * blockSize);
        
        if (blockError > 20) { // Threshold for suspicious block
          suspiciousBlocks++;
        }
      }
    }
    
    return suspiciousBlocks;
  }

  estimateImageQuality(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Simple quality estimation based on edge density
    let edgePixels = 0;
    const data = imageData.data;
    
    for (let i = 0; i < data.length - 4; i += 4) {
      const current = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const next = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
      
      if (Math.abs(current - next) > 10) {
        edgePixels++;
      }
    }
    
    const edgeDensity = edgePixels / (data.length / 4);
    return Math.min(100, Math.max(20, edgeDensity * 1000));
  }
}

/**
 * Component 3: Compression Analyzer (Moderate)
 */
class CompressionAnalyzer {
  async analyze(file) {
    try {
      console.log('📦 Analyzing compression...');
      
      const canvas = await this.loadImageToCanvas(file);
      
      // Analyze JPEG compression characteristics
      const blockArtifacts = this.detectBlockArtifacts(canvas);
      const qualityLevel = this.estimateJPEGQuality(canvas);
      const recompressionDetected = this.detectRecompression(canvas);
      const noiseLevel = this.analyzeNoiseLevel(canvas);
      
      console.log(`✅ Compression analysis: quality=${qualityLevel}%, artifacts=${blockArtifacts}, recompression=${recompressionDetected}`);
      
      return {
        qualityLevel: qualityLevel,
        blockArtifacts: blockArtifacts,
        recompressionDetected: recompressionDetected,
        noiseLevel: noiseLevel
      };
      
    } catch (error) {
      console.error('Compression analysis failed:', error);
      return {
        qualityLevel: 80,
        blockArtifacts: 0,
        recompressionDetected: false,
        noiseLevel: 'unknown',
        error: error.message
      };
    }
  }

  loadImageToCanvas(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  detectBlockArtifacts(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    let artifacts = 0;
    
    // Check for 8x8 block boundaries (JPEG compression blocks)
    for (let y = 8; y < canvas.height - 8; y += 8) {
      for (let x = 8; x < canvas.width - 8; x += 8) {
        // Check horizontal discontinuity at block boundary
        const leftIdx = (y * canvas.width + (x - 1)) * 4;
        const rightIdx = (y * canvas.width + x) * 4;
        
        const leftGray = (data[leftIdx] + data[leftIdx + 1] + data[leftIdx + 2]) / 3;
        const rightGray = (data[rightIdx] + data[rightIdx + 1] + data[rightIdx + 2]) / 3;
        
        if (Math.abs(leftGray - rightGray) > 15) {
          artifacts++;
        }
      }
    }
    
    return artifacts;
  }

  estimateJPEGQuality(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Simple quality estimation based on variance
    let variance = 0;
    const data = imageData.data;
    const pixelCount = data.length / 4;
    
    // Calculate average
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
      sum += gray;
    }
    const mean = sum / pixelCount;
    
    // Calculate variance
    for (let i = 0; i < data.length; i += 4) {
      const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
      variance += Math.pow(gray - mean, 2);
    }
    variance /= pixelCount;
    
    // Convert variance to quality estimate
    return Math.min(100, Math.max(30, variance / 10));
  }

  detectRecompression(canvas) {
    // Simple recompression detection based on double quantization artifacts
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, Math.min(canvas.width, 256), Math.min(canvas.height, 256));
    
    // Look for periodic patterns in DCT coefficients (simplified)
    let periodicPatterns = 0;
    const data = imageData.data;
    
    for (let i = 0; i < data.length - 64; i += 64) {
      let pattern = 0;
      for (let j = 0; j < 64; j += 8) {
        const val1 = data[i + j];
        const val2 = data[i + j + 32];
        if (Math.abs(val1 - val2) < 5) pattern++;
      }
      if (pattern > 6) periodicPatterns++;
    }
    
    return periodicPatterns > 5;
  }

  analyzeNoiseLevel(canvas) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, Math.min(canvas.width, 200), Math.min(canvas.height, 200));
    const data = imageData.data;
    
    let noiseSum = 0;
    let count = 0;
    
    // Simple noise estimation using local variance
    for (let i = 4; i < data.length - 4; i += 4) {
      const current = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const prev = (data[i - 4] + data[i - 3] + data[i - 2]) / 3;
      const next = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
      
      const localVariance = Math.abs(current - prev) + Math.abs(current - next);
      noiseSum += localVariance;
      count++;
    }
    
    const avgNoise = count > 0 ? noiseSum / count : 0;
    
    if (avgNoise < 5) return 'low';
    else if (avgNoise < 15) return 'medium';
    else return 'high';
  }
}

/**
 * Main analysis function to be called by FileUploader
 */
export async function analyzeWithGeminiHybrid(file) {
  try {
    console.log('🚀 Starting Gemini Hybrid Analysis...');
    
    const analyzer = new GeminiHybridForensics();
    const results = await analyzer.analyzeDocument(file);
    
    console.log('✅ Gemini Hybrid Analysis completed successfully');
    return results;
    
  } catch (error) {
    console.error('💥 Gemini Hybrid Analysis failed:', error);
    throw new Error(`Gemini Hybrid Analysis failed: ${error.message}`);
  }
}

/**
 * Export the main class for direct usage
 */
export { GeminiHybridForensics };

/**
 * Check if Gemini API is properly configured
 */
export function isGeminiConfigured() {
  return GEMINI_CONFIG.apiKey !== null;
}

/**
 * Get current configuration status
 */
export function getGeminiConfig() {
  return {
    hasApiKey: GEMINI_CONFIG.apiKey !== null,
    model: GEMINI_CONFIG.model,
    maxImageSize: GEMINI_CONFIG.maxImageSize,
    timeout: GEMINI_CONFIG.timeout
  };
}