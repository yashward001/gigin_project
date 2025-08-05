'use client';

import { useState, useEffect } from 'react';
import {
  FiRefreshCw,
  FiAlertTriangle,
  FiCheckCircle,
  FiDownload,
  FiList,
  FiBarChart2,
  FiCode,
  FiShield,
  FiEye,
  FiCpu,
  FiDatabase,
  FiActivity,
  FiTarget,
  FiTrendingUp,
  FiClock,
  FiFile,
  FiZap,
  FiLayers,
  FiSearch,
  FiGrid,
  FiArrowRight
} from 'react-icons/fi';

export default function UltraModernDashboard({ results, file, onReset }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    setIsLoaded(true);
  }, []);
  
  if (!results) return null;

  const { ensemble_result, individual_results, analysis_details } = results;
  const fraudProb = Math.round(ensemble_result.final_fraud_probability * 100);
  const confidence = Math.round(ensemble_result.final_confidence * 100);
  const status = ensemble_result.status;
  const riskLevel = ensemble_result.risk_level;

  // Calculate metrics
  const totalModels = Object.keys(individual_results).length;
  const avgProcessingTime = Object.values(individual_results).reduce((acc, model) => acc + (model.processing_time || 0), 0) / totalModels;
  const suspiciousModels = Object.values(individual_results).filter(model => model.fraud_probability > 0.5).length;

  const tabs = [
    { id: 'overview', label: 'Neural Overview', icon: <FiGrid />, gradient: 'from-purple-500 to-pink-500' },
    { id: 'forensics', label: 'Quantum Analysis', icon: <FiSearch />, gradient: 'from-cyan-500 to-blue-500' },
    { id: 'models', label: 'AI Models', icon: <FiCpu />, gradient: 'from-green-500 to-teal-500' },
    { id: 'timeline', label: 'Process Flow', icon: <FiActivity />, gradient: 'from-orange-500 to-red-500' },
    { id: 'raw', label: 'Data Matrix', icon: <FiCode />, gradient: 'from-indigo-500 to-purple-500' }
  ];

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forensics_report_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'AUTHENTIC': 
        return { 
          color: 'text-emerald-400', 
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          glow: 'shadow-emerald-500/20',
          icon: <FiCheckCircle className="text-2xl" />
        };
      case 'SUSPICIOUS': 
        return { 
          color: 'text-amber-400', 
          bg: 'bg-amber-500/10 border-amber-500/30',
          glow: 'shadow-amber-500/20',
          icon: <FiAlertTriangle className="text-2xl" />
        };
      case 'LIKELY FRAUDULENT': 
        return { 
          color: 'text-red-400', 
          bg: 'bg-red-500/10 border-red-500/30',
          glow: 'shadow-red-500/20',
          icon: <FiAlertTriangle className="text-2xl" />
        };
      default: 
        return { 
          color: 'text-gray-400', 
          bg: 'bg-gray-500/10 border-gray-500/30',
          glow: 'shadow-gray-500/20',
          icon: <FiShield className="text-2xl" />
        };
    }
  };

  const getRiskConfig = (risk) => {
    switch (risk) {
      case 'LOW': return { color: 'text-emerald-400', bg: 'bg-emerald-500/20', pulse: 'animate-pulse' };
      case 'MEDIUM': return { color: 'text-amber-400', bg: 'bg-amber-500/20', pulse: 'animate-pulse' };
      case 'HIGH': return { color: 'text-red-400', bg: 'bg-red-500/20', pulse: 'animate-pulse' };
      default: return { color: 'text-gray-400', bg: 'bg-gray-500/20', pulse: '' };
    }
  };

  const statusConfig = getStatusConfig(status);
  const riskConfig = getRiskConfig(riskLevel);

  const NeuralGaugeChart = ({ value, title, color = 'cyan', size = 200 }) => {
    const radius = (size - 40) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (value / 100) * circumference;

    const colorMap = {
      'cyan': { main: '#06b6d4', glow: '#06b6d4' },
      'purple': { main: '#8b5cf6', glow: '#8b5cf6' },
      'emerald': { main: '#10b981', glow: '#10b981' },
      'red': { main: '#ef4444', glow: '#ef4444' },
      'auto': value <= 30 ? { main: '#10b981', glow: '#10b981' } : 
             value <= 70 ? { main: '#f59e0b', glow: '#f59e0b' } : 
             { main: '#ef4444', glow: '#ef4444' }
    };

    const colors = colorMap[color] || colorMap.cyan;

    return (
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="relative bg-gray-900/50 backdrop-blur-xl rounded-3xl p-8 border border-white/10">
          <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
              {/* Outer glow ring */}
              <div 
                className="absolute inset-2 rounded-full opacity-30 animate-pulse"
                style={{ 
                  background: `radial-gradient(circle, ${colors.glow}40 0%, transparent 70%)`,
                  filter: `drop-shadow(0 0 20px ${colors.glow}80)`
                }}
              ></div>
              
              {/* Main SVG */}
              <svg width={size} height={size} className="transform -rotate-90 relative z-10">
                {/* Background track */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                  fill="none"
                />
                {/* Progress circle */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={colors.main}
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-2000 ease-out"
                  style={{ 
                    filter: `drop-shadow(0 0 10px ${colors.glow})`,
                    opacity: isLoaded ? 1 : 0
                  }}
                />
                {/* Inner glow circle */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius - 6}
                  stroke={colors.main}
                  strokeWidth="2"
                  fill="none"
                  opacity="0.3"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-2000 ease-out"
                />
              </svg>
              
              {/* Center content */}
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <div className="text-5xl font-black bg-gradient-to-br from-white to-gray-300 bg-clip-text text-transparent">
                  {value}
                </div>
                <div className="text-sm text-gray-400 font-medium">/ 100</div>
                <div className="w-8 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mt-2"></div>
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mt-6 text-center bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              {title}
            </h3>
          </div>
        </div>
      </div>
    );
  };

  const MetricCard = ({ icon, title, value, subtitle, gradient, pulse = false }) => (
    <div className={`relative group ${pulse ? 'animate-pulse' : ''}`}>
      <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 rounded-2xl blur transition-opacity duration-300" 
           style={{ background: `linear-gradient(135deg, ${gradient})` }}></div>
      <div className="relative bg-gray-900/60 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 group-hover:scale-105">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
            <div className="text-white text-xl">{icon}</div>
          </div>
          <div className="w-12 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        </div>
        <div className="space-y-2">
          <h3 className="text-3xl font-black text-white">{value}</h3>
          <p className="text-gray-300 font-medium">{title}</p>
          {subtitle && <p className="text-xs text-gray-500 opacity-80">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  const ModelCard = ({ name, data, icon, gradient }) => {
    const fraudPct = Math.round((data.fraud_probability || 0) * 100);
    const confidencePct = Math.round((data.confidence || 0) * 100);
    
    return (
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-20 rounded-2xl blur transition-opacity duration-300" 
             style={{ background: `linear-gradient(135deg, ${gradient})` }}></div>
        <div className="relative bg-gray-900/60 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient}`}>
                {icon}
              </div>
              <h3 className="font-bold text-white">{name}</h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
              fraudPct < 30 ? 'bg-emerald-500/20 text-emerald-400' : 
              fraudPct < 70 ? 'bg-amber-500/20 text-amber-400' : 
              'bg-red-500/20 text-red-400'
            }`}>
              {fraudPct}% Risk
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Threat Level</span>
                <span className="font-bold text-white">{fraudPct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    fraudPct < 30 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 
                    fraudPct < 70 ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 
                    'bg-gradient-to-r from-red-500 to-red-400'
                  }`}
                  style={{ width: `${fraudPct}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Neural Confidence</span>
                <span className="font-bold text-white">{confidencePct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-1000"
                  style={{ width: `${confidencePct}%` }}
                ></div>
              </div>
            </div>
            
            <div className="flex justify-between text-sm pt-2 border-t border-gray-700">
              <span className="text-gray-400">Process Time</span>
              <span className="font-bold text-cyan-400">{(data.processing_time || 0).toFixed(1)}s</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-6">
        {/* Futuristic Header */}
        <div className="relative bg-gray-900/70 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 mb-8 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5"></div>
          <div className="relative flex justify-between items-center">
            <div>
              <h1 className="text-5xl font-black bg-gradient-to-r from-white via-cyan-400 to-purple-400 bg-clip-text text-transparent mb-3">
                NEURAL FORENSICS
              </h1>
              <p className="text-gray-400 text-lg">
                Document: <span className="font-bold text-cyan-400">{file?.name || 'Unknown'}</span>
                <span className="mx-3 text-gray-600">|</span>
                Quantum Analysis: <span className="font-bold text-purple-400">{new Date().toLocaleDateString()}</span>
              </p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={downloadJSON}
                className="group relative px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-white overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/25"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <FiDownload className="mr-2" />
                  EXPORT
                </div>
              </button>
              <button
                onClick={onReset}
                className="group relative px-6 py-3 bg-gray-700/50 backdrop-blur-xl rounded-xl font-bold text-gray-300 border border-gray-600 overflow-hidden transition-all duration-300 hover:scale-105 hover:border-white/30"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-gray-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <FiRefreshCw className="mr-2" />
                  RESET
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Quantum Status Banner */}
        <div className={`relative ${statusConfig.bg} backdrop-blur-2xl rounded-3xl p-8 mb-8 border ${statusConfig.glow} shadow-2xl`}>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className={`${statusConfig.color} p-4 rounded-2xl bg-white/10`}>
                {statusConfig.icon}
              </div>
              <div>
                <h2 className={`text-3xl font-black ${statusConfig.color} mb-2`}>
                  NEURAL STATUS: {status}
                </h2>
                <p className="text-gray-300 text-lg">
                  {status === 'AUTHENTIC' && 'Quantum analysis confirms document authenticity with high neural confidence'}
                  {status === 'SUSPICIOUS' && 'Neural networks detect potential manipulation signatures in document structure'}
                  {status === 'LIKELY FRAUDULENT' && 'Multiple AI models confirm high probability of document falsification'}
                </p>
              </div>
            </div>
            <div className={`px-6 py-3 rounded-2xl font-black text-lg ${riskConfig.bg} ${riskConfig.color} ${riskConfig.pulse}`}>
              {riskLevel} THREAT
            </div>
          </div>
        </div>

        {/* Neural Navigation */}
        <div className="bg-gray-900/70 backdrop-blur-2xl rounded-3xl border border-white/10 mb-8 overflow-hidden">
          <div className="flex">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex-1 px-6 py-6 font-bold transition-all duration-300 group ${
                  activeTab === tab.id
                    ? 'text-white'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${tab.gradient} opacity-0 transition-opacity duration-300 ${
                  activeTab === tab.id ? 'opacity-20' : 'group-hover:opacity-10'
                }`}></div>
                <div className="relative flex items-center justify-center space-x-2">
                  <span className="text-xl">{tab.icon}</span>
                  <span>{tab.label}</span>
                </div>
                {activeTab === tab.id && (
                  <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${tab.gradient}`}></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {/* Neural Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Quantum Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                  icon={<FiTarget />}
                  title="Threat Probability"
                  value={`${fraudProb}%`}
                  subtitle="Neural assessment"
                  gradient="from-red-500 to-pink-500"
                  pulse={fraudProb > 70}
                />
                <MetricCard
                  icon={<FiShield />}
                  title="AI Confidence"
                  value={`${confidence}%`}
                  subtitle="Analysis certainty"
                  gradient="from-cyan-500 to-blue-500"
                />
                <MetricCard
                  icon={<FiCpu />}
                  title="Neural Models"
                  value={totalModels}
                  subtitle="Active algorithms"
                  gradient="from-emerald-500 to-green-500"
                />
                <MetricCard
                  icon={<FiZap />}
                  title="Quantum Speed"
                  value={`${avgProcessingTime.toFixed(1)}s`}
                  subtitle="Average execution"
                  gradient="from-purple-500 to-indigo-500"
                />
              </div>

              {/* Neural Gauges */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <NeuralGaugeChart
                  value={fraudProb}
                  title="Threat Analysis"
                  color="auto"
                  size={220}
                />
                <NeuralGaugeChart
                  value={confidence}
                  title="Neural Confidence"
                  color="cyan"
                  size={220}
                />
                <NeuralGaugeChart
                  value={Math.round((1 - suspiciousModels / totalModels) * 100)}
                  title="AI Consensus"
                  color="emerald"
                  size={220}
                />
              </div>

              {/* Quantum Risk Matrix */}
              <div className="bg-gray-900/60 backdrop-blur-2xl rounded-3xl p-8 border border-white/10">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <FiGrid className="mr-3 text-cyan-400" />
                  Quantum Risk Matrix
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 rounded-2xl bg-red-500/10 border border-red-500/30">
                    <div className="text-4xl font-black text-red-400 mb-2">{suspiciousModels}</div>
                    <div className="text-red-300 font-bold">Threat Vectors</div>
                    <div className="text-xs text-red-500/70 mt-1">Active warnings</div>
                  </div>
                  <div className="text-center p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="text-4xl font-black text-emerald-400 mb-2">{totalModels - suspiciousModels}</div>
                    <div className="text-emerald-300 font-bold">Secure Models</div>
                    <div className="text-xs text-emerald-500/70 mt-1">Clean signatures</div>
                  </div>
                  <div className="text-center p-6 rounded-2xl bg-cyan-500/10 border border-cyan-500/30">
                    <div className="text-4xl font-black text-cyan-400 mb-2">{Math.round((confidence / 100) * totalModels)}</div>
                    <div className="text-cyan-300 font-bold">High Confidence</div>
                    <div className="text-xs text-cyan-500/70 mt-1">Neural certainty</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quantum Analysis */}
          {activeTab === 'forensics' && (
            <div className="space-y-8">
              <h3 className="text-3xl font-black text-white flex items-center mb-8">
                <FiSearch className="mr-4 text-cyan-400" />
                Quantum Forensic Analysis
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {Object.entries(individual_results).map(([name, data], index) => {
                  const modelIcons = {
                    'Enhanced ELA': <FiEye className="text-white" />,
                    'Copy-Move Detection': <FiLayers className="text-white" />,
                    'Compression Analysis': <FiDatabase className="text-white" />,
                    'Text Consistency': <FiFile className="text-white" />,
                    'Metadata Forensics': <FiCode className="text-white" />,
                    'Noise Analysis': <FiActivity className="text-white" />,
                    'Educational Content': <FiList className="text-white" />,
                    'GPA Verification': <FiTarget className="text-white" />,
                    'Content Analysis': <FiZap className="text-white" />
                  };

                  const gradients = [
                    'from-purple-500 to-pink-500',
                    'from-cyan-500 to-blue-500', 
                    'from-emerald-500 to-green-500',
                    'from-amber-500 to-orange-500',
                    'from-red-500 to-pink-500',
                    'from-indigo-500 to-purple-500',
                    'from-teal-500 to-cyan-500',
                    'from-green-500 to-emerald-500',
                    'from-blue-500 to-indigo-500'
                  ];
                  
                  return (
                    <ModelCard
                      key={name}
                      name={name}
                      data={data}
                      icon={modelIcons[name] || <FiCpu className="text-white" />}
                      gradient={gradients[index % gradients.length]}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Models */}
          {activeTab === 'models' && (
            <div className="space-y-6">
              <h3 className="text-3xl font-black text-white">Neural Network Results</h3>
              <div className="bg-gray-900/60 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-800/50">
                      <tr>
                        <th className="px-8 py-6 text-left font-bold text-gray-300 uppercase tracking-wider">Neural Model</th>
                        <th className="px-8 py-6 text-left font-bold text-gray-300 uppercase tracking-wider">Threat Level</th>
                        <th className="px-8 py-6 text-left font-bold text-gray-300 uppercase tracking-wider">Confidence</th>
                        <th className="px-8 py-6 text-left font-bold text-gray-300 uppercase tracking-wider">Execution</th>
                        <th className="px-8 py-6 text-left font-bold text-gray-300 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                      {Object.entries(individual_results).map(([name, data]) => {
                        const fraudPct = Math.round((data.fraud_probability || 0) * 100);
                        const confidencePct = Math.round((data.confidence || 0) * 100);
                        
                        return (
                          <tr key={name} className="hover:bg-gray-800/30 transition-colors duration-200">
                            <td className="px-8 py-6 font-bold text-white">{name}</td>
                            <td className="px-8 py-6">
                              <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                                fraudPct < 30 ? 'bg-emerald-500/20 text-emerald-400' : 
                                fraudPct < 70 ? 'bg-amber-500/20 text-amber-400' : 
                                'bg-red-500/20 text-red-400'
                              }`}>
                                {fraudPct}%
                              </span>
                            </td>
                            <td className="px-8 py-6 font-bold text-cyan-400">{confidencePct}%</td>
                            <td className="px-8 py-6 font-bold text-purple-400">{(data.processing_time || 0).toFixed(1)}s</td>
                            <td className="px-8 py-6">
                              {fraudPct < 30 ? (
                                <FiCheckCircle className="text-emerald-400 text-xl" />
                              ) : fraudPct < 70 ? (
                                <FiAlertTriangle className="text-amber-400 text-xl" />
                              ) : (
                                <FiAlertTriangle className="text-red-400 text-xl" />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Process Flow */}
          {activeTab === 'timeline' && (
            <div className="space-y-8">
              <h3 className="text-3xl font-black text-white flex items-center">
                <FiActivity className="mr-4 text-orange-400" />
                Neural Process Flow
              </h3>
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 via-purple-500 to-pink-500 rounded-full"></div>
                {Object.entries(individual_results).map(([name, data], index) => (
                  <div key={name} className="relative flex items-center mb-8 group">
                    <div className="absolute left-6 w-5 h-5 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full border-4 border-gray-900 z-10 group-hover:scale-125 transition-transform duration-300"></div>
                    <div className="ml-20 bg-gray-900/60 backdrop-blur-2xl p-6 rounded-2xl border border-white/10 flex-1 group-hover:border-cyan-500/30 transition-all duration-300">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-bold text-white text-lg">{name}</h4>
                        <div className="flex items-center space-x-4">
                          <span className="text-cyan-400 font-bold">{(data.processing_time || 0).toFixed(1)}s</span>
                          <FiArrowRight className="text-gray-500" />
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-gray-400">
                          Threat: <span className="font-bold text-red-400">{Math.round((data.fraud_probability || 0) * 100)}%</span>
                          <span className="mx-3 text-gray-600">|</span>
                          Confidence: <span className="font-bold text-cyan-400">{Math.round((data.confidence || 0) * 100)}%</span>
                        </p>
                        <div className={`w-3 h-3 rounded-full ${
                          data.fraud_probability > 0.5 ? 'bg-red-400' : 'bg-emerald-400'
                        } animate-pulse`}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Matrix */}
          {activeTab === 'raw' && (
            <div className="space-y-6">
              <h3 className="text-3xl font-black text-white flex items-center">
                <FiCode className="mr-4 text-indigo-400" />
                Neural Data Matrix
              </h3>
              <div className="bg-gray-900/80 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 p-4 border-b border-white/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                      <div className="w-3 h-3 bg-amber-400 rounded-full animate-pulse delay-150"></div>
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse delay-300"></div>
                      <span className="text-gray-300 font-mono text-sm ml-4">NEURAL_FORENSICS_V2.1</span>
                    </div>
                    <div className="text-xs text-gray-500 font-mono">
                      {Object.keys(results).length} data nodes | {JSON.stringify(results).length} bytes
                    </div>
                  </div>
                </div>
                <div className="p-6 max-h-96 overflow-auto">
                  <pre className="text-emerald-400 font-mono text-sm leading-relaxed">
                    <code>
                      {JSON.stringify(results, null, 2)
                        .split('\n')
                        .map((line, i) => (
                          <div key={i} className="hover:bg-emerald-500/10 px-2 py-0.5 rounded transition-colors duration-200">
                            <span className="text-gray-600 select-none mr-4 inline-block w-8 text-right">
                              {String(i + 1).padStart(3, '0')}
                            </span>
                            {line}
                          </div>
                        ))}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}