'use client';

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

// Set up the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

export default function PDFViewer({ file }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfData, setPdfData] = useState(null);

  useEffect(() => {
    if (file) {
      // Convert the file to an ArrayBuffer
      const reader = new FileReader();
      reader.onload = (e) => {
        setPdfData(e.target.result);
      };
      reader.readAsArrayBuffer(file);
    }
  }, [file]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  const changePage = (offset) => {
    setPageNumber(prevPageNumber => Math.max(1, Math.min(numPages, prevPageNumber + offset)));
  };

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  if (!file) {
    return (
      <div className="border border-gray-300 rounded-md p-10 text-center">
        <p className="text-gray-500">No PDF file selected</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="border border-gray-300 rounded-md overflow-hidden bg-gray-100 flex justify-center">
        <Document
          file={pdfData}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="p-10 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Loading PDF...</p>
            </div>
          }
          error={
            <div className="p-10 text-center text-red-500">
              <p>Failed to load PDF. The file may be corrupted or unsupported.</p>
            </div>
          }
        >
          <Page 
            pageNumber={pageNumber} 
            renderTextLayer={false}
            renderAnnotationLayer={false}
            scale={1.0}
            loading={
              <div className="animate-pulse p-10 text-center">
                <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto"></div>
              </div>
            }
          />
        </Document>
      </div>
      
      {numPages && (
        <div className="flex items-center justify-between mt-3">
          <button
            onClick={previousPage}
            disabled={pageNumber <= 1}
            className={`p-2 rounded-md ${
              pageNumber <= 1 
                ? 'text-gray-400 cursor-not-allowed' 
                : 'text-blue-600 hover:bg-blue-50'
            }`}
          >
            <FiChevronLeft />
          </button>
          
          <p className="text-sm text-gray-700">
            Page {pageNumber} of {numPages}
          </p>
          
          <button
            onClick={nextPage}
            disabled={pageNumber >= numPages}
            className={`p-2 rounded-md ${
              pageNumber >= numPages 
                ? 'text-gray-400 cursor-not-allowed' 
                : 'text-blue-600 hover:bg-blue-50'
            }`}
          >
            <FiChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}