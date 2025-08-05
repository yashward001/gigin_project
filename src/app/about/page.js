export default function AboutPage() {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="main-header mb-8">About Transcript Verification System</h1>
        
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8">
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Our Mission</h2>
            <p className="text-gray-700 mb-4">
              The Transcript Verification System (TVS) is designed to help educational institutions, 
              employers, and verification agencies detect potential tampering or falsification in academic transcripts.
              Our goal is to provide an accessible, efficient, and reliable tool for verifying the authenticity of
              academic credentials.
            </p>
          </section>
          
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">How It Works</h2>
            <div className="space-y-4">
              <div className="flex">
                <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center text-blue-700 font-bold mr-4 flex-shrink-0">1</div>
                <div>
                  <h3 className="font-medium text-lg">Upload</h3>
                  <p className="text-gray-600">Upload a PDF transcript for analysis.</p>
                </div>
              </div>
              
              <div className="flex">
                <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center text-blue-700 font-bold mr-4 flex-shrink-0">2</div>
                <div>
                  <h3 className="font-medium text-lg">Text Extraction</h3>
                  <p className="text-gray-600">The system uses Optical Character Recognition (OCR) to extract text from the document.</p>
                </div>
              </div>
              
              <div className="flex">
                <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center text-blue-700 font-bold mr-4 flex-shrink-0">3</div>
                <div>
                  <h3 className="font-medium text-lg">Metadata Analysis</h3>
                  <p className="text-gray-600">PDF metadata is analyzed for signs of tampering or manipulation.</p>
                </div>
              </div>
              
              <div className="flex">
                <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center text-blue-700 font-bold mr-4 flex-shrink-0">4</div>
                <div>
                  <h3 className="font-medium text-lg">AI-Powered Verification</h3>
                  <p className="text-gray-600">Advanced AI models analyze the content and structure for authenticity.</p>
                </div>
              </div>
              
              <div className="flex">
                <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center text-blue-700 font-bold mr-4 flex-shrink-0">5</div>
                <div>
                  <h3 className="font-medium text-lg">Comprehensive Results</h3>
                  <p className="text-gray-600">Receive a detailed verification report with authenticity metrics.</p>
                </div>
              </div>
            </div>
          </section>
          
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Technology Stack</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-4 rounded-md">
                <h3 className="font-medium text-lg mb-2">Frontend</h3>
                <ul className="list-disc list-inside text-gray-600">
                  <li>Next.js 14</li>
                  <li>React</li>
                  <li>Tailwind CSS</li>
                  <li>Chart.js</li>
                </ul>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-md">
                <h3 className="font-medium text-lg mb-2">PDF Processing</h3>
                <ul className="list-disc list-inside text-gray-600">
                  <li>PDF.js</li>
                  <li>Tesseract.js (OCR)</li>
                  <li>React-PDF</li>
                </ul>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-md">
                <h3 className="font-medium text-lg mb-2">AI & Analysis</h3>
                <ul className="list-disc list-inside text-gray-600">
                  <li>Claude by Anthropic</li>
                  <li>Custom verification algorithms</li>
                  <li>Pattern recognition</li>
                </ul>
              </div>
            </div>
          </section>
          
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Limitations</h2>
            <p className="text-gray-700 mb-4">
              While the Transcript Verification System employs advanced technology to detect tampering, 
              it has certain limitations:
            </p>
            <ul className="list-disc list-inside text-gray-600 mb-4 space-y-2">
              <li>The system cannot detect extremely sophisticated forgeries that perfectly mimic legitimate transcripts.</li>
              <li>OCR accuracy depends on document quality and may not perfectly extract text from low-quality scans.</li>
              <li>The system should be used as a tool to assist human verification, not as the sole determiner of document authenticity.</li>
              <li>Verification results should be confirmed through official channels when used for critical decisions.</li>
            </ul>
          </section>
          
          <section>
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Privacy & Security</h2>
            <p className="text-gray-700">
              We take data privacy and security seriously. Documents uploaded to our system are processed 
              securely and are not stored long-term. All analysis is performed on your local machine or through 
              secure API calls. We do not share or sell any data processed through our system.
            </p>
          </section>
        </div>
      </div>
    );
  }