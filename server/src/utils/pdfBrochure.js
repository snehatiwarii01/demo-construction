/**
 * Generates a valid, standards-compliant multi-line PDF 1.4 corporate brochure
 * directly from live SiteSettings so downloads work cleanly with zero external PDF binaries.
 */
function escapePdfText(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars = 78) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines;
}

function generateCompanyBrochurePdf(settings, services = []) {
  const lines = [];
  lines.push({ text: settings.companyName || 'ApexBuild Infrastructure Pvt. Ltd.', size: 18, bold: true });
  lines.push({ text: settings.tagline || 'Building Tomorrow, Constructing Excellence Today.', size: 11, bold: false });
  lines.push({ text: 'CORPORATE CAPABILITY BROCHURE (EDITABLE SAMPLE PROFILE)', size: 9, bold: true });
  lines.push({ text: ' ', size: 8 });
  lines.push({ text: 'COMPANY OVERVIEW', size: 12, bold: true });
  wrapText(settings.aboutIntro || '').forEach((l) => lines.push({ text: l, size: 10 }));
  lines.push({ text: ' ', size: 6 });
  lines.push({ text: 'MISSION & VISION', size: 12, bold: true });
  wrapText(`Mission: ${settings.mission || ''}`).forEach((l) => lines.push({ text: l, size: 10 }));
  wrapText(`Vision: ${settings.vision || ''}`).forEach((l) => lines.push({ text: l, size: 10 }));
  lines.push({ text: ' ', size: 6 });
  lines.push({ text: 'CORE CONSTRUCTION SERVICES', size: 12, bold: true });
  services.slice(0, 6).forEach((s, idx) => {
    lines.push({ text: `${idx + 1}. ${s.title} - ${s.shortDescription}`, size: 9.5 });
  });
  lines.push({ text: ' ', size: 6 });
  lines.push({ text: 'KEY METRICS (SAMPLE DATA)', size: 12, bold: true });
  (settings.stats || []).forEach((st) => {
    lines.push({ text: `- ${st.value}${st.suffix || ''} ${st.label}`, size: 10 });
  });
  lines.push({ text: ' ', size: 6 });
  lines.push({ text: 'CONTACT DETAILS', size: 12, bold: true });
  lines.push({ text: `Address: ${settings.address || ''}`, size: 10 });
  lines.push({ text: `Phone: ${settings.phone || ''} | Email: ${settings.email || ''}`, size: 10 });

  let stream = 'BT\n';
  let y = 755;
  for (const item of lines) {
    if (y < 55) break;
    const font = item.bold ? '/F2' : '/F1';
    stream += `${font} ${item.size} Tf\n`;
    stream += `1 0 0 1 50 ${y} Tm\n`;
    stream += `(${escapePdfText(item.text)}) Tj\n`;
    y -= item.size + 6;
  }
  stream += 'ET\n';

  const objects = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n'
  );
  objects.push(`4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`);
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

module.exports = { generateCompanyBrochurePdf };
