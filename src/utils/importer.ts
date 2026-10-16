import mammoth from 'mammoth';
import JSZip from 'jszip';

export interface ImportedDocument {
  title: string;
  content: string; // HTML format for TipTap
  format: 'docx' | 'html' | 'txt' | 'md' | 'json';
  unlocked?: boolean;
}

export class DocumentImporter {
  /**
   * Abre y procesa un archivo del usuario (.docx, Google Docs exportado como .docx o .html, .txt, .md, .json)
   * Incluye desbloqueo automático de documentos Word con edición restringida, modo solo lectura o protección w:documentProtection.
   */
  public static async parseFile(file: File): Promise<ImportedDocument> {
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const rawTitle = file.name.replace(/\.[^/.]+$/, '');

    switch (extension) {
      case 'docx': {
        const arrayBuffer = await file.arrayBuffer();

        // 1. Intento de desbloqueo de restricciones de edición (Read-only, w:documentProtection, w:writeProtection)
        const { buffer: unlockedBuffer, wasLocked } = await this.unlockDocxProtection(arrayBuffer);

        try {
          // Mapeo exhaustivo de estilos de Word a HTML estándar (strong, em, u, s, tables, etc.)
          const styleMap = [
            "p[style-name='Heading 1'] => h1:fresh",
            "p[style-name='Heading 2'] => h2:fresh",
            "p[style-name='Heading 3'] => h3:fresh",
            "p[style-name='Heading 4'] => h4:fresh",
            "p[style-name='Title'] => h1:fresh",
            "p[style-name='Subtitle'] => h2:fresh",
            "r[style-name='Strong'] => strong",
            "r[style-name='Emphasis'] => em",
            "u => u",
            "strike => s"
          ];

          const mammothLib = mammoth as any;
          const { value: html } = await mammoth.convertToHtml(
            { arrayBuffer: unlockedBuffer },
            {
              styleMap,
              convertImage: mammothLib.images?.imgElement
                ? mammothLib.images.imgElement(async (image: any) => {
                    const buffer = await image.read('base64');
                    const contentType = image.contentType || 'image/png';
                    return {
                      src: `data:${contentType};base64,${buffer}`
                    };
                  })
                : undefined
            }
          );

          if (html && html.trim().length > 0) {
            // Asegurar que las etiquetas <b> y <i> de Word sean preservadas como <strong> y <em> para TipTap
            let normalizedHtml = html
              .replace(/<b>/gi, '<strong>')
              .replace(/<\/b>/gi, '</strong>')
              .replace(/<i>/gi, '<em>')
              .replace(/<\/i>/gi, '</em>');

            return {
              title: rawTitle,
              content: normalizedHtml,
              format: 'docx',
              unlocked: wasLocked,
            };
          }
        } catch (docxErr) {
          console.warn('Mammoth conversion fallback:', docxErr);
          // Si mammoth falla por codificación compleja o cifrado XML interno, extraer directamente de word/document.xml
          const extractedHtml = await this.extractDocxXmlDirectly(unlockedBuffer);
          if (extractedHtml) {
            return {
              title: rawTitle,
              content: extractedHtml,
              format: 'docx',
              unlocked: true,
            };
          }
        }

        // Fallback: extracción de texto en bruto de mammoth
        const rawRes = await mammoth.extractRawText({ arrayBuffer: unlockedBuffer });
        const paragraphs = rawRes.value
          .split(/\r?\n\r?\n/)
          .filter((p) => p.trim().length > 0)
          .map((p) => `<p>${this.escapeHtml(p).replace(/\r?\n/g, '<br/>')}</p>`)
          .join('');

        return {
          title: rawTitle,
          content: paragraphs || '<p></p>',
          format: 'docx',
          unlocked: wasLocked,
        };
      }

      case 'html':
      case 'htm': {
        // Google Docs exportado a HTML o páginas web protegidas contra copia
        const text = await file.text();
        // Limpiar protecciones JS / CSS como user-select: none, onselectstart="return false", etc.
        const cleanedHtml = this.unlockHtmlRestrictions(text);
        const bodyMatch = cleanedHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        const html = bodyMatch ? bodyMatch[1] : cleanedHtml;
        return {
          title: rawTitle,
          content: html || '<p></p>',
          format: 'html',
          unlocked: true,
        };
      }

      case 'md':
      case 'markdown': {
        const text = await file.text();
        const html = this.markdownToHtml(text);
        return {
          title: rawTitle,
          content: html,
          format: 'md',
        };
      }

      case 'json': {
        const text = await file.text();
        try {
          const parsed = JSON.parse(text);
          if (parsed && typeof parsed.content === 'string') {
            return {
              title: parsed.title || rawTitle,
              content: parsed.content,
              format: 'json',
            };
          }
        } catch {
          // Si no es JSON estándar de RiteIt
        }
        return {
          title: rawTitle,
          content: `<pre><code>${this.escapeHtml(text)}</code></pre>`,
          format: 'json',
        };
      }

      case 'txt':
      default: {
        const text = await file.text();
        const paragraphs = text
          .split(/\r?\n\r?\n/)
          .filter((p) => p.trim().length > 0)
          .map((p) => `<p>${this.escapeHtml(p).replace(/\r?\n/g, '<br/>')}</p>`)
          .join('');
        return {
          title: rawTitle,
          content: paragraphs || '<p></p>',
          format: 'txt',
        };
      }
    }
  }

