import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight, Download, WifiOff,
  Sparkles, Laptop, Layers,
  ChevronRight, Moon, Sun, HardDriveDownload,
  PenTool, Archive, ChevronDown
} from 'lucide-react';
import { RITEIT_LOGO } from '../assets/logo';

interface LandingPageProps {
  onEnterEditor: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  docsCount: number;
  onInstallDesktop?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterEditor,
  theme,
  onToggleTheme,
  docsCount,
  onInstallDesktop,
}) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  const handleDownload = (type: 'exe' | 'portable') => {
    setIsDownloadOpen(false);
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
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (downloadRef.current && !downloadRef.current.contains(e.target as Node)) {
        setIsDownloadOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#eceef2] dark:bg-[#090d16] text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-white shadow-sm flex items-center justify-center border border-slate-200/80 dark:border-slate-800">
            <img src={RITEIT_LOGO} alt="RiteIt Logo" className="w-full h-full object-contain p-0.5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">RiteIt</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200/50 dark:border-indigo-800/40">
                Docs
              </span>
            </div>
          </div>
        </div>

        {/* Right Nav Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          <button
            onClick={() => handleDownload('exe')}
            title="Descargar ejecutable (.EXE)"
            className="hidden sm:flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar .EXE</span>
          </button>

          <button
            onClick={onEnterEditor}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
          >
            <span>Ir al Editor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-12 sm:pt-20 pb-16 max-w-5xl mx-auto w-full">
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium mb-6 shadow-xs animate-in fade-in">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>La nueva generación de editores de documentos</span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span className="font-semibold">100% Offline & Gratuito</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl leading-[1.15] mb-6">
          La potencia de Google Docs,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500">
            con un diseño elegante, fluido y sin ataduras.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mb-8 leading-relaxed font-normal">
          Escribe sin interrupciones, organiza tus notas en local, instala extensiones de la tienda integrada y exporta a Word, PDF, ODT o Markdown al instante.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto mb-14">
          <button
            onClick={onEnterEditor}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 transition-all active:scale-95 group cursor-pointer"
          >
            <span>Abrir Editor de Documentos</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Menú selector de descarga: Portable (.ZIP) vs Ejecutable (.EXE) */}
          <div className="relative w-full sm:w-auto" ref={downloadRef}>
            <button
              onClick={() => setIsDownloadOpen(!isDownloadOpen)}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-3.5 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <HardDriveDownload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Descargar para Windows</span>
              <ChevronDown className="w-4 h-4 text-slate-400 ml-1" />
            </button>

            {isDownloadOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 z-50 text-left animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  Elige la versión para tu equipo
                </div>

                {/* Opción 1: Versión Ejecutable (.EXE) */}
                <button
                  onClick={() => handleDownload('exe')}
                  className="w-full text-left p-3 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-200 transition-colors flex items-start space-x-3 group cursor-pointer mt-1"
                >
                  <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <HardDriveDownload className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">Versión Ejecutable (.EXE)</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Instalador nativo independiente</div>
                  </div>
                </button>

                {/* Opción 2: Versión Portable (.ZIP) */}
                <button
                  onClick={() => handleDownload('portable')}
                  className="w-full text-left p-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-200 transition-colors flex items-start space-x-3 group cursor-pointer border-t border-slate-100 dark:border-slate-800 mt-1"
                >
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Archive className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">Versión Portable (.ZIP)</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Descomprimir y usar sin instalar</div>
                  </div>
                </button>

                {/* Opción 3: PWA / Navegador */}
                {onInstallDesktop && (
                  <button
                    onClick={() => {
                      setIsDownloadOpen(false);
                      onInstallDesktop();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors flex items-center space-x-2.5 border-t border-slate-100 dark:border-slate-800 mt-1 text-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-400" />
                    <span>Instalar directamente en el navegador</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Editor Interactive Live Mockup Card */}
        <div
          onClick={onEnterEditor}
          className="w-full rounded-2xl bg-white dark:bg-[#141b2b] border border-slate-200/80 dark:border-slate-800 shadow-2xl p-4 sm:p-6 text-left cursor-pointer group hover:border-indigo-400 dark:hover:border-indigo-500 transition-all duration-300 relative overflow-hidden"
        >
          {/* Top fake editor header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-lg overflow-hidden bg-white shadow-xs flex items-center justify-center border border-slate-200 dark:border-slate-700">
                <img src={RITEIT_LOGO} alt="RiteIt Logo" className="w-full h-full object-contain p-0.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Mi Primer Documento en RiteIt</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                  <span>● Guardado en disco local</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <span>Hacer clic para editar</span>
                <PenTool className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Fake Document Content Body */}
          <div className="pt-6 pb-2 space-y-4 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Escribe con total fluidez, donde sea y cuando sea.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              RiteIt Docs combina la estructura reconocible de Google Docs con la rapidez de una aplicación moderna. Sin inicios de sesión obligatorios, sin suscripciones y sin esperas de sincronización.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 transition-colors shadow-2xs">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Exportación Total</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">Word, PDF, RTF, Markdown, HTML</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 transition-colors shadow-2xs">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">100% Sin Internet</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">Autoguardado inmediato en local</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 transition-colors shadow-2xs">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Tienda de Plugins</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">Pomodoro, analítica, citas, etc.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="bg-white/60 dark:bg-slate-900/60 border-t border-slate-200/80 dark:border-slate-800/80 py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">
              Todo lo que necesitas para redactar con maestría
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Diseñado desde cero para que el software no se interponga entre tus pensamientos y el papel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                <WifiOff className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">Privado & 100% Offline</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Tus notas y documentos nunca viajan a servidores desconocidos. Todo vive de forma segura en el almacenamiento de tu equipo.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                <Laptop className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">App Nativa y Web</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Úsalo en el navegador o descárgalo como programa de Windows ejecutable (.EXE) o aplicación web progresiva sin instalaciones complejas.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">Ecosistema Extensible</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Añade funciones extra cuando las necesites: temporizador Pomodoro, análisis de legibilidad, formateo avanzado de tablas y más.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-4 sm:px-8 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto w-full gap-4">
        <div className="flex items-center space-x-2">
          <img src={RITEIT_LOGO} alt="RiteIt Logo" className="w-5 h-5 object-contain" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">RiteIt Docs</span>
          <span>— Tu espacio de escritura libre y productivo</span>
        </div>
        <div className="flex items-center space-x-4">
          <button onClick={onEnterEditor} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Abrir Editor ({docsCount} documentos)
          </button>
          <button
            onClick={() => handleDownload('exe')}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            Versión Ejecutable (.EXE)
          </button>
          <span>•</span>
          <button
            onClick={() => handleDownload('portable')}
            className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Versión Portable (.ZIP)
          </button>
        </div>
      </footer>
    </div>
  );
};
