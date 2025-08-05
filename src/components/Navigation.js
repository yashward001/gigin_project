'use client';

import Link from 'next/link';
import { useState } from 'react';
import { FiMenu, FiX, FiHome, FiInfo, FiZap, FiShield } from 'react-icons/fi';

export default function CyberpunkNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="relative bg-gray-900/80 backdrop-blur-2xl border-b border-white/10 shadow-2xl">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5"></div>
      
      <div className="relative container mx-auto px-4">
        <div className="flex justify-between h-20">
          {/* Logo Section */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center group">
              <div className="relative">
                {/* Logo glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                
                <div className="relative bg-gradient-to-r from-cyan-500 to-purple-500 p-3 rounded-xl">
                  <FiShield className="text-white text-2xl" />
                </div>
              </div>
              
              <div className="ml-4">
                <div className="text-2xl font-black bg-gradient-to-r from-white via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  NEURAL FORENSICS
                </div>
                <div className="text-xs text-gray-400 font-medium tracking-wider">
                  QUANTUM VERIFICATION SYSTEM
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className="group flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 hover:bg-white/5"
            >
              <FiHome className="text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300" />
              <span className="text-gray-300 group-hover:text-white font-medium">Neural Hub</span>
            </Link>
            
            <Link 
              href="/about" 
              className="group flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 hover:bg-white/5"
            >
              <FiInfo className="text-purple-400 group-hover:text-purple-300 transition-colors duration-300" />
              <span className="text-gray-300 group-hover:text-white font-medium">System Info</span>
            </Link>

            {/* Quantum Status Indicator */}
            <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-emerald-400 text-sm font-bold">QUANTUM ONLINE</span>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative p-3 rounded-xl bg-gray-800/50 backdrop-blur-xl border border-gray-700 hover:border-cyan-500/50 transition-all duration-300"
              aria-expanded="false"
            >
              <span className="sr-only">Open neural menu</span>
              {isMenuOpen ? (
                <FiX className="block h-6 w-6 text-white" />
              ) : (
                <FiMenu className="block h-6 w-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="relative bg-gray-900/95 backdrop-blur-2xl border-t border-white/10">
            <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-cyan-500/5"></div>
            
            <div className="relative px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link 
                href="/"
                className="group flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiHome className="text-cyan-400" />
                <span className="font-medium">Neural Hub</span>
              </Link>
              
              <Link 
                href="/about"
                className="group flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiInfo className="text-purple-400" />
                <span className="font-medium">System Info</span>
              </Link>

              {/* Mobile Status */}
              <div className="flex items-center justify-center space-x-2 px-4 py-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 mx-4 mt-4">
                <FiZap className="text-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-sm font-bold">QUANTUM SYSTEMS ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}