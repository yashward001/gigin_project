import { NextResponse } from 'next/server';
import { extractMetadata } from '@/lib/pdf-processing';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import * as formidable from 'formidable';
import { mkdir } from 'fs/promises';

// Disable default body parser for this route
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper function to parse form data with formidable
const parseForm = async (req) => {
  return new Promise((resolve, reject) => {
    const form = formidable();
    
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
};

export async function POST(request) {
  try {
    // Create a temporary directory for file processing
    const tmpDir = join('/tmp', uuidv4());
    await mkdir(tmpDir, { recursive: true });
    
    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Only PDF files are supported' },
        { status: 400 }
      );
    }

    // Save the file temporarily
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = join(tmpDir, file.name);
    await writeFile(filePath, buffer);
    
    // Extract metadata
    const metadata = await extractMetadata(filePath);
    
    return NextResponse.json(metadata);
  } catch (error) {
    console.error('Error extracting metadata:', error);
    
    return NextResponse.json(
      { error: `Metadata extraction failed: ${error.message}` },
      { status: 500 }
    );
  }
}