  /**
   * Elimina marcas de protección de documentos Word:
   * - w:documentProtection (Read-only, Comments only, Forms only)
   * - w:writeProtection (Password protect to modify)
   * Permitiendo abrirlo y editarlo libremente en RiteIt Docs.
   */
  private static async unlockDocxProtection(
    buffer: ArrayBuffer
  ): Promise<{ buffer: ArrayBuffer; wasLocked: boolean }> {
    try {
      const zip = await JSZip.loadAsync(buffer);
      let wasLocked = false;

      // 1. word/settings.xml: contiene <w:documentProtection> y <w:writeProtection>
      const settingsFile = zip.file('word/settings.xml');
      if (settingsFile) {
        let settingsXml = await settingsFile.async('string');
        const hadProtection =
          settingsXml.includes('documentProtection') ||
          settingsXml.includes('writeProtection') ||
          settingsXml.includes('readOnly');

        if (hadProtection) {
          wasLocked = true;
          // Eliminar etiqueta documentProtection y writeProtection
          settingsXml = settingsXml.replace(/<w:documentProtection[^>]*\/>/gi, '');
          settingsXml = settingsXml.replace(/<w:documentProtection[^>]*>[\s\S]*?<\/w:documentProtection>/gi, '');
          settingsXml = settingsXml.replace(/<w:writeProtection[^>]*\/>/gi, '');
          settingsXml = settingsXml.replace(/<w:writeProtection[^>]*>[\s\S]*?<\/w:writeProtection>/gi, '');
          zip.file('word/settings.xml', settingsXml);
        }
      }

      // 2. word/document.xml: buscar permisos restringidos w:permStart / w:permEnd
      const docFile = zip.file('word/document.xml');
      if (docFile) {
        let docXml = await docFile.async('string');
        if (docXml.includes('permStart') || docXml.includes('permEnd')) {
          wasLocked = true;
          docXml = docXml.replace(/<w:permStart[^>]*\/>/gi, '');
          docXml = docXml.replace(/<w:permEnd[^>]*\/>/gi, '');
          zip.file('word/document.xml', docXml);
        }
      }

      if (wasLocked) {
        const unlockedBuffer = await zip.generateAsync({ type: 'arraybuffer' });
        return { buffer: unlockedBuffer, wasLocked: true };
      }

      return { buffer, wasLocked: false };
    } catch {
      return { buffer, wasLocked: false };
    }
  }

  /**
   * Extrae directamente el texto y estructura de word/document.xml si el docx tuviera restricciones adicionales
   */
  private static async extractDocxXmlDirectly(buffer: ArrayBuffer): Promise<string | null> {
    try {
      const zip = await JSZip.loadAsync(buffer);
      const docFile = zip.file('word/document.xml');
      if (!docFile) return null;

      const xml = await docFile.async('string');
      // Extraer párrafos <w:p>
      const paragraphMatches = xml.match(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/gi);
      if (!paragraphMatches || paragraphMatches.length === 0) return null;

      const paragraphs = paragraphMatches
        .map((pXml) => {
          // Extraer texto dentro de <w:t>
          const textMatches = pXml.match(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/gi);
          if (!textMatches) return '';
          const text = textMatches
            .map((t) => t.replace(/<[^>]+>/g, ''))
            .join('');
          return text.trim().length > 0 ? `<p>${this.escapeHtml(text)}</p>` : '';
        })
        .filter((p) => p.length > 0);

      return paragraphs.length > 0 ? paragraphs.join('') : null;
    } catch {
      return null;
    }
  }

  /**
   * Desbloquea restricciones comunes en HTML de Google Docs o páginas web protegidas contra copia
   */
  private static unlockHtmlRestrictions(html: string): string {
    let clean = html;
    // Eliminar scripts bloqueadores de clic derecho o selección
    clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    // Eliminar atributos como onselectstart, oncopy, oncontextmenu
    clean = clean.replace(/\s(onselectstart|oncopy|oncontextmenu|oncut|ondragstart)="[^"]*"/gi, '');
    // Eliminar estilos inline de bloqueo como user-select: none
    clean = clean.replace(/user-select:\s*none;?/gi, 'user-select: text;');
    clean = clean.replace(/-webkit-user-select:\s*none;?/gi, '-webkit-user-select: text;');
    return clean;
  }

  private static escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  private static markdownToHtml(md: string): string {
    let html = md;
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
    html = html.replace(/_(.*?)_/g, '<em>$1</em>');
    html = html.replace(/^\s*\-\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    const lines = html.split(/\n\s*\n/);
    return lines
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<li')) {
          return trimmed;
        }
        return `<p>${trimmed.replace(/\n/g, '<br/>')}</p>`;
      })
      .join('');
  }
}
