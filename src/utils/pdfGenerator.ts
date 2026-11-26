export interface StudyNotePdfOptions {
  title: string;
  subtitle: string;
  category: string;
  level: string;
  instructor?: string;
  content: string;
  codeExample?: {
    language: string;
    code: string;
  };
  practicePrompt?: string;
  fileName: string;
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '--')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u00D7/g, 'x')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function escapePdfString(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLines(rawText: string, maxChars: number): string[] {
  const clean = sanitizePdfText(rawText).replace(/\r\n/g, '\n');
  const out: string[] = [];

  for (const paragraph of clean.split('\n')) {
    const trimmed = paragraph.trimEnd();
    if (!trimmed) {
      out.push('');
      continue;
    }

    const leadingMatch = trimmed.match(/^(\s*)/);
    const indent = leadingMatch ? leadingMatch[1].slice(0, 8) : '';
    const words = trimmed.trim().split(/\s+/);
    let line = indent;

    for (const word of words) {
      if (line.length === indent.length) {
        if (word.length > maxChars) {
          out.push(word.slice(0, maxChars));
          line = indent + word.slice(maxChars);
        } else {
          line += word;
        }
      } else if (line.length + 1 + word.length <= maxChars) {
        line += ' ' + word;
      } else {
        out.push(line);
        line = indent + word;
      }
    }
    if (line.trim().length > 0) {
      out.push(line);
    }
  }

  return out;
}

interface PdfLine {
  text: string;
  font: 'F1' | 'F2';
  size: number;
  spaceAfter?: number;
}

export function createStudyNotePdfBlob(options: StudyNotePdfOptions): Blob {
  const structuredLines: PdfLine[] = [];

  structuredLines.push({
    text: 'ManaLearn  |  powered by MANATECH  |  Course Study Notes',
    font: 'F2',
    size: 10,
    spaceAfter: 6,
  });

  for (const tLine of wrapLines(options.title, 62)) {
    structuredLines.push({ text: tLine, font: 'F2', size: 16, spaceAfter: 4 });
  }

  const meta = `${options.category}  |  ${options.level.toUpperCase()}  |  ${options.subtitle}${
    options.instructor ? `  |  Instructor: ${options.instructor}` : ''
  }`;
  for (const mLine of wrapLines(meta, 86)) {
    structuredLines.push({ text: mLine, font: 'F1', size: 9.5, spaceAfter: 3 });
  }

  structuredLines.push({
    text: '------------------------------------------------------------------------------------',
    font: 'F1',
    size: 9.5,
    spaceAfter: 8,
  });

  for (const bodyLine of wrapLines(options.content, 86)) {
    if (!bodyLine) {
      structuredLines.push({ text: '', font: 'F1', size: 10, spaceAfter: 6 });
    } else {
      const isHeading =
        /^[A-Z0-9][A-Za-z0-9\s,&/-]{2,48}:$/.test(bodyLine.trim()) ||
        /^Module \d+/i.test(bodyLine.trim()) ||
        /^Key Takeaways/i.test(bodyLine.trim());
      structuredLines.push({
        text: bodyLine,
        font: isHeading ? 'F2' : 'F1',
        size: isHeading ? 11 : 10,
        spaceAfter: isHeading ? 5 : 4,
      });
    }
  }

  if (options.codeExample?.code) {
    structuredLines.push({ text: '', font: 'F1', size: 10, spaceAfter: 6 });
    structuredLines.push({
      text: `Worked Example (${options.codeExample.language.toUpperCase()}):`,
      font: 'F2',
      size: 11,
      spaceAfter: 5,
    });
    for (const cLine of wrapLines(options.codeExample.code, 82)) {
      structuredLines.push({ text: `  ${cLine}`, font: 'F1', size: 9.5, spaceAfter: 4 });
    }
  }

  if (options.practicePrompt) {
    structuredLines.push({ text: '', font: 'F1', size: 10, spaceAfter: 6 });
    structuredLines.push({
      text: 'Self-Check Practice Activity:',
      font: 'F2',
      size: 11,
      spaceAfter: 5,
    });
    for (const pLine of wrapLines(options.practicePrompt, 86)) {
      structuredLines.push({ text: pLine, font: 'F1', size: 10, spaceAfter: 4 });
    }
  }

  // Paginate lines across US Letter (612 x 792)
  const pages: PdfLine[][] = [];
  let currentPage: PdfLine[] = [];
  let yCursor = 742;
  const minY = 56;

  for (const item of structuredLines) {
    const step = item.size + (item.spaceAfter ?? 4);
    if (yCursor - step < minY && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      yCursor = 742;
    }
    currentPage.push(item);
    yCursor -= step;
  }
  if (currentPage.length > 0 || pages.length === 0) {
    pages.push(currentPage);
  }

  // Build PDF objects:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
  // 5.. : Page objects and Content streams
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjNums: number[] = [];
  const pageObjects: string[] = [];
  const totalPages = pages.length;

  pages.forEach((lines, idx) => {
    const pageNum = 5 + idx * 2;
    const contentNum = pageNum + 1;
    pageObjNums.push(pageNum);

    const streamOps: string[] = [];
    // Top blue accent bar
    streamOps.push('0.114 0.306 0.847 rg 50 762 512 3 re f');
    streamOps.push('0.06 0.09 0.16 rg');

    let y = 742;
    for (const line of lines) {
      if (line.text) {
        const escaped = escapePdfString(line.text);
        streamOps.push(`BT /${line.font} ${line.size} Tf 50 ${y.toFixed(1)} Td (${escaped}) Tj ET`);
      }
      y -= line.size + (line.spaceAfter ?? 4);
    }

    // Footer
    const footerText = escapePdfString(`ManaLearn (powered by MANATECH)  -  Learn. Practice. Create. Innovate.  |  Page ${idx + 1} of ${totalPages}`);
    streamOps.push('0.4 0.45 0.53 rg');
    streamOps.push(`BT /F1 8.5 Tf 50 32 Td (${footerText}) Tj ET`);

    const streamStr = streamOps.join('\n');
    const streamLen = new TextEncoder().encode(streamStr).length;

    pageObjects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
    pageObjects.push(
      `${contentNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`
    );
  });

  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`);
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
  objects.push(...pageObjects);

  const encoder = new TextEncoder();
  const chunks: string[] = ['%PDF-1.4\n'];
  const offsets: number[] = [0];
  let byteOffset = encoder.encode(chunks[0]).length;

  for (const obj of objects) {
    offsets.push(byteOffset);
    chunks.push(obj);
    byteOffset += encoder.encode(obj).length;
  }

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  chunks.push(xref, trailer);
  return new Blob(chunks, { type: 'application/pdf' });
}

export function downloadPdfStudyNote(options: StudyNotePdfOptions) {
  const safeName = options.fileName.toLowerCase().endsWith('.pdf')
    ? options.fileName
    : `${options.fileName.replace(/\.[^.]+$/, '')}.pdf`;
  const blob = createStudyNotePdfBlob({ ...options, fileName: safeName });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
