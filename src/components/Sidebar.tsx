import React, { useState, useEffect, useRef } from 'react';
import type { DocItem } from '../utils/storage';
import {
  FileText, Plus, Trash2, Search, Star,
  Copy, Clock, X, Upload, AlertTriangle
} from 'lucide-react';
import { RITEIT_LOGO } from '../assets/logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  docs: DocItem[];
  currentDocId: string;
  onSelectDoc: (id: string) => void;
  onCreateDoc: () => void;
  onDeleteDoc: (id: string) => void;
  onDuplicateDoc: (doc: DocItem) => void;
  onToggleFavorite: (id: string) => void;
  onImportDocument?: (file: File) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  docs,
  currentDocId,
  onSelectDoc,
  onCreateDoc,
  onDeleteDoc,
  onDuplicateDoc,
  onToggleFavorite,
  onImportDocument
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [docToDelete, setDocToDelete] = useState<DocItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredDocs = docs
    .filter((d) => {
      if (filter === 'favorites' && !d.favorite) return false;
      return d.title.toLowerCase().includes(search.toLowerCase());
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffHours < 1) return 'Hace un momento';
    if (diffHours < 24) return `Hoy, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Slide-out Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 flex flex-col transition-transform duration-300 ease-out shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white flex items-center justify-center shadow-md border border-slate-200/60 dark:border-slate-800">
              <img src={RITEIT_LOGO} alt="RiteIt Logo" className="w-full h-full object-contain p-0.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Mis Documentos</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{docs.length} guardados localmente</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Button: Nuevo Doc & Importar Archivo */}
        <div className="p-3 space-y-2">
          <button
            onClick={() => {
              onCreateDoc();
              onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-sm hover:shadow transition-all duration-150 active:scale-[0.99] text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Crear documento en blanco</span>
          </button>

          {onImportDocument && (
            <>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-medium rounded-xl border border-slate-200/80 dark:border-slate-700 transition-all duration-150 active:scale-[0.99] text-xs"
              >
                <Upload className="w-3.5 h-3.5 text-indigo-500" />
                <span>Abrir Word / Google Docs (incluso protegidos)...</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,.html,.htm,.txt,.md,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportDocument(file);
                    onClose();
                    e.target.value = '';
                  }
                }}
              />
            </>
          )}
        </div>

        {/* Search & Filter */}
        <div className="px-3 pb-2 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar documentos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex space-x-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 py-1 rounded-md font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Todos ({docs.length})
            </button>
            <button
              onClick={() => setFilter('favorites')}
              className={`flex-1 py-1 rounded-md font-medium transition-colors flex items-center justify-center space-x-1 ${
                filter === 'favorites'
                  ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Favoritos</span>
            </button>
          </div>
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
          {filteredDocs.length === 0 ? (
            <div className="text-center py-10 px-4 text-slate-400 text-xs">
              No se encontraron documentos.
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isSelected = doc.id === currentDocId;
              return (
                <div
                  key={doc.id}
                  onClick={() => {
                    onSelectDoc(doc.id);
                    onClose();
                  }}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                    <FileText className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    <div className="truncate">
                      <div className="text-xs font-semibold truncate leading-snug">
                        {doc.title || 'Documento sin título'}
                      </div>
                      <div className="flex items-center space-x-1 text-[10px] text-slate-400 dark:text-slate-500">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{formatDate(doc.updatedAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions on hover */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center space-x-0.5 opacity-80 group-hover:opacity-100 transition-opacity"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(doc.id)}
                      className="p-1 rounded text-slate-400 hover:text-amber-500 transition-colors"
                      title={doc.favorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
                    >
                      <Star className={`w-3.5 h-3.5 ${doc.favorite ? 'text-amber-500 fill-amber-500' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateDoc(doc)}
                      className="p-1 rounded text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      title="Duplicar documento"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Eliminar documento"
                      data-testid={`delete-doc-${doc.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDocToDelete(doc);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      title="Eliminar documento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
            <span>Almacenamiento Local (Offline)</span>
          </span>
        </div>
      </aside>

      {/* Notificación / Modal personalizada de confirmación de borrado */}
      {docToDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setDocToDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 overflow-hidden animate-in zoom-in-95 duration-200"
            role="dialog"
            aria-modal="true"
          >
            {/* Header / Icon */}
            <div className="flex items-start space-x-3.5 mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/60 dark:border-rose-800/50 flex items-center justify-center flex-shrink-0 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  ¿Eliminar este documento?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate font-medium">
                  "{docToDelete.title || 'Documento sin título'}"
                </p>
              </div>
            </div>

            {/* Body notification text */}
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-5 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              Esta acción no se puede deshacer. El documento será eliminado de forma permanente de tu almacenamiento local.
            </p>

            {/* Action buttons */}
            <div className="flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (docToDelete) {
                    onDeleteDoc(docToDelete.id);
                    setDocToDelete(null);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.98] rounded-xl shadow-sm hover:shadow transition-all flex items-center space-x-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sí, borrar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
