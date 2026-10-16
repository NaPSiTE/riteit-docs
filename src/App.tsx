import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import './index.css';

import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { PluginsModal } from './components/PluginsModal';
import { LandingPage } from './components/LandingPage';
import { SmoothCursor } from './components/SmoothCursor';
import { AIAssistantModal } from './components/AIAssistantModal';
import { storage, type DocItem } from './utils/storage';
import { pluginsStorage } from './utils/plugins';
import { documentExporter } from './utils/exporter';
import { DocumentImporter } from './utils/importer';

export const App: React.FC = () => {
  // Default view is 'editor' directly, user can still visit #landing if desired
  const [currentView, setCurrentView] = useState<'landing' | 'editor'>(() => {
    return window.location.hash === '#landing' ? 'landing' : 'editor';
  });
  const [docs, setDocs] = useState<DocItem[]>(() => storage.getDocs());
  const [currentDocId, setCurrentDocId] = useState<string>(() => storage.getCurrentDocId());
  const currentDocIdRef = useRef(currentDocId);
  useEffect(() => {
    currentDocIdRef.current = currentDocId;
  }, [currentDocId]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storage.getTheme());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPluginsOpen, setIsPluginsOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [installedPlugins, setInstalledPlugins] = useState<string[]>(() => pluginsStorage.getInstalled());
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Capture PWA native Windows desktop installation prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Listen to browser navigation (back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.hash === '#editor') {
        setCurrentView('editor');
      } else {
        setCurrentView('landing');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (view: 'landing' | 'editor') => {
    setCurrentView(view);
    const newHash = view === 'editor' ? '#editor' : '#';
    if (window.location.hash !== newHash) {
      window.history.pushState({ view }, '', newHash);
    }
  };

  const navigateBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateTo('landing');
    }
  };

  // Current active doc
  const currentDoc = useMemo(() => {
    return docs.find((d) => d.id === currentDocId) || docs[0] || null;
  }, [docs, currentDocId]);

  // Sync dark mode class with root html
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    storage.setTheme(theme);
  }, [theme]);

  // Editor instance
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontFamily,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Subscript,
      Superscript,
    ],
    content: currentDoc?.content || '',
    onUpdate: ({ editor }) => {
      setIsSaving(true);
      const newHtml = editor.getHTML();
      const activeId = currentDocIdRef.current;
      
      setDocs((prevDocs) => {
        const exists = prevDocs.some((d) => d.id === activeId);
        if (!exists) return prevDocs;
        const updated = prevDocs.map((d) => {
          if (d.id === activeId) {
            return {
              ...d,
              content: newHtml,
              updatedAt: Date.now(),
            };
          }
          return d;
        });
        storage.saveDocs(updated);
        return updated;
      });

      // Brief indicator
      setTimeout(() => {
        setIsSaving(false);
      }, 500);
    },
  });

  // Switch document content when currentDocId changes
  useEffect(() => {
    if (editor && currentDoc && editor.getHTML() !== currentDoc.content) {
      editor.commands.setContent(currentDoc.content || '');
    }
  }, [currentDocId, editor]);

  // Word and character count computation
  const { wordCount, characterCount } = useMemo(() => {
    if (!editor) return { wordCount: 0, characterCount: 0 };
    const text = editor.getText();
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    return { wordCount: words, characterCount: chars };
  }, [editor?.getText()]);

  // Document Operations
  const handleTitleChange = (newTitle: string) => {
    setDocs((prevDocs) => {
      const updated = prevDocs.map((d) =>
        d.id === currentDocId ? { ...d, title: newTitle, updatedAt: Date.now() } : d
      );
      storage.saveDocs(updated);
      return updated;
    });
  };

  const handleSelectDoc = (id: string) => {
    const targetDoc = docs.find((d) => d.id === id);
    if (!targetDoc) return;
    currentDocIdRef.current = id;
    setCurrentDocId(id);
    storage.setCurrentDocId(id);
    if (editor) {
      editor.commands.setContent(targetDoc.content || '');
    }
  };

  const handleCreateDoc = () => {
    const newDoc: DocItem = {
      id: `doc-${Date.now()}`,
      title: 'Nuevo Documento',
      content: '<h1>Nuevo Documento</h1><p>Comienza a escribir aquí...</p>',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      favorite: false,
    };
    const updated = [newDoc, ...docs];
    currentDocIdRef.current = newDoc.id;
    setDocs(updated);
    storage.saveDocs(updated);
    setCurrentDocId(newDoc.id);
    storage.setCurrentDocId(newDoc.id);
    if (editor) {
      editor.commands.setContent(newDoc.content);
    }
  };

  const handleDeleteDoc = (id: string) => {
    const remaining = docs.filter((d) => d.id !== id);
    if (remaining.length === 0) {
      // Si se borran todos los documentos, crear uno nuevo en blanco automáticamente
      const freshDoc: DocItem = {
        id: `doc-${Date.now()}`,
        title: 'Nuevo Documento',
        content: '<h1>Nuevo Documento</h1><p>Comienza a escribir aquí...</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        favorite: false,
      };
      currentDocIdRef.current = freshDoc.id;
      setDocs([freshDoc]);
      storage.saveDocs([freshDoc]);
      setCurrentDocId(freshDoc.id);
      storage.setCurrentDocId(freshDoc.id);
      if (editor) {
        editor.commands.setContent(freshDoc.content);
      }
      return;
    }

    setDocs(remaining);
    storage.saveDocs(remaining);

    if (currentDocIdRef.current === id) {
      const nextDoc = remaining[0];
      currentDocIdRef.current = nextDoc.id;
      setCurrentDocId(nextDoc.id);
      storage.setCurrentDocId(nextDoc.id);
      if (editor) {
        editor.commands.setContent(nextDoc.content || '');
      }
    }
  };

  const handleDuplicateDoc = (docToDuplicate: DocItem) => {
    const duplicated: DocItem = {
      id: `doc-${Date.now()}`,
      title: `${docToDuplicate.title} (Copia)`,
      content: docToDuplicate.content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      favorite: false,
    };
    const updated = [duplicated, ...docs];
    setDocs(updated);
    storage.saveDocs(updated);
    setCurrentDocId(duplicated.id);
    storage.setCurrentDocId(duplicated.id);
  };

  const handleToggleFavorite = (id: string) => {
    setDocs((prevDocs) => {
      const updated = prevDocs.map((d) =>
        d.id === id ? { ...d, favorite: !d.favorite } : d
      );
      storage.saveDocs(updated);
      return updated;
    });
  };

  // Import Word (.docx), Google Docs (.docx, .html), Markdown, etc.
  const handleImportDocument = async (file: File) => {
    try {
      setIsSaving(true);
      const imported = await DocumentImporter.parseFile(file);
      const newDoc: DocItem = {
        id: `doc-${Date.now()}`,
        title: imported.title || 'Documento Importado',
        content: imported.content,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        favorite: false,
      };

      const updated = [newDoc, ...docs];
      setDocs(updated);
      storage.saveDocs(updated);
      setCurrentDocId(newDoc.id);
      storage.setCurrentDocId(newDoc.id);

      if (editor) {
        editor.commands.setContent(imported.content);
      }
    } catch (err) {
      console.error('Error importing document:', err);
      alert('No se pudo procesar el archivo. Asegúrate de que sea un archivo Word (.docx), HTML o texto válido.');
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle plugin installation
  const handleToggleInstallPlugin = (pluginId: string) => {
    setInstalledPlugins((prev) => {
      const next = prev.includes(pluginId)
        ? prev.filter((id) => id !== pluginId)
        : [...prev, pluginId];
      pluginsStorage.saveInstalled(next);
      return next;
    });
  };

  // Comprehensive Export Handlers
  const handleExportDocx = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toDocx(currentDoc.title, editor.getText());
  };

  const handleExportPdf = () => {
    if (!currentDoc) return;
    const pageEl = document.querySelector('.page-container') as HTMLElement;
    if (pageEl) {
      documentExporter.toPdf(currentDoc.title, pageEl);
    } else {
      window.print();
    }
  };

  const handleExportRtf = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toRtf(currentDoc.title, editor.getText());
  };

  const handleExportOdt = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toOdt(currentDoc.title, editor.getText());
  };

  const handleExportHtml = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toHtml(currentDoc.title, editor.getHTML());
  };

  const handleExportMarkdown = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toMarkdown(currentDoc.title, editor.getText());
  };

  const handleExportTxt = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toTxt(currentDoc.title, editor.getText());
  };

  const handleExportJson = () => {
    if (!currentDoc || !editor) return;
    documentExporter.toJson(currentDoc.title, editor.getHTML());
  };

  // Handle Desktop App Installation / Download
  const handleInstallDesktop = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then(() => {
        setInstallPrompt(null);
      });
    } else {
      window.open('https://github.com/NaPSiTE/riteit-docs/releases/download/v1.0.0/RiteIt-Docs.exe', '_blank');
    }
  };

  // If on landing page, show the landing experience
  if (currentView === 'landing') {
    return (
      <LandingPage
        onEnterEditor={() => navigateTo('editor')}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        docsCount={docs.length}
        onInstallDesktop={handleInstallDesktop}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eceef2] dark:bg-[#090d16] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Sticky Top Navigation & Toolbar Container */}
      {!isFocusMode && (
        <div className="sticky top-0 z-40 w-full shadow-sm">
          <Header
            title={currentDoc?.title || ''}
            onTitleChange={handleTitleChange}
            onOpenSidebar={() => setIsSidebarOpen(true)}
            isSaving={isSaving}
            theme={theme}
            onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            isFocusMode={isFocusMode}
            onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
            editor={editor}
            onOpenPlugins={() => setIsPluginsOpen(true)}
            onExportDocx={handleExportDocx}
            onExportPdf={handleExportPdf}
            onExportRtf={handleExportRtf}
            onExportOdt={handleExportOdt}
            onExportHtml={handleExportHtml}
            onExportMarkdown={handleExportMarkdown}
            onExportTxt={handleExportTxt}
            onExportJson={handleExportJson}
            onImportDocument={handleImportDocument}
            wordCount={wordCount}
            characterCount={characterCount}
            onGoHome={navigateBack}
            onGoLanding={() => navigateTo('landing')}
            onOpenAI={() => setIsAIOpen(true)}
            onInstallDesktop={handleInstallDesktop}
          />
          <Toolbar editor={editor} onOpenAI={() => setIsAIOpen(true)} />
        </div>
      )}

      {/* Focus Mode Floating Exit Button */}
      {isFocusMode && (
        <button
          onClick={() => setIsFocusMode(false)}
          className="fixed top-4 right-4 z-50 bg-slate-900/80 hover:bg-slate-900 text-white dark:bg-white/80 dark:hover:bg-white dark:text-slate-900 text-xs px-3 py-1.5 rounded-full shadow-lg backdrop-blur transition-all active:scale-95"
        >
          Salir de Modo Enfoque (ESC)
        </button>
      )}

      {/* Document Work Area: Centered Google Docs styled Page */}
      <main className="flex-1 flex justify-center py-2 sm:py-6 md:py-8 px-1 sm:px-4 md:px-6">
        <div
          className="page-container relative w-full max-w-[850px] min-h-[85vh] sm:min-h-[1100px] bg-white dark:bg-[#141b2b] rounded-lg sm:rounded-xl shadow-page dark:shadow-page-dark border border-slate-200/70 dark:border-slate-800/80 px-4 sm:px-10 md:px-14 py-6 sm:py-12 md:py-16 transition-all duration-200 focus-within:ring-2 focus-within:ring-indigo-500/10 overflow-x-auto"
        >
          <SmoothCursor editor={editor} />
          <EditorContent editor={editor} />
        </div>
      </main>

      {/* Slide-out Sidebar for managing documents */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        docs={docs}
        currentDocId={currentDocId}
        onSelectDoc={handleSelectDoc}
        onCreateDoc={handleCreateDoc}
        onDeleteDoc={handleDeleteDoc}
        onDuplicateDoc={handleDuplicateDoc}
        onToggleFavorite={handleToggleFavorite}
        onImportDocument={handleImportDocument}
      />

      {/* Plugins Store Modal */}
      <PluginsModal
        isOpen={isPluginsOpen}
        onClose={() => setIsPluginsOpen(false)}
        installedIds={installedPlugins}
        onToggleInstall={handleToggleInstallPlugin}
      />

      {/* Asistente IA 100% Offline Modal */}
      <AIAssistantModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        editor={editor}
      />
    </div>
  );
};

export default App;
