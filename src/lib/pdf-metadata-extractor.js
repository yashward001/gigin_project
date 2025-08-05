/**
 * Enhanced PDF Metadata Extractor
 * 
 * Extracts detailed metadata from PDF files including XMP metadata
 */

import * as pdfjs from 'pdfjs-dist';
import { v4 as uuidv4 } from 'uuid';

// Initialize PDF.js worker properly for browser environment
if (typeof window !== 'undefined') {
  // Use a CDN-hosted worker file to avoid import issues
  pdfjs.GlobalWorkerOptions.workerSrc = 
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
}

/**
 * Extract enhanced metadata from a PDF file
 * @param {File} file - The PDF file to analyze
 * @returns {Promise<Object>} Object containing detailed metadata information
 */
export async function extractEnhancedMetadata(file) {
  try {
    console.log("Starting enhanced metadata extraction...");
    
    // Basic file metadata
    const metadata = {
      filename: file.name,
      filesize: file.size,
      filetype: file.type,
      last_modified: new Date(file.lastModified).toISOString(),
      analysis_id: uuidv4(),
      analysis_timestamp: new Date().toISOString()
    };
    
    // Calculate days since last modification
    const currentTime = new Date().getTime();
    const fileModTime = file.lastModified;
    const timeDifference = currentTime - fileModTime;
    metadata.days_since_modification = Math.round(timeDifference / (1000 * 60 * 60 * 24) * 100) / 100;
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      
      try {
        // Extract standard PDF metadata
        const pdfInfo = await pdf.getMetadata();
        
        if (pdfInfo && pdfInfo.info) {
          metadata.pdf_info = {};
          
          // Copy all metadata fields
          for (const [key, value] of Object.entries(pdfInfo.info)) {
            metadata.pdf_info[key] = value ? value.toString() : null;
          }
          
          // Format dates more cleanly if they exist
          if (metadata.pdf_info.CreationDate) {
            metadata.pdf_info.CreationDateFormatted = formatPDFDate(metadata.pdf_info.CreationDate);
          }
          
          if (metadata.pdf_info.ModDate) {
            metadata.pdf_info.ModDateFormatted = formatPDFDate(metadata.pdf_info.ModDate);
          }
        }
        
        // Extract XMP metadata if available
        if (pdfInfo && pdfInfo.metadata) {
          try {
            metadata.xmp_metadata = {};
            
            // Get raw XMP metadata
            const xmpString = pdfInfo.metadata.toString();
            metadata.xmp_raw = xmpString;
            
            // Parse key XMP metadata fields
            const xmpMetadata = parseXMPMetadata(xmpString);
            metadata.xmp_metadata = xmpMetadata;
          } catch (xmpError) {
            console.warn("Error parsing XMP metadata:", xmpError);
          }
        }
        
        // Get document info
        metadata.num_pages = pdf.numPages;
        
        // Get PDF permissions and encryption info
        try {
          metadata.pdf_permissions = {
            encrypted: !!(pdf.encrypted),
            contains_acroform: false,
            contains_signatures: false
          };
        } catch (permissionsError) {
          console.warn("Error getting PDF permissions:", permissionsError);
        }
        
        // Check for layers (OCG - Optional Content Groups)
        try {
          const layerData = await checkForPDFLayers(pdf);
          metadata.pdf_layers = layerData;
        } catch (layerError) {
          console.warn("Error checking for PDF layers:", layerError);
        }
        
        // Get fonts and images info (first page only for performance)
        try {
          const resourceInfo = await getPageResources(pdf, 1);
          metadata.document_resources = resourceInfo;
        } catch (resourceError) {
          console.warn("Error getting document resources:", resourceError);
        }
        
        // Check for digital signatures
        try {
          const signatureInfo = await checkForDigitalSignatures(pdf);
          metadata.digital_signatures = signatureInfo;
        } catch (signatureError) {
          console.warn("Error checking for digital signatures:", signatureError);
        }
        
        console.log("Enhanced PDF metadata extracted successfully");
      } catch (metadataError) {
        console.warn("Error extracting PDF metadata:", metadataError);
      }
    } catch (pdfError) {
      console.warn("Error loading PDF for metadata:", pdfError);
    }
    
    console.log("Enhanced metadata extraction complete");
    return metadata;
  } catch (error) {
    console.error('Error extracting enhanced metadata:', error);
    return {
      error: error.message,
      analysis_id: uuidv4(),
      analysis_timestamp: new Date().toISOString()
    };
  }
}

