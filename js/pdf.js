// Lightweight, zero-dependency PDF 1.4 generator for institutional disclosure summaries

function toPdfAscii(text) {
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfText(text) {
  return toPdfAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars = 78) {
  const words = toPdfAscii(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildInstitutionalPdfBytes(doc) {
  const ops = [];
  let y = 748;

  const drawText = (font, size, x, yPos, text) => {
    ops.push(`BT /${font} ${size} Tf ${x} ${yPos} Td (${escapePdfText(text)}) Tj ET`);
  };

  drawText('F2', 16, 54, y, 'ETHIO MICROCREDIT PROVIDERS S.C');
  y -= 20;
  drawText('F1', 11, 54, y, 'Official Public Governance & Regulatory Disclosure Summary');
  y -= 14;
  ops.push(`0.85 w 54 ${y} m 558 ${y} l S`);
  y -= 28;

  const metaRows = [
    ['Document Title', doc.titleEn],
    ['Category', doc.categoryNameEn || doc.category],
    ['Publication Date', doc.date],
    ['Issuing / Audit Body', doc.auditor],
    ['Document Reference', `NBE-EMC-${String(doc.id || 'DOC').toUpperCase()}`],
    ['Declared Pages / Size', `${doc.pages || '-'} pages (${doc.size || '-'})`],
  ];

  for (const [label, value] of metaRows) {
    const wrapped = wrapText(`${label}: ${value}`, 78);
    for (let i = 0; i < wrapped.length; i++) {
      drawText(i === 0 ? 'F2' : 'F1', 10.5, 54, y, wrapped[i]);
      y -= 16;
    }
  }

  y -= 12;
  drawText('F2', 12, 54, y, 'Executive Summary');
  y -= 18;

  for (const line of wrapText(doc.descriptionEn, 80)) {
    if (y < 90) break;
    drawText('F1', 10.5, 54, y, line);
    y -= 15;
  }

  y -= 18;
  ops.push(`0.5 w 54 ${y} m 558 ${y} l S`);
  y -= 18;
  drawText(
    'F1',
    9,
    54,
    y,
    'Headquarters: Refenti Building 2nd Floor, Bole Bulbula, Addis Ababa, Ethiopia'
  );
  y -= 13;
  drawText(
    'F1',
    9,
    54,
    y,
    'Licensed and Supervised by the National Bank of Ethiopia (Proclamation No. 626/2009).'
  );

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamByteLength = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(pdf);
}

export function buildInstitutionalPdfBlob(doc) {
  return new Blob([buildInstitutionalPdfBytes(doc)], { type: 'application/pdf' });
}
