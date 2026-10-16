export interface PluginItem {
  id: string;
  name: string;
  category: 'Productividad' | 'Escritura' | 'Diseño' | 'Herramientas';
  description: string;
  icon: string;
  author: string;
  version: string;
  installed: boolean;
  downloads: string;
  badge?: string;
}

export const AVAILABLE_PLUGINS: PluginItem[] = [
  {
    id: 'pomodoro',
    name: 'Reloj Pomodoro & Enfoque',
    category: 'Productividad',
    description: 'Temporizador de concentración integrado en la barra de estado con descansos inteligentes y avisos sonoros suaves.',
    icon: 'Timer',
    author: 'RiteIt Core',
    version: '1.2.0',
    installed: false,
    downloads: '14.2k',
    badge: 'Popular'
  },
  {
    id: 'word-counter-pro',
    name: 'Métricas de Lectura & Analítica',
    category: 'Escritura',
    description: 'Calcula tiempo de lectura estimado, complejidad del texto, índice Flesch y densidad de palabras clave.',
    icon: 'BarChart2',
    author: 'Grammar Labs',
    version: '2.0.1',
    installed: true,
    downloads: '28.9k',
    badge: 'Recomendado'
  },
  {
    id: 'lorem-generator',
    name: 'Generador de Texto Dummy (Lorem Ipsum)',
    category: 'Herramientas',
    description: 'Inserta párrafos, títulos o citas de relleno instantáneas para maquetar tus documentos sin esfuerzo.',
    icon: 'Feather',
    author: 'DesignKit',
    version: '1.0.4',
    installed: true,
    downloads: '19.5k'
  },
  {
    id: 'table-beautifier',
    name: 'Estilos de Tablas Modernas',
    category: 'Diseño',
    description: 'Aplica paletas de colores profesionales, bordes redondeados y filas alternadas a cualquier tabla con un clic.',
    icon: 'Palette',
    author: 'StyleCraft',
    version: '1.1.0',
    installed: false,
    downloads: '8.7k'
  },
  {
    id: 'markdown-shortcuts',
    name: 'Atajos Markdown Ultra-Rápidos',
    category: 'Escritura',
    description: 'Escribe `#`, `*`, `>` o `- [ ]` y transfórmalos instantáneamente en formato estructurado sin tocar el ratón.',
    icon: 'FileCode2',
    author: 'DevWrite',
    version: '1.4.2',
    installed: true,
    downloads: '32.1k',
    badge: 'Esencial'
  },
  {
    id: 'auto-save-cloud',
    name: 'Copia de Respaldo JSON/Backup',
    category: 'Herramientas',
    description: 'Exporta e importa snapshots completos de todos tus documentos en archivos de copia de seguridad portables.',
    icon: 'Database',
    author: 'SafeData',
    version: '1.0.0',
    installed: false,
    downloads: '6.4k'
  },
  {
    id: 'reading-ruler',
    name: 'Guía de Lectura Visual (Ruler)',
    category: 'Diseño',
    description: 'Muestra una línea horizontal sutil que sigue el cursor para mantener la concentración en líneas largas.',
    icon: 'Eye',
    author: 'FocusUI',
    version: '0.9.5',
    installed: false,
    downloads: '5.1k'
  },
  {
    id: 'citation-maker',
    name: 'Generador de Citas APA / MLA / IEEE',
    category: 'Escritura',
    description: 'Crea referencias bibliográficas automáticas en formatos académicos universales directamente al pie de página.',
    icon: 'BookOpen',
    author: 'AcademiaTech',
    version: '1.3.1',
    installed: false,
    downloads: '11.8k'
  },
  {
    id: 'speech-to-text',
    name: 'Dictado por Voz Offline/WebSpeech',
    category: 'Herramientas',
    description: 'Transcribe tus palabras habladas en tiempo real directamente al documento usando el motor de voz del sistema.',
    icon: 'Mic',
    author: 'VoiceRite',
    version: '2.1.0',
    installed: false,
    downloads: '22.0k',
    badge: 'Nuevo'
  }
];

const PLUGINS_STORAGE_KEY = 'riteit_active_plugins';

export const pluginsStorage = {
  getInstalled(): string[] {
    try {
      const data = localStorage.getItem(PLUGINS_STORAGE_KEY);
      if (!data) {
        // Default installed plugins
        const defaults = AVAILABLE_PLUGINS.filter(p => p.installed).map(p => p.id);
        localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(defaults));
        return defaults;
      }
      return JSON.parse(data);
    } catch {
      return ['word-counter-pro', 'markdown-shortcuts', 'lorem-generator'];
    }
  },

  saveInstalled(ids: string[]) {
    try {
      localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      console.error('Error saving plugins', e);
    }
  }
};