/**
 * Format PDF date string to readable format
 * @param {string} pdfDate - PDF date string (format: D:YYYYMMDDHHmmSSOHH'mm')
 * @returns {string} Formatted date string
 */
function formatPDFDate(pdfDate) {
  if (!pdfDate) return null;
  
  // Handle PDF date format: D:YYYYMMDDHHmmSSOHH'mm'
  if (pdfDate.startsWith('D:')) {
    try {
      const year = pdfDate.substring(2, 6);
      const month = pdfDate.substring(6, 8);
      const day = pdfDate.substring(8, 10);
      const hour = pdfDate.substring(10, 12);
      const minute = pdfDate.substring(12, 14);
      const second = pdfDate.substring(14, 16);
      
      // Format: YYYY-MM-DD HH:MM:SS
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    } catch (e) {
      return pdfDate;
    }
  }
  
  return pdfDate;
}

/**
 * Parse XMP metadata from PDF
 * @param {string} xmpString - Raw XMP metadata string
 * @returns {Object} Parsed XMP metadata
 */
function parseXMPMetadata(xmpString) {
  const metadata = {};
  
  // Common XMP prefixes and their corresponding namespaces
  const xmpPrefixes = {
    'xmp:': 'http://ns.adobe.com/xap/1.0/',
    'pdf:': 'http://ns.adobe.com/pdf/1.3/',
    'dc:': 'http://purl.org/dc/elements/1.1/',
    'xmpMM:': 'http://ns.adobe.com/xap/1.0/mm/',
    'pdfaid:': 'http://www.aiim.org/pdfa/ns/id/',
    'pdfx:': 'http://ns.adobe.com/pdfx/1.3/',
    'photoshop:': 'http://ns.adobe.com/photoshop/1.0/',
    'xmpRights:': 'http://ns.adobe.com/xap/1.0/rights/',
    'tiff:': 'http://ns.adobe.com/tiff/1.0/'
  };
  
  // Extract key XMP properties of interest
  try {
    // Creation date
    const createDateMatch = xmpString.match(/<xmp:CreateDate>(.*?)<\/xmp:CreateDate>/);
    if (createDateMatch) {
      metadata.CreateDate = createDateMatch[1];
    }
    
    // Modification date
    const modifyDateMatch = xmpString.match(/<xmp:ModifyDate>(.*?)<\/xmp:ModifyDate>/);
    if (modifyDateMatch) {
      metadata.ModifyDate = modifyDateMatch[1];
    }
    
    // Creator tool
    const creatorToolMatch = xmpString.match(/<xmp:CreatorTool>(.*?)<\/xmp:CreatorTool>/);
    if (creatorToolMatch) {
      metadata.CreatorTool = creatorToolMatch[1];
    }
    
    // Document ID
    const documentIDMatch = xmpString.match(/<xmpMM:DocumentID>(.*?)<\/xmpMM:DocumentID>/);
    if (documentIDMatch) {
      metadata.DocumentID = documentIDMatch[1];
    }
    
    // Original document ID
    const originalDocIDMatch = xmpString.match(/<xmpMM:OriginalDocumentID>(.*?)<\/xmpMM:OriginalDocumentID>/);
    if (originalDocIDMatch) {
      metadata.OriginalDocumentID = originalDocIDMatch[1];
    }
    
    // PDF/A conformance
    const pdfaMatch = xmpString.match(/<pdfaid:conformance>(.*?)<\/pdfaid:conformance>/);
    if (pdfaMatch) {
      metadata.PDFAConformance = pdfaMatch[1];
    }
    
    // Check for Photoshop edits
    const photoshopMatch = xmpString.match(/<photoshop:History>(.*?)<\/photoshop:History>/s);
    if (photoshopMatch) {
      metadata.HasPhotoshopEdits = true;
      // Detect if the history contains transcript-specific editing terms
      const suspiciousTerms = ['clone', 'heal', 'erase', 'content-aware', 'text replace'];
      
      metadata.SuspiciousEdits = suspiciousTerms.some(term => 
        photoshopMatch[1].toLowerCase().includes(term)
      );
    }
    
    // DC Metadata (title, description, author)
    const dcTitleMatch = xmpString.match(/<dc:title>.*?<rdf:li>(.*?)<\/rdf:li>.*?<\/dc:title>/s);
    if (dcTitleMatch) {
      metadata.Title = dcTitleMatch[1];
    }
    
    const dcDescriptionMatch = xmpString.match(/<dc:description>.*?<rdf:li>(.*?)<\/rdf:li>.*?<\/dc:description>/s);
    if (dcDescriptionMatch) {
      metadata.Description = dcDescriptionMatch[1];
    }
    
    const dcCreatorMatch = xmpString.match(/<dc:creator>.*?<rdf:li>(.*?)<\/rdf:li>.*?<\/dc:creator>/s);
    if (dcCreatorMatch) {
      metadata.Author = dcCreatorMatch[1];
    }
    
    // History and edit count
    const editCountMatch = xmpString.match(/<xmpMM:History>.*?<rdf:Seq>(.*?)<\/rdf:Seq>.*?<\/xmpMM:History>/s);
    if (editCountMatch) {
      const editActions = editCountMatch[1].match(/<rdf:li/g);
      metadata.EditCount = editActions ? editActions.length : 0;
    }
    
  } catch (error) {
    console.warn("Error parsing specific XMP metadata:", error);
  }
  
  return metadata;
}

