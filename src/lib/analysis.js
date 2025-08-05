import { askClaude } from './anthropic';

/**
 * Analyze transcript text and metadata using Claude
 * @param {string} transcriptText - The extracted text from the transcript
 * @param {Object} metadataInfo - The metadata information extracted from the PDF
 * @returns {Promise<Object>} - Analysis results
 */
export async function analyzeTranscript(transcriptText, metadataInfo) {
  try {
    // Validate inputs
    if (!transcriptText || typeof transcriptText !== 'string' || transcriptText.trim().length === 0) {
      throw new Error('Invalid or empty transcript text provided');
    }

    if (!metadataInfo || typeof metadataInfo !== 'object') {
      metadataInfo = {}; // Set default if not provided or invalid
    }
    
    // Prepare prompt for Claude
    const prompt = `
    You are a specialized AI assistant for academic transcript verification. 
    Analyze this transcript text and metadata to determine if it contains any signs of tampering or falsification.
    
    === TRANSCRIPT TEXT ===
    ${transcriptText}
    
    === METADATA INFORMATION ===
    ${JSON.stringify(metadataInfo, null, 2)}
    
    Please analyze this transcript and provide your output in a structured JSON format with NUMERIC values for the following metrics:

    \`\`\`json
    {
      "educational_content": {
        "course_count": 0,         // Number of courses detected
        "grade_count": 0,          // Number of grades detected
        "stated_gpa_values": [0.0], // All GPA values mentioned in transcript
        "format_score": 0,         // Score 0-100 on consistency with academic transcript format
        "course_codes": [],        // List of course codes found
        "grades_found": []         // List of grades found
      },
      "gpa_verification": {
        "calculated_gpa": 0.0,     // Your calculated GPA based on courses/grades
        "stated_initial_gpa": 0.0, // First stated GPA value if available
        "stated_final_gpa": 0.0,   // Last/final stated GPA value if available
        "gpa_consistency_score": 0, // Score 0-100 on GPA calculation consistency
        "gpa_discrepancy": 0.0     // Absolute difference between calculated and stated GPA
      },
      "metadata_verification": {
        "days_since_modification": 0,   // Days since file was modified
        "metadata_consistency_score": 0, // Score 0-100 on metadata consistency
        "has_recent_modification": false, // Boolean if modified recently
        "editing_software_detected": "",  // Name of editing software if detected
        "modification_after_creation": false // Boolean if modified after creation date
      },
      "overall_assessment": {
        "authenticity_score": 0,    // Overall score 0-100 (higher = more authentic)
        "fraud_probability": 0,     // Probability 0-100 of being fraudulent
        "tampering_indicators": [], // List of detected tampering indicators
        "status": ""               // "AUTHENTIC", "SUSPICIOUS", or "LIKELY FRAUDULENT"
      }
    }
    \`\`\`

    Ensure your response contains ONLY this JSON output with numeric values where specified, no explanatory text.
    Base your analysis on objective measurements, not subjective judgments.
    For each score, higher values (closer to 100) indicate more authentic/consistent results.
    `;
    
    // Call Claude API
    const response = await askClaude(prompt, {
      system: 'You are a specialized forensic expert in document verification. You must return ONLY structured data in JSON format.',
      temperature: 0.1,
      maxTokens: 4000,
    });
    
    if (!response || typeof response !== 'string') {
      throw new Error('Empty or invalid response from Claude API');
    }
    
    // Extract JSON content from the response (in case there's markdown formatting)
    let jsonStr = '';
    const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
    
    if (jsonMatch && jsonMatch[1]) {
      jsonStr = jsonMatch[1].trim();
    } else {
      // If no JSON code block is found, try to use the whole response
      jsonStr = response.trim();
    }
    
    // Check if we have valid JSON before parsing
    if (!jsonStr) {
      throw new Error('No JSON content found in Claude response');
    }
    
    // Parse the JSON
    let analysisData;
    try {
      analysisData = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('Error parsing JSON response:', parseError);
      throw new Error(`Failed to parse Claude's response as JSON: ${parseError.message}`);
    }
    
    // Validate the structure of the returned data
    if (!analysisData.educational_content || 
        !analysisData.gpa_verification || 
        !analysisData.metadata_verification || 
        !analysisData.overall_assessment) {
      throw new Error('Claude response missing required data sections');
    }
    
    return analysisData;
  } catch (error) {
    console.error('Error analyzing transcript:', error);
    
    // Return a default error response
    return {
      error: error.message,
      educational_content: {
        course_count: 0, 
        grade_count: 0, 
        stated_gpa_values: [], 
        format_score: 0, 
        course_codes: [], 
        grades_found: []
      },
      gpa_verification: {
        calculated_gpa: 0.0, 
        stated_initial_gpa: 0.0, 
        stated_final_gpa: 0.0, 
        gpa_consistency_score: 0, 
        gpa_discrepancy: 0.0
      },
      metadata_verification: {
        days_since_modification: 0, 
        metadata_consistency_score: 0, 
        has_recent_modification: false, 
        editing_software_detected: "", 
        modification_after_creation: false
      },
      overall_assessment: {
        authenticity_score: 0, 
        fraud_probability: 0, 
        tampering_indicators: [`Error: ${error.message}`], 
        status: "ERROR"
      }
    };
  }
}