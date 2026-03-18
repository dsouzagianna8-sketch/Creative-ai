// File Parser — Extract text content from uploaded files (PDF, DOCX, TXT, etc.)

export async function parseFile(file) {
  const extension = file.name.split('.').pop().toLowerCase();

  switch (extension) {
    case 'txt':
    case 'md':
    case 'csv':
    case 'text':
      return parseTxt(file);
    case 'pdf':
      return parsePdf(file);
    case 'docx':
      return parseDocx(file);
    default:
      // Attempt to read as text for unknown types
      try {
        return await parseTxt(file);
      } catch {
        throw new Error(`Unsupported file type: .${extension}. Supported formats: PDF, DOCX, TXT, MD, CSV`);
      }
  }
}

function parseTxt(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (!text || !text.trim()) {
        reject(new Error('File appears to be empty'));
        return;
      }
      resolve(text);
    };
    reader.onerror = () => reject(new Error('Failed to read text file'));
    reader.readAsText(file);
  });
}

async function parsePdf(file) {
  try {
    const pdfjsLib = await import('pdfjs-dist');

    // Use CDN worker for reliability
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const textParts = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map(item => item.str).join(' ');
      if (pageText.trim()) {
        textParts.push(pageText.trim());
      }
    }

    const result = textParts.join('\n\n');
    if (!result.trim()) throw new Error('No text content found in PDF. The PDF might contain only images.');
    return result;
  } catch (err) {
    if (err.message.includes('No text content')) throw err;
    throw new Error('Failed to parse PDF. Make sure pdfjs-dist is installed (run: npm install pdfjs-dist)');
  }
}

async function parseDocx(file) {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    if (!result.value.trim()) throw new Error('No text content found in DOCX file');
    return result.value;
  } catch (err) {
    if (err.message.includes('No text content')) throw err;
    throw new Error('Failed to parse DOCX. Make sure mammoth is installed (run: npm install mammoth)');
  }
}

// Supported file extensions for the accept attribute
export const SUPPORTED_EXTENSIONS = '.txt,.md,.csv,.pdf,.docx';