/**
 * Check if PDF contains layers (Optional Content Groups)
 * @param {Object} pdf - The PDF document object
 * @returns {Promise<Object>} Layer information
 */
async function checkForPDFLayers(pdf) {
  const layerData = {
    hasLayers: false,
    layerCount: 0,
    layerNames: []
  };
  
  try {
    // Check for Optional Content Properties
    const ocProps = await pdf._transport.getOptionalContentConfig();
    
    if (ocProps && ocProps.getOrder) {
      const layers = ocProps.getOrder();
      
      if (layers && layers.length > 0) {
        layerData.hasLayers = true;
        layerData.layerCount = layers.length;
        
        // Get layer names if possible
        try {
          layerData.layerNames = layers.map(layer => {
            return typeof layer === 'object' ? (layer.name || 'unnamed layer') : 'unnamed layer';
          });
        } catch (layerNameError) {
          console.warn("Error getting layer names:", layerNameError);
        }
      }
    }
  } catch (error) {
    console.warn("Error checking for layers:", error);
  }
  
  return layerData;
}

/**
 * Get resources (fonts, images) used in a PDF page
 * @param {Object} pdf - The PDF document object
 * @param {number} pageNum - Page number to analyze
 * @returns {Promise<Object>} Resource information
 */
async function getPageResources(pdf, pageNum) {
  const resourceInfo = {
    fonts: [],
    images: {
      count: 0,
      types: []
    }
  };
  
  try {
    const page = await pdf.getPage(pageNum);
    const resources = await page.getOperatorList();
    
    // Analyze font resources
    if (page._textContent) {
      const textContent = await page.getTextContent();
      
      if (textContent.items && textContent.styles) {
        resourceInfo.fonts = Object.values(textContent.styles).map(style => ({
          fontName: style.fontFamily,
          fontSize: style.fontSize
        }));
      }
    }
    
    // Check for images by looking for specific operators
    const imgOperators = ['JPEG', 'JPX', 'DCT', 'JBIG', 'JPX', 'FLATE', 'LZW', 'Image'];
    
    for (const op of resources.fnArray) {
      if (imgOperators.includes(op)) {
        resourceInfo.images.count++;
        
        // Try to get image type if possible
        if (!resourceInfo.images.types.includes(op)) {
          resourceInfo.images.types.push(op);
        }
      }
    }
  } catch (error) {
    console.warn("Error getting page resources:", error);
  }
  
  return resourceInfo;
}

/**
 * Check if PDF contains digital signatures
 * @param {Object} pdf - The PDF document object
 * @returns {Promise<Object>} Signature information
 */
async function checkForDigitalSignatures(pdf) {
  const signatureInfo = {
    hasSigs: false,
    sigCount: 0,
    sigFields: []
  };
  
  try {
    // Check if the PDF has AcroForm
    if (pdf._transport.docInfo && pdf._transport.docInfo.acroForm) {
      const acroForm = pdf._transport.docInfo.acroForm;
      
      // Look for signature dictionaries
      if (acroForm && acroForm.Fields) {
        const fields = acroForm.Fields;
        
        for (const field of fields) {
          if (field.FT === 'Sig') {
            signatureInfo.hasSigs = true;
            signatureInfo.sigCount++;
            
            if (field.T) {
              signatureInfo.sigFields.push(field.T);
            }
          }
        }
      }
    }
  } catch (error) {
    console.warn("Error checking for digital signatures:", error);
  }
  
  return signatureInfo;
}

export default extractEnhancedMetadata;