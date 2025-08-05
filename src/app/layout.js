import './globals.css';
import { Inter } from 'next/font/google';
import CyberpunkNavigation from '../components/Navigation';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Neural Forensics | Quantum Document Verification',
  description: 'Advanced AI-powered document authentication and forensic analysis system using neural networks and quantum algorithms',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-900 min-h-screen`}>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          <CyberpunkNavigation />
          <main className="relative">
            {children}
          </main>
          
          {/* Quantum Footer */}
          <footer className="relative bg-gray-900/80 backdrop-blur-2xl border-t border-white/10 py-8 mt-16">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5"></div>
            <div className="relative container mx-auto px-4 text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-150"></div>
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse delay-300"></div>
              </div>
              
              <p className="text-gray-400 text-sm">
                © {new Date().getFullYear()} Neural Forensics System | 
                <span className="text-cyan-400 font-medium"> Quantum-Powered</span> by 
                <span className="text-purple-400 font-medium"> Next.js</span> & 
                <span className="text-pink-400 font-medium"> Claude AI</span>
              </p>
              
              <div className="flex items-center justify-center space-x-4 mt-4 text-xs text-gray-500">
                <span>Neural Engine: v2.1.0</span>
                <span>•</span>
                <span>Quantum Core: Active</span>
                <span>•</span>
                <span>AI Models: 9 Online</span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}