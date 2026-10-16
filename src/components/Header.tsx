import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Download, Printer, Moon, Sun, 
  Menu, Maximize2, Minimize2, Check,
  HardDriveDownload, ChevronDown, Archive,
  FileCode, FileDown, Puzzle, FileType2,
  FileSpreadsheet, FileArchive, Sparkles,
  PlusCircle, ArrowLeft, FolderOpen, Upload
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Editor } from '@tiptap/react';
import { RITEIT_LOGO } from '../assets/logo';

interface HeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  onOpenSidebar: () => void;
  isSaving: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  editor: Editor | null;
  onOpenPlugins: () => void;
  onExportDocx: () => void;
  onExportPdf: () => void;
  onExportRtf: () => void;
  onExportOdt: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
  onExportTxt: () => void;
  onExportJson: () => void;
  onImportDocument?: (file: File) => void;
  wordCount: number;
  characterCount: number;
  onGoHome?: () => void;
  onGoLanding?: () => void;
  onOpenAI?: () => void;
  onInstallDesktop?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onTitleChange,
  onOpenSidebar,
  isSaving,
  theme,
  onToggleTheme,
  isFocusMode,
  onToggleFocusMode,
  editor,
  onOpenPlugins,
  onExportDocx,
  onExportPdf,
  onExportRtf,
  onExportOdt,
  onExportHtml,
  onExportMarkdown,
  onExportTxt,
  onExportJson,
  onImportDocument,
  wordCount,
  characterCount,
  onGoHome,
  onGoLanding,
  onOpenAI,
  onInstallDesktop
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const fileImportRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportDocument) {
      onImportDocument(file);
      e.target.value = '';
    }
  };

  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  const handleDownload = (type: 'exe' | 'portable') => {
    setIsDownloadMenuOpen(false);
    const downloadUrl = type === 'portable'
      ? 'https://github.com/NaPSiTE/riteit-docs/releases/download/v1.0.0/RiteIt-Docs-Windows.zip'
      : 'https://github.com/NaPSiTE/riteit-docs/releases/download/v1.0.0/RiteIt-Docs.exe';
    const fileName = type === 'portable' ? 'RiteIt-Docs-Windows.zip' : 'RiteIt-Docs.exe';
    
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = fileName;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    confetti({ particleCount: 80, spread: 70 });
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
        setIsDownloadMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="min-h-[54px] sm:h-[58px] bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 px-2 sm:px-3 flex items-center justify-between select-none relative z-40 transition-colors gap-1 sm:gap-2">
      {/* Left: Hamburger + Back Button + Logo + Title + Menu Bar */}
      <div className="flex items-center space-x-1 sm:space-x-2 min-w-0 flex-1">
        <button
          onClick={onGoHome}
          title="Volver a la página principal"
          className="flex items-center space-x-1 px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-all group active:scale-95 cursor-pointer shadow-2xs flex-shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-indigo-600 dark:text-indigo-400" />
          <span className="hidden md:inline">Volver</span>
        </button>

        <button
          onClick={onOpenSidebar}
          title="Ver todos los documentos"
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors flex-shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand App Icon (RiteIt Logo) - Clickable to return to Landing Page */}
        <button
          onClick={onGoLanding || onGoHome}
          title="Ir a la página de bienvenida (Landing Page)"
          data-testid="logo-landing-button"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex items-center justify-center bg-white shadow-xs flex-shrink-0 border border-slate-200/60 dark:border-slate-800 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <img
            src={RITEIT_LOGO}
            alt="RiteIt Logo"
            className="w-full h-full object-contain p-0.5"
          />
        </button>

        {/* Title & Google Docs Extended Menus */}
        <div className="flex flex-col justify-center min-w-0 flex-1 max-w-full">
          <div className="flex items-center space-x-1.5 min-w-0">
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Documento sin título"
              className="text-xs sm:text-sm font-semibold bg-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 border border-transparent focus:border-indigo-400 dark:focus:border-indigo-500 rounded px-1.5 py-0.5 text-slate-800 dark:text-slate-100 outline-none w-full max-w-[140px] xs:max-w-[200px] sm:max-w-xs md:max-w-md truncate transition-colors"
            />
            {isSaving ? (
              <span className="text-[10px] sm:text-[11px] text-amber-500 dark:text-amber-400 flex items-center space-x-1 animate-pulse flex-shrink-0">
                <span className="hidden xs:inline">Guardando...</span>
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 flex-shrink-0">
                <Check className="w-3 h-3" />
                <span className="hidden sm:inline">En disco</span>
              </span>
            )}
          </div>

          {/* Menus Google Docs Extended: Archivo, Editar, Ver, Formato, Insertar, Plugins, Herramientas */}
          <div ref={menuContainerRef} className="hidden sm:flex items-center space-x-0.5 text-xs text-slate-600 dark:text-slate-400 overflow-x-auto no-scrollbar">
            {/* 1. MENÚ ARCHIVO */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === 'file' ? null : 'file');
                }}
                className={`px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                  activeMenu === 'file' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium' : ''
                }`}
              >
                Archivo
              </button>

              {activeMenu === 'file' && (
                <div className="absolute left-0 mt-1 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown py-1 text-xs z-50 animate-in fade-in">
                  <button
                    onClick={() => {
                      onOpenSidebar();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span className="flex items-center space-x-2">
                      <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>Mis documentos</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Ctrl+O</span>
                  </button>

                  {/* Abrir archivo externo Word (.docx), Google Docs, TXT, MD, Protegidos */}
                  <button
                    onClick={() => {
                      fileImportRef.current?.click();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-semibold"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Abrir Word / Google Docs (incluso protegidos)...</span>
                  </button>
                  <input
                    ref={fileImportRef}
                    type="file"
                    accept=".docx,.html,.htm,.txt,.md,.json"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Exportar / Descargar
                  </div>
                  
                  {/* DOCX */}
                  <button
                    onClick={() => {
                      onExportDocx();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-medium"
                  >
                    <FileType2 className="w-3.5 h-3.5" />
                    <span>Microsoft Word (.docx)</span>
                  </button>

                  {/* PDF */}
                  <button
                    onClick={() => {
                      onExportPdf();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-medium"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Documento PDF (.pdf)</span>
                  </button>

                  {/* ODT */}
                  <button
                    onClick={() => {
                      onExportOdt();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
                    <span>OpenDocument Text (.odt)</span>
                  </button>

                  {/* RTF */}
                  <button
                    onClick={() => {
                      onExportRtf();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Texto con formato (.rtf)</span>
                  </button>

                  {/* HTML */}
                  <button
                    onClick={() => {
                      onExportHtml();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <FileCode className="w-3.5 h-3.5 text-slate-400" />
                    <span>Página web (.html)</span>
                  </button>

                  {/* Markdown */}
                  <button
                    onClick={() => {
                      onExportMarkdown();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <FileDown className="w-3.5 h-3.5 text-slate-400" />
                    <span>Markdown (.md)</span>
                  </button>

                  {/* TXT */}
                  <button
                    onClick={() => {
                      onExportTxt();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>Texto sin formato (.txt)</span>
                  </button>

                  {/* JSON Backup */}
                  <button
                    onClick={() => {
                      onExportJson();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <FileArchive className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copia de seguridad (.json)</span>
                  </button>

                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  <button
                    onClick={() => {
                      handlePrint();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>Imprimir</span>
                    <span className="text-[10px] text-slate-400">Ctrl+P</span>
                  </button>
                </div>
              )}
            </div>

            {/* 2. MENÚ EDITAR */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === 'edit' ? null : 'edit');
                }}
                className={`px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                  activeMenu === 'edit' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium' : ''
                }`}
              >
                Editar
              </button>

              {activeMenu === 'edit' && (
                <div className="absolute left-0 mt-1 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown py-1 text-xs z-50 animate-in fade-in">
                  <button
                    onClick={() => {
                      editor?.chain().focus().undo().run();
                      setActiveMenu(null);
                    }}
                    disabled={!editor?.can().undo()}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center justify-between"
                  >
                    <span>Deshacer</span>
                    <span className="text-[10px] text-slate-400">Ctrl+Z</span>
                  </button>
                  <button
                    onClick={() => {
                      editor?.chain().focus().redo().run();
                      setActiveMenu(null);
                    }}
                    disabled={!editor?.can().redo()}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center justify-between"
                  >
                    <span>Rehacer</span>
                    <span className="text-[10px] text-slate-400">Ctrl+Y</span>
                  </button>
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  <button
                    onClick={() => {
                      editor?.chain().focus().selectAll().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>Seleccionar todo</span>
                    <span className="text-[10px] text-slate-400">Ctrl+A</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. MENÚ FORMATO */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === 'format' ? null : 'format');
                }}
                className={`px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                  activeMenu === 'format' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium' : ''
                }`}
              >
                Formato
              </button>

              {activeMenu === 'format' && (
                <div className="absolute left-0 mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown py-1 text-xs z-50 animate-in fade-in">
                  <button
                    onClick={() => {
                      editor?.chain().focus().toggleBold().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between font-bold"
                  >
                    <span>Negrita</span>
                    <span className="text-[10px] text-slate-400 font-normal">Ctrl+B</span>
                  </button>
                  <button
                    onClick={() => {
                      editor?.chain().focus().toggleItalic().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between italic"
                  >
                    <span>Cursiva</span>
                    <span className="text-[10px] text-slate-400 not-italic font-normal">Ctrl+I</span>
                  </button>
                  <button
                    onClick={() => {
                      editor?.chain().focus().toggleUnderline().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between underline"
                  >
                    <span>Subrayado</span>
                    <span className="text-[10px] text-slate-400 no-underline font-normal">Ctrl+U</span>
                  </button>
                  <button
                    onClick={() => {
                      editor?.chain().focus().toggleStrike().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between line-through"
                  >
                    <span>Tachado</span>
                  </button>
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  <button
                    onClick={() => {
                      editor?.chain().focus().clearNodes().unsetAllMarks().run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2 text-indigo-600 dark:text-indigo-400"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Borrar formato</span>
                  </button>
                </div>
              )}
            </div>

            {/* 4. MENÚ VER */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === 'view' ? null : 'view');
                }}
                className={`px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                  activeMenu === 'view' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium' : ''
                }`}
              >
                Ver
              </button>

              {activeMenu === 'view' && (
                <div className="absolute left-0 mt-1 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown py-1 text-xs z-50 animate-in fade-in">
                  <button
                    onClick={() => {
                      onToggleFocusMode();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>Modo Enfoque</span>
                    <span className="text-[10px] text-slate-400">{isFocusMode ? 'Activado' : 'F11'}</span>
                  </button>
                  <button
                    onClick={() => {
                      onToggleTheme();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span>Tema {theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* 5. MENÚ PLUGINS (NUEVO) */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === 'plugins' ? null : 'plugins');
                }}
                className={`px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center space-x-1 ${
                  activeMenu === 'plugins' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium' : ''
                }`}
              >
                <Puzzle className="w-3 h-3 text-indigo-500" />
                <span>Plugins</span>
              </button>

              {activeMenu === 'plugins' && (
                <div className="absolute left-0 mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown py-1 text-xs z-50 animate-in fade-in">
                  <button
                    onClick={() => {
                      onOpenPlugins();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-2 bg-indigo-50/50 hover:bg-indigo-100/60 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-semibold flex items-center space-x-2"
                  >
                    <Puzzle className="w-3.5 h-3.5" />
                    <span>Explorar & Descargar Plugins...</span>
                  </button>
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Acciones de Plugins
                  </div>
                  <button
                    onClick={() => {
                      editor?.chain().focus().insertContent('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>').run();
                      setActiveMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Insertar Lorem Ipsum</span>
                  </button>
                </div>
              )}
            </div>

            {/* Estadísticas de palabras */}
            <div className="hidden xl:flex items-center space-x-2 pl-2 text-[11px] text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-800">
              <span>{wordCount} palabras</span>
              <span>•</span>
              <span>{characterCount} caracteres</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Actions: Plugins Store shortcut, Offline indicator, Theme toggle, Install App, Print */}
      <div className="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0">
        {/* Botón Asistente IA Offline */}
        {onOpenAI && (
          <button
            onClick={onOpenAI}
            title="Abrir Asistente IA (100% Offline: Resumir, Detallar, Resaltar)"
            className="flex items-center space-x-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-linear-to-r from-indigo-500/10 to-purple-500/10 hover:from-indigo-500/20 hover:to-purple-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-200/80 dark:border-indigo-800/60 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden lg:inline">Asistente IA</span>
          </button>
        )}

        {/* Tienda de Plugins Quick Action Button */}
        <button
          onClick={onOpenPlugins}
          title="Abrir Tienda de Plugins"
          className="hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-200/60 dark:border-indigo-800/50 transition-all active:scale-95"
        >
          <Puzzle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Plugins</span>
        </button>

        {/* Offline Badge */}
        <div className="hidden xl:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-medium border border-emerald-200/60 dark:border-emerald-800/40">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Offline</span>
        </div>

        {/* Menú de Descargas: Versión Portable vs Ejecutable */}
        <div className="relative" ref={downloadMenuRef}>
          <button
            onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
            title="Opciones de descarga para Windows"
            className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <HardDriveDownload className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Descargar</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </button>

          {isDownloadMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                Versión para Windows
              </div>

              {/* Opción 1: Ejecutable */}
              <button
                onClick={() => handleDownload('exe')}
                className="w-full text-left px-3 py-2.5 flex items-start space-x-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-200 transition-colors"
              >
                <HardDriveDownload className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Versión Ejecutable (.EXE)</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Instalador directo independiente</div>
                </div>
              </button>

              {/* Opción 2: Portable */}
              <button
                onClick={() => handleDownload('portable')}
                className="w-full text-left px-3 py-2.5 flex items-start space-x-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-200 transition-colors border-t border-slate-100 dark:border-slate-800"
              >
                <Archive className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Versión Portable (.ZIP)</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Sin instalar, descomprimir y usar</div>
                </div>
              </button>

              {/* Opción 3: PWA si está soportada */}
              {onInstallDesktop && (
                <button
                  onClick={() => {
                    setIsDownloadMenuOpen(false);
                    onInstallDesktop();
                  }}
                  className="w-full text-left px-3 py-2 flex items-center space-x-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors border-t border-slate-100 dark:border-slate-800"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-[11px]">Instalar App en el navegador</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Focus Mode */}
        <button
          onClick={onToggleFocusMode}
          title={isFocusMode ? 'Salir del modo enfoque' : 'Modo Enfoque sin distracciones'}
          className={`p-1.5 rounded-lg transition-colors ${
            isFocusMode
              ? 'bg-indigo-600 text-white'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {/* Print / PDF quick button */}
        <button
          onClick={handlePrint}
          title="Imprimir / Exportar a PDF"
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
        >
          <Printer className="w-4 h-4" />
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>
    </header>
  );
};
