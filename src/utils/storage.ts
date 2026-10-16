export interface DocItem {
  id: string;
  title: string;
  content: string; // HTML string or Tiptap JSON
  updatedAt: number;
  createdAt: number;
  favorite?: boolean;
}

const STORAGE_KEY = 'riteit_docs_collection';
const CURRENT_DOC_ID_KEY = 'riteit_current_doc_id';
const THEME_KEY = 'riteit_theme';

export const defaultDocumentContent = `
  <h1>Bienvenido a RiteIt Docs</h1>
  <p>Una experiencia de escritura <strong>rápida, limpia, fluida</strong> y con soporte <em>offline</em> completo. Diseñado para ser tan potente como Google Docs, pero con una estética moderna y sin distracciones.</p>
  
  <h2>Características Principales</h2>
  <ul data-type="taskList">
    <li data-checked="true"><label><input type="checkbox" checked></label><div><strong>100% Funcional Offline:</strong> Tus documentos se guardan automáticamente en tu navegador.</div></li>
    <li data-checked="true"><label><input type="checkbox" checked></label><div><strong>Instalable como App (PWA):</strong> Úsalo como aplicación nativa en Windows, Mac o móvil.</div></li>
    <li data-checked="true"><label><input type="checkbox" checked></label><div><strong>Herramientas completas:</strong> Formato enriquecido, alineación, tablas, listas de tareas, enlaces, imágenes y exportación a PDF/Imprimir/HTML.</div></li>
    <li data-checked="false"><label><input type="checkbox"></label><div><strong>Organización de documentos:</strong> Crea notas nuevas, duplica, renombra y busca al instante.</div></li>
  </ul>

  <h2>Tablas y Estructura</h2>
  <p>Puedes insertar tablas limpias e intuitivas con botones para añadir y remover filas o columnas fácilmente:</p>
  <table>
    <tbody>
      <tr>
        <th>Característica</th>
        <th>Google Docs Tradicional</th>
        <th>RiteIt Docs</th>
      </tr>
      <tr>
        <td>Estética</td>
        <td>Burocrática y pesada</td>
        <td>Moderna, elegante y suave</td>
      </tr>
      <tr>
        <td>Modo Offline</td>
        <td>Requiere extensiones adicionales</td>
        <td>Nativo e inmediato</td>
      </tr>
      <tr>
        <td>Modo Oscuro</td>
        <td>Limitado en web</td>
        <td>Integrado a 1 clic</td>
      </tr>
    </tbody>
  </table>

  <blockquote>
    "La simplicidad no es la falta de pistas o funciones, sino el orden impecable y la claridad que te permite concentrarte en tus ideas."
  </blockquote>

  <p>Empieza a escribir, cambia las fuentes, ajusta el espaciado o activa el <strong>Modo Enfoque</strong> para una inmersión total.</p>
`;

export const storage = {
  getDocs(): DocItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        const initialDoc: DocItem = {
          id: 'doc-welcome',
          title: 'Bienvenido a RiteIt Docs',
          content: defaultDocumentContent,
          updatedAt: Date.now(),
          createdAt: Date.now(),
          favorite: true,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify([initialDoc]));
        return [initialDoc];
      }
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveDocs(docs: DocItem[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch (e) {
      console.error('Error saving docs to localStorage', e);
    }
  },

  getCurrentDocId(): string {
    return localStorage.getItem(CURRENT_DOC_ID_KEY) || 'doc-welcome';
  },

  setCurrentDocId(id: string) {
    localStorage.setItem(CURRENT_DOC_ID_KEY, id);
  },

  getTheme(): 'light' | 'dark' {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  },

  setTheme(theme: 'light' | 'dark') {
    localStorage.setItem(THEME_KEY, theme);
  }
};
