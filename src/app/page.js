'use client';

import { useState } from 'react';
import FileUploader from '../components/FileUploader';
import ResultsDashboard from '../components/ResultsDashboard';

export default function HomePage() {
  const [results, setResults] = useState(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const handleAnalysisResult = (json, uploadedFile) => {
    console.log('Analysis result received:', json);
    if (json.error) {
      setError(json.error);
      return;
    }
    setResults(json);
    setFile(uploadedFile);
    setError('');
  };

  const handleReset = () => {
    setResults(null);
    setFile(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10">
        {!results && (
          <div className="flex flex-col items-center justify-center min-h-screen p-6">
            {/* Hero Section */}
            <div className="text-center mb-12 max-w-4xl">
              <h1 className="text-7xl md:text-8xl font-black bg-gradient-to-r from-white via-cyan-400 to-purple-400 bg-clip-text text-transparent mb-6 tracking-tight">
                NEURAL
                <br />
                FORENSICS
              </h1>
              <p className="text-2xl text-gray-300 mb-4 font-light">
                Advanced AI-Powered Document Authentication
              </p>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
                Deploy quantum-level analysis algorithms to detect document manipulation, 
                verify academic credentials, and ensure data integrity with neural precision.
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <div className="w-full max-w-4xl mb-8">
                <div className="bg-red-500/10 backdrop-blur-xl border border-red-500/30 rounded-2xl p-6 shadow-2xl shadow-red-500/10">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                    <h3 className="text-red-400 font-bold text-lg">SYSTEM ERROR</h3>
                  </div>
                  <p className="text-red-300 mt-2 font-mono text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* File Uploader */}
            <div className="w-full max-w-4xl">
              <FileUploader onAnalysisResult={handleAnalysisResult} />
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-6xl">
              <div className="bg-gray-900/60 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 hover:border-cyan-500/30 transition-all duration-300 group">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-xl">🧠</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2">Neural Analysis</h3>
                <p className="text-gray-400 text-sm">Advanced AI models analyze document structure and content patterns</p>
              </div>

              <div className="bg-gray-900/60 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 hover:border-purple-500/30 transition-all duration-300 group">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-xl">🔬</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2">Quantum Forensics</h3>
                <p className="text-gray-400 text-sm">Multi-dimensional tampering detection using ensemble algorithms</p>
              </div>

              <div className="bg-gray-900/60 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 hover:border-emerald-500/30 transition-all duration-300 group">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white text-xl">⚡</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2">Real-time Processing</h3>
                <p className="text-gray-400 text-sm">Instant analysis with sub-second response times</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Dashboard */}
        {results && (
          <ResultsDashboard
            results={results}
            file={file}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}