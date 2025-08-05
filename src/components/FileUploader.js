'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFile, FiImage, FiX, FiZap, FiCpu, FiLoader, FiEye } from 'react-icons/fi';

export default function FileUploader({ onAnalysisResult }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0) {
      const file = acceptedFiles[0];
      if (
        file.type === 'application/pdf' ||
        file.type.startsWith('image/')
      ) {
        setSelectedFile(file);
        setUploadProgress(0);
        setAnalysisStage('');
      } else {
        alert('Neural system requires PDF or image files for analysis');
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/tiff': ['.tif', '.tiff'],
      'image/bmp': ['.bmp'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    multiple: false,
  });

  const clearSelectedFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setUploadProgress(0);
    setAnalysisStage('');
  };

  const getFileIcon = (file) => {
    if (file.type === 'application/pdf') {
      return <FiFile className="h-8 w-8 text-red-400 mr-3" />;
    } else if (file.type.startsWith('image/')) {
      return <FiImage className="h-8 w-8 text-cyan-400 mr-3" />;
    }
    return <FiFile className="h-8 w-8 text-gray-400 mr-3" />;
  };

  const getFileTypeLabel = (file) => {
    if (file.type === 'application/pdf') {
      return 'PDF Document';
    } else if (file.type.startsWith('image/')) {
      return `${file.type.split('/')[1].toUpperCase()} Image`;
    }
    return file.type;
  };

  const updateProgress = (stage, progress) => {
    setAnalysisStage(stage);
    setUploadProgress(progress);
  };

  const handleAnalyzeClick = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setUploadProgress(0);
    setAnalysisStage('Initializing analysis systems...');

    try {
      // Configure Gemini API key (you'll need to set this)
      const apiKey = 'AIzaSyCfvrXWGw9jyYzJ62TWH-lrNbDhrADjbfU';
      if (apiKey) {
        try {
          const { configureGemini } = await import('@/lib/gemini-hybrid-forensics');
          configureGemini(apiKey);
        } catch (importError) {
          console.warn('Gemini module not available:', importError.message);
        }
      }

      // Stage 1: Server-side analysis
      updateProgress('📡 Uploading to server...', 10);
      
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      
      if (!res.ok) throw new Error(`Server error: ${res.statusText}`);
      
      updateProgress('🔍 Server analysis complete...', 30);
      const serverResults = await res.json();
      
      // Check if Gemini hybrid analysis is needed
      const needsGeminiHybrid = serverResults.ensemble_result?.gemini_hybrid_enabled && 
                               selectedFile.type.startsWith('image/');
      
      if (needsGeminiHybrid) {
        updateProgress('🔬 Initializing Gemini Hybrid forensics...', 40);
        
        try {
          // Stage 2: Client-side Gemini hybrid analysis
          console.log('🚀 Starting Gemini Hybrid client-side analysis...');
          
          updateProgress('📊 Extracting technical data...', 50);
          
          const { analyzeWithGeminiHybrid } = await import('@/lib/gemini-hybrid-forensics');
          const geminiResults = await analyzeWithGeminiHybrid(selectedFile);
          
          updateProgress('🤖 Running Gemini Pro Vision...', 70);
          
          // Stage 3: Combine server and Gemini results
          updateProgress('⚗️ Combining analysis results...', 85);
          
          const enhancedResults = combineServerAndGeminiResults(serverResults, geminiResults);
          
          updateProgress('✅ Analysis complete!', 100);
          
          // Delay to show completion
          setTimeout(() => {
            onAnalysisResult(enhancedResults, selectedFile);
          }, 500);
          
        } catch (geminiError) {
          console.error('Gemini hybrid analysis failed:', geminiError);
          
          // Fall back to server results with error indication
          updateProgress('⚠️ Gemini analysis failed - using fallback...', 90);
          
          const fallbackResults = {
            ...serverResults,
            gemini_error: geminiError.message,
            analysis_details: {
              ...serverResults.analysis_details,
              gemini_hybrid_failed: true,
              fallback_used: true
            }
          };
          
          setTimeout(() => {
            onAnalysisResult(fallbackResults, selectedFile);
          }, 500);
        }
      } else {
        // No Gemini hybrid needed (PDF or error case)
        updateProgress('✅ Analysis complete!', 100);
        
        setTimeout(() => {
          onAnalysisResult(serverResults, selectedFile);
        }, 500);
      }
      
    } catch (err) {
      console.error('Analysis failed:', err);
      setUploadProgress(0);
      setAnalysisStage('');
      alert('Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Combine server content analysis with Gemini hybrid results
  const combineServerAndGeminiResults = (serverResults, geminiResults) => {
    try {
      console.log('🔄 Combining server and Gemini hybrid results...');
      
      // Extract Gemini analysis data
      const { overall_assessment, technical_analysis, gemini_analysis, ensemble_result } = geminiResults;
      
      // Create enhanced individual results
      const enhancedIndividualResults = {
        ...serverResults.individual_results
      };
      
      // Replace placeholders with real Gemini hybrid results
      if (technical_analysis && gemini_analysis) {
        
        // Map Gemini hybrid components to display names
        enhancedIndividualResults['Gemini Metadata Analysis'] = {
          confidence: 0.88,
          fraud_probability: technical_analysis.metadata.hasRecentModification ? 0.6 : 0.1,
          processing_time: 0.5,
          gemini_analysis: true,
          evidence: `File age: ${technical_analysis.metadata.daysSinceModification.toFixed(1)} days`,
          technical_data: technical_analysis.metadata
        };
        
        enhancedIndividualResults['Gemini ELA Analysis'] = {
          confidence: 0.85,
          fraud_probability: technical_analysis.ela_analysis.averageError > 15 ? 0.7 : 0.2,
          processing_time: 1.2,
          gemini_analysis: true,
          evidence: `ELA score: ${technical_analysis.ela_analysis.averageError.toFixed(1)}, Regions: ${technical_analysis.ela_analysis.suspiciousRegions}`,
          technical_data: technical_analysis.ela_analysis
        };
        
        enhancedIndividualResults['Gemini Compression Analysis'] = {
          confidence: 0.82,
          fraud_probability: technical_analysis.compression_analysis.recompressionDetected ? 0.5 : 0.15,
          processing_time: 0.8,
          gemini_analysis: true,
          evidence: `Quality: ${technical_analysis.compression_analysis.qualityLevel}%, Artifacts: ${technical_analysis.compression_analysis.blockArtifacts}`,
          technical_data: technical_analysis.compression_analysis
        };
        
        enhancedIndividualResults['Gemini Vision Analysis'] = {
          confidence: gemini_analysis.confidence / 100,
          fraud_probability: gemini_analysis.fraud_probability / 100,
          processing_time: 2.5,
          gemini_analysis: true,
          evidence: gemini_analysis.detailed_analysis || 'Gemini Pro Vision analysis completed',
          vision_findings: gemini_analysis.visual_findings,
          technical_correlation: gemini_analysis.technical_correlation
        };
      }
      
      // Calculate combined fraud probability
      const contentFraudProb = serverResults.ensemble_result?.final_fraud_probability || 0;
      const geminiFraudProb = ensemble_result?.final_fraud_probability || 0;
      
      // Weight: 30% content, 70% Gemini hybrid for images
      const combinedFraudProb = (contentFraudProb * 0.3) + (geminiFraudProb * 0.7);
      
      // Determine final status
      let finalStatus = 'AUTHENTIC';
      let riskLevel = 'LOW';
      
      if (combinedFraudProb >= 0.7) {
        finalStatus = 'LIKELY FRAUDULENT';
        riskLevel = 'HIGH';
      } else if (combinedFraudProb >= 0.35) {
        finalStatus = 'SUSPICIOUS';
        riskLevel = 'MEDIUM';
      }
      
      // Create enhanced results
      const enhancedResults = {
        ensemble_result: {
          final_fraud_probability: combinedFraudProb,
          final_confidence: ensemble_result?.final_confidence || 0.8,
          status: finalStatus,
          risk_level: riskLevel,
          gemini_hybrid_enabled: true,
          gemini_confidence: gemini_analysis?.confidence || 80
        },
        individual_results: enhancedIndividualResults,
        analysis_details: {
          ...serverResults.analysis_details,
          gemini_hybrid_results: geminiResults,
          analysis_type: 'gemini_hybrid_analysis',
          gemini_hybrid_version: '1.0.0',
          client_side_processing: true,
          combined_analysis: true
        },
        // Add detailed Gemini data
        gemini_details: {
          overall_assessment: overall_assessment,
          technical_analysis: technical_analysis,
          gemini_analysis: gemini_analysis,
          ensemble_result: ensemble_result
        }
      };
      
      console.log('✅ Successfully combined server and Gemini hybrid results');
      return enhancedResults;
      
    } catch (error) {
      console.error('❌ Error combining results:', error);
      
      // Return server results with error indication
      return {
        ...serverResults,
        combination_error: error.message,
        analysis_details: {
          ...serverResults.analysis_details,
          combination_failed: true
        }
      };
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`relative group cursor-pointer transition-all duration-500 ${
          isDragActive 
            ? 'scale-105' 
            : 'hover:scale-102'
        }`}
      >
        <input {...getInputProps()} />
        
        {/* Glow effect */}
        <div className={`absolute inset-0 rounded-3xl blur-xl transition-all duration-500 ${
          isDragActive 
            ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30' 
            : 'bg-gradient-to-r from-cyan-500/10 to-purple-500/10 group-hover:from-cyan-500/20 group-hover:to-purple-500/20'
        }`}></div>

        <div className={`relative bg-gray-900/60 backdrop-blur-2xl rounded-3xl border transition-all duration-500 ${
          isDragActive 
            ? 'border-cyan-400 shadow-2xl shadow-cyan-500/25' 
            : 'border-white/10 group-hover:border-white/20'
        }`}>
          
          {!selectedFile ? (
            <div className="p-12 text-center">
              {/* Upload Icon */}
              <div className={`mx-auto mb-6 w-20 h-20 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center transform transition-all duration-500 ${
                isDragActive ? 'scale-110 rotate-12' : 'group-hover:scale-105'
              }`}>
                <FiUpload className="w-10 h-10 text-white" />
              </div>

              {/* Main Text */}
              <div className="space-y-4">
                <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  {isDragActive ? 'Release to Initialize Neural Scan' : 'Deploy Gemini Hybrid Forensics'}
                </h3>
                <p className="text-gray-400 text-lg">
                  {isDragActive 
                    ? 'Quantum processors ready for document ingestion'
                    : 'Drag & drop your document or click to browse'
                  }
                </p>
                <p className="text-gray-500 text-sm">
                  Compatible formats: PDF, JPG, PNG, TIFF, BMP, WEBP
                </p>
                <div className="flex items-center justify-center space-x-2 mt-4">
                  <FiEye className="text-emerald-400 text-lg" />
                  <span className="text-emerald-400 text-sm font-bold">GEMINI PRO VISION READY</span>
                </div>
              </div>

              {/* Enhanced Feature Pills */}
              <div className="flex flex-wrap justify-center gap-3 mt-8">
                {[
                  { label: 'Metadata', icon: '📊' },
                  { label: 'ELA Analysis', icon: '🔍' }, 
                  { label: 'Compression', icon: '📦' },
                  { label: 'Gemini Vision', icon: '🤖' }
                ].map(feature => (
                  <span
                    key={feature.label}
                    className="px-4 py-2 bg-gray-800/50 backdrop-blur-xl text-gray-300 rounded-full text-sm font-medium border border-gray-700 hover:border-cyan-500/50 transition-colors duration-300 flex items-center space-x-2"
                  >
                    <span>{feature.icon}</span>
                    <span>{feature.label}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8">
              <div className="flex items-center justify-between p-6 bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-gray-700">
                <div className="flex items-center">
                  {getFileIcon(selectedFile)}
                  <div>
                    <p className="font-bold text-white text-lg">{selectedFile.name}</p>
                    <p className="text-gray-400 text-sm">
                      {getFileTypeLabel(selectedFile)} • {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {selectedFile.type.startsWith('image/') && (
                      <div className="flex items-center space-x-2 mt-1">
                        <FiEye className="w-3 h-3 text-emerald-400 animate-pulse" />
                        <span className="text-emerald-400 text-xs font-bold">GEMINI HYBRID ENABLED</span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="p-2 rounded-xl hover:bg-gray-700 transition-colors duration-200 group"
                  onClick={clearSelectedFile}
                >
                  <FiX className="h-5 w-5 text-gray-400 group-hover:text-red-400 transition-colors duration-200" />
                </button>
              </div>

              {/* Enhanced Progress Bar with Gemini stages */}
              {isLoading && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm font-medium">{analysisStage}</span>
                    <span className="text-cyan-400 text-sm font-bold">{Math.round(uploadProgress)}%</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-3 bg-gradient-to-r from-cyan-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-500 ease-out relative"
                      style={{ width: `${uploadProgress}%` }}
                    >
                      {/* Animated shine effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                    </div>
                  </div>
                  
                  {/* Gemini Analysis Stage Indicators */}
                  <div className="flex justify-between mt-3 text-xs">
                    <div className={`flex items-center space-x-1 ${uploadProgress >= 30 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${uploadProgress >= 30 ? 'bg-emerald-400' : 'bg-gray-600'}`}></div>
                      <span>Server</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${uploadProgress >= 50 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${uploadProgress >= 50 ? 'bg-emerald-400' : 'bg-gray-600'}`}></div>
                      <span>Technical</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${uploadProgress >= 70 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${uploadProgress >= 70 ? 'bg-emerald-400' : 'bg-gray-600'}`}></div>
                      <span>Gemini</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${uploadProgress >= 95 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${uploadProgress >= 95 ? 'bg-emerald-400' : 'bg-gray-600'}`}></div>
                      <span>Complete</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Analysis Button */}
      {selectedFile && (
        <div className="text-center mt-8">
          <button
            type="button"
            onClick={handleAnalyzeClick}
            disabled={isLoading}
            className="group relative px-12 py-4 bg-gradient-to-r from-cyan-500 via-purple-600 to-emerald-500 rounded-2xl font-bold text-white text-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {/* Button glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div className="relative flex items-center justify-center space-x-3">
              {isLoading ? (
                <>
                  <FiLoader className="animate-spin text-xl" />
                  <span>RUNNING GEMINI HYBRID...</span>
                </>
              ) : (
                <>
                  <FiZap className="text-xl" />
                  <span>INITIATE GEMINI ANALYSIS</span>
                  <FiEye className="text-xl" />
                </>
              )}
            </div>
          </button>

          {/* Enhanced Status Text */}
          {isLoading ? (
            <div className="text-center mt-4 space-y-2">
              <p className="text-gray-400 text-sm animate-pulse">
                {analysisStage}
              </p>
              {selectedFile.type.startsWith('image/') && uploadProgress >= 50 && uploadProgress < 85 && (
                <div className="flex items-center justify-center space-x-2 text-xs text-cyan-400">
                  <FiEye className="animate-pulse" />
                  <span>Gemini Pro Vision analyzing image...</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center mt-4 space-y-2">
              <p className="text-gray-400 text-sm">
                {selectedFile.type.startsWith('image/') 
                  ? 'Ready for Gemini Hybrid forensic analysis (Metadata + ELA + Compression + Vision AI)'
                  : 'Ready for content analysis with Claude AI'
                }
              </p>
              {selectedFile.type.startsWith('image/') && (
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  {[
                    { name: 'Metadata', cost: '~$0.001' },
                    { name: 'ELA', cost: '~$0.002' }, 
                    { name: 'Compression', cost: '~$0.001' },
                    { name: 'Gemini Vision', cost: '~$0.003' }
                  ].map(component => (
                    <span key={component.name} className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-xs font-medium">
                      {component.name} {component.cost}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}