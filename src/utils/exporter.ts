import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const documentExporter = {
  // 1. Export as Microsoft Word (.docx)
  async toDocx(title: string, textContent: string) {
    const lines = textContent.split('\n').filter(l => l.trim() !== '');
    const paragraphs = lines.map(line => {
      return new Paragraph({
        children: [new TextRun({ text: line, size: 24 })],
        spacing: { after: 120 }
      });
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: title,
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 240 }
          }),
          ...paragraphs
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${title || 'documento'}.docx`);
  },

  // 2. Export as PDF (Direct Vector/Canvas Rendering)
  async toPdf(title: string, containerElement: HTMLElement) {
    try {
      const canvas = await html2canvas(containerElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${title || 'documento'}.pdf`);
    } catch {
      window.print();
    }
  },

  // 3. Export as Rich Text Format (.rtf) - Compatible with WordPad, MS Word, LibreOffice
  toRtf(title: string, textContent: string) {
    const escaped = textContent.replace(/\\/g, '\\\\').replace(/\{/g, '\\{').replace(/\}/g, '\\}').replace(/\n/g, '\\par\n');
    const rtfContent = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Plus Jakarta Sans;}}
{\\colortbl ;\\red0\\green0\\blue0;\\red79\\green70\\blue229;}
\\viewkind4\\uc1\\pard\\cf2\\b\\fs36 ${title}\\cf1\\b0\\fs24\\par\\par
${escaped}
}`;
    const blob = new Blob([rtfContent], { type: 'application/rtf;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.rtf`);
  },

  // 4. Export as OpenDocument Text (.odt) container format
  toOdt(title: string, textContent: string) {
    const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">
  <office:body>
    <office:text>
      <text:h text:outline-level="1">${title}</text:h>
      ${textContent.split('\n').map(p => `<text:p>${p}</text:p>`).join('')}
    </office:text>
  </office:body>
</office:document-content>`;
    const blob = new Blob([content], { type: 'application/vnd.oasis.opendocument.text;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.odt`);
  },

  // 5. Export as HTML (.html)
  toHtml(title: string, htmlContent: string) {
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #1e293b; }
    h1, h2, h3 { color: #0f172a; }
    table { border-collapse: collapse; width: 100%; margin: 15px 0; }
    td, th { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    blockquote { border-left: 4px solid #6366f1; padding-left: 12px; color: #475569; font-style: italic; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.html`);
  },

  // 6. Export as Markdown (.md)
  toMarkdown(title: string, textContent: string) {
    const md = `# ${title}\n\n${textContent}`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.md`);
  },

  // 7. Export as Plain Text (.txt)
  toTxt(title: string, textContent: string) {
    const txt = `${title}\n${'='.repeat(title.length)}\n\n${textContent}`;
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.txt`);
  },

  // 8. Export as JSON (.json) for RiteIt Backup
  toJson(title: string, contentHtml: string) {
    const data = JSON.stringify({
      title,
      contentHtml,
      exportedAt: new Date().toISOString(),
      generator: 'RiteIt Docs'
    }, null, 2);
    const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
    saveAs(blob, `${title || 'documento'}.json`);
  }
};
