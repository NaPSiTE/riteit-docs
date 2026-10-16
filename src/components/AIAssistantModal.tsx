import React, { useState } from 'react';
import { Editor } from '@tiptap/react';
import {
  Sparkles,
  FileText,
  ListPlus,
  Highlighter,
  Maximize2,
  CheckCircle2,
  X,
  ArrowRight,
  Copy,
  Check
} from 'lucide-react';
import { OfflineAIEngine } from '../utils/aiEngine';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  editor: Editor | null;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  editor
}) => {
  const [activeTab, setActiveTab] = useState<'summarize' | 'expand' | 'highlight' | 'keypoints' | 'tone'>('summarize');
  const [summaryLevel, setSummaryLevel] = useState<'short' | 'medium' | 'deep'>('medium');
  const [expandLevel, setExpandLevel] = useState<'light' | 'medium' | 'deep'>('medium');
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string>('');
  const [keyPointsResult, setKeyPointsResult] = useState<string[]>([]);
  const [highlightWords, setHighlightWords] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !editor) return null;

  // Obtenemos el texto seleccionado o el contenido entero del documento
  const { state } = editor;
  const { from, to, empty } = state.selection;
  const selectedText = empty
    ? editor.getText()
    : state.doc.textBetween(from, to, ' ');

  const handleRunAI = (
    mode: 'summarize' | 'expand' | 'highlight' | 'keypoints' | 'tone',
    sLevel = summaryLevel,
    eLevel = expandLevel
  ) => {
    setActiveTab(mode);
    setIsProcessing(true);
    setGeneratedResult('');
    setKeyPointsResult([]);
    setHighlightWords([]);

    setTimeout(() => {
      switch (mode) {
        case 'summarize': {
          const summary = OfflineAIEngine.summarize(selectedText, sLevel);
          setGeneratedResult(summary);
          break;
        }
        case 'expand': {
          const expanded = OfflineAIEngine.expandAndDetail(selectedText, eLevel);
          setGeneratedResult(expanded);
          break;
        }
        case 'keypoints': {
          const points = OfflineAIEngine.extractKeyPoints(selectedText, 5);
          setKeyPointsResult(points);
          break;
        }
        case 'highlight': {
          const keywords = OfflineAIEngine.extractKeywordsToHighlight(selectedText);
          setHighlightWords(keywords);
          break;
        }
        case 'tone': {
          const improved = OfflineAIEngine.improveTone(selectedText);
          setGeneratedResult(improved);
          break;
        }
      }
      setIsProcessing(false);
    }, 250);
  };

  const handleApplyToDocument = () => {
    if (activeTab === 'highlight' && highlightWords.length > 0) {
      if (empty) {
        editor.chain().focus().selectAll().setHighlight({ color: '#fef08a' }).run();
      } else {
        editor.chain().focus().setHighlight({ color: '#fef08a' }).run();
      }
      onClose();
      return;
    }

    if (activeTab === 'keypoints' && keyPointsResult.length > 0) {
      const htmlList = `<ul>${keyPointsResult.map((p) => `<li>${p}</li>`).join('')}</ul>`;
      if (empty) {
        // Reemplaza todo el documento con los puntos clave
        editor.commands.setContent(`<h3>Puntos Clave</h3>${htmlList}`);
      } else {
        // Reemplaza la selección con los puntos clave
        editor.chain().focus().insertContent(htmlList).run();
      }
      onClose();
      return;
    }

    if (generatedResult) {
      if (empty) {
        // Si no había texto seleccionado, reemplaza el documento entero con el texto resultante
        const paragraphs = generatedResult
          .split(/\n\s*\n/)
          .filter((p) => p.trim().length > 0)
          .map((p) => `<p>${p.trim()}</p>`)
          .join('');
        editor.commands.setContent(paragraphs || `<p>${generatedResult}</p>`);
      } else {
        // Si había texto seleccionado, reemplaza limpiamente lo que se expandió/resumió sin duplicar
        editor.chain().focus().insertContent(generatedResult).run();
      }
      onClose();
    }
  };

  const handleCopy = () => {
    const textToCopy = generatedResult || keyPointsResult.join('\n• ');
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-linear-to-r from-indigo-50/50 via-purple-50/30 to-transparent dark:from-indigo-950/20 dark:via-purple-950/10">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white shadow-sm flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
                  Asistente IA Local
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-300/40">
                  100% Offline
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                {empty
                  ? 'Analizando todo el documento actual'
                  : 'Analizando fragmento seleccionado'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Botones de acción IA */}
        <div className="flex items-center gap-1.5 p-2 sm:p-3 bg-slate-50/80 dark:bg-slate-850/60 border-b border-slate-100 dark:border-slate-800 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button
            onClick={() => handleRunAI('summarize')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'summarize'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resumir</span>
          </button>

          <button
            onClick={() => handleRunAI('expand')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'expand'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Detallar / Expandir</span>
          </button>

          <button
            onClick={() => handleRunAI('highlight')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'highlight'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span>Resaltar Importante</span>
          </button>

          <button
            onClick={() => handleRunAI('keypoints')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'keypoints'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
            }`}
          >
            <ListPlus className="w-3.5 h-3.5" />
            <span>Puntos Clave</span>
          </button>

          <button
            onClick={() => handleRunAI('tone')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'tone'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mejorar Claridad</span>
          </button>
        </div>

        {/* Nivel de intensidad ajustable para Resumir y Expandir */}
        {activeTab === 'summarize' && (
          <div className="flex items-center justify-between px-6 py-2.5 bg-indigo-50/40 dark:bg-indigo-950/20 border-b border-indigo-100/60 dark:border-indigo-900/40 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Longitud del resumen:</span>
            <div className="flex items-center space-x-1">
              {(['short', 'medium', 'deep'] as const).map((lvl) => {
                const labels = { short: 'Muy conciso (25%)', medium: 'Equilibrado (50%)', deep: 'Extenso (75%)' };
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setSummaryLevel(lvl);
                      handleRunAI('summarize', lvl, expandLevel);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      summaryLevel === lvl
                        ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    {labels[lvl]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'expand' && (
          <div className="flex items-center justify-between px-6 py-2.5 bg-indigo-50/40 dark:bg-indigo-950/20 border-b border-indigo-100/60 dark:border-indigo-900/40 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Nivel de detalle al expandir:</span>
            <div className="flex items-center space-x-1">
              {(['light', 'medium', 'deep'] as const).map((lvl) => {
                const labels = { light: 'Ligero (+1 idea)', medium: 'Moderado (+2 párrafos)', deep: 'Profundo (Exhaustivo)' };
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setExpandLevel(lvl);
                      handleRunAI('expand', summaryLevel, lvl);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      expandLevel === lvl
                        ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    {labels[lvl]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Contenido / Área de visualización */}
        <div className="p-6 min-h-[220px] max-h-[380px] overflow-y-auto text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium text-slate-500">
                Procesando localmente sin conexión a internet...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'keypoints' && keyPointsResult.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                    Ideas Principales Detectadas
                  </h4>
                  <ul className="space-y-2">
                    {keyPointsResult.map((point, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'highlight' && highlightWords.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Términos y Conceptos Relevantes
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {highlightWords.map((word, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-300/60 dark:border-amber-700/60"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
                    Pulsa &quot;Aplicar al documento&quot; para iluminar estos conceptos dentro de tu texto.
                  </p>
                </div>
              )}

              {generatedResult && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                    {activeTab === 'summarize' && 'Resumen Generado'}
                    {activeTab === 'expand' && 'Texto Detallado y Expandido'}
                    {activeTab === 'tone' && 'Texto Pulido y Mejorado'}
                  </h4>
                  <p className="whitespace-pre-line bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800">
                    {generatedResult}
                  </p>
                </div>
              )}

              {!generatedResult && keyPointsResult.length === 0 && highlightWords.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Sparkles className="w-8 h-8 text-indigo-400 mb-2 opacity-60" />
                  <p className="text-slate-500 text-sm">
                    Selecciona una acción arriba (Resumir, Detallar, Resaltar, Puntos Clave) para comenzar.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
          <div className="flex items-center space-x-2">
            {(generatedResult || keyPointsResult.length > 0) && (
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={handleApplyToDocument}
              disabled={!generatedResult && keyPointsResult.length === 0 && highlightWords.length === 0}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <span>Aplicar al documento</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
