import React, { useRef, useState, useEffect } from 'react';
import { Editor } from '@tiptap/react';
import {
  Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, CheckSquare,
  Heading1, Heading2, Heading3,
  Quote, Minus, Undo, Redo, Table,
  Link, Image, Sparkles, Highlighter,
  Subscript, Superscript, Code,
  ChevronDown, Eraser, Plus
} from 'lucide-react';

interface ToolbarProps {
  editor: Editor | null;
  onOpenAI?: () => void;
}

const FONTS = [
  { name: 'Plus Jakarta Sans', label: 'Plus Jakarta' },
  { name: 'Inter', label: 'Inter' },
  { name: 'Merriweather', label: 'Merriweather (Serif)' },
  { name: 'Lora', label: 'Lora (Editorial)' },
  { name: 'Playfair Display', label: 'Playfair (Elegante)' },
  { name: 'JetBrains Mono', label: 'JetBrains Mono (Código)' },
  { name: 'Dancing Script', label: 'Dancing Script (Manuscrita)' },
];

const FONT_SIZES = [
  '12px', '14px', '15px', '16px', '18px', '20px', '24px', '32px', '40px'
];

export const Toolbar: React.FC<ToolbarProps> = ({ editor, onOpenAI }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const customColorInputRef = useRef<HTMLInputElement>(null);
  const [currentFontSize, setCurrentFontSize] = useState('15px');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [showTableMenu, setShowTableMenu] = useState(false);
  const [customHighlights, setCustomHighlights] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('riteit_custom_highlights');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  // Estado para forzar re-render de la barra de herramientas cuando cambia la selección o los formatos en el editor
  const [, setSelectionTick] = useState(0);

  useEffect(() => {
    if (!editor) return;
    const updateHandler = () => {
      setSelectionTick((t) => (t + 1) % 10000);
    };

    editor.on('transaction', updateHandler);
    editor.on('selectionUpdate', updateHandler);

    return () => {
      editor.off('transaction', updateHandler);
      editor.off('selectionUpdate', updateHandler);
    };
  }, [editor]);

  useEffect(() => {
    const handleClickOutside = () => {
      setShowColorPicker(false);
      setShowHighlightPicker(false);
      setShowTableMenu(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL del enlace:', previousUrl);

    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        editor.chain().focus().setImage({ src }).run();
      };
      reader.readAsDataURL(file);
    }
  };

  const colors = [
    '#000000', '#334155', '#64748b', '#dc2626', '#ea580c', 
    '#ca8a04', '#16a34a', '#0284c7', '#4f46e5', '#9333ea', '#db2777'
  ];

  const highlightColors = [
    'transparent', '#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa', '#ddd6fe'
  ];

  const applyFontSize = (size: string) => {
    setCurrentFontSize(size);
    // TipTap inline font size trick via style or attribute
    editor.chain().focus().setMark('textStyle', { style: `font-size: ${size}` }).run();
  };

  // Si se vuelve a pulsar la alineación activa, la desactiva volviendo a la alineación por defecto
  const toggleAlign = (align: 'left' | 'center' | 'right' | 'justify') => {
    if (editor.isActive({ textAlign: align })) {
      editor.chain().focus().unsetTextAlign().run();
    } else {
      editor.chain().focus().setTextAlign(align).run();
    }
  };

  // Aplica el estilo al texto seleccionado o, si no hay selección, activa/desactiva para lo siguiente que se escriba sin afectar a la palabra previa
  const toggleFormat = (markType: 'bold' | 'italic' | 'underline' | 'strike' | 'code') => {
    const { empty } = editor.state.selection;
    if (empty) {
      if (editor.isActive(markType)) {
        editor.chain().focus().unsetMark(markType).run();
      } else {
        editor.chain().focus().setMark(markType).run();
      }
    } else {
      switch (markType) {
        case 'bold':
          editor.chain().focus().toggleBold().run();
          break;
        case 'italic':
          editor.chain().focus().toggleItalic().run();
          break;
        case 'underline':
          editor.chain().focus().toggleUnderline().run();
          break;
        case 'strike':
          editor.chain().focus().toggleStrike().run();
          break;
        case 'code':
          editor.chain().focus().toggleCode().run();
          break;
      }
    }
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar flex items-center gap-1 px-2 sm:px-3 py-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-all select-none shadow-xs whitespace-nowrap min-w-0">
      {/* Deshacer / Rehacer */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Deshacer (Ctrl+Z)"
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Rehacer (Ctrl+Y)"
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Selector de Fuente */}
      <div className="flex items-center pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <select
          value={editor.getAttributes('textStyle').fontFamily || 'Plus Jakarta Sans'}
          onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
          className="text-xs font-medium h-7 px-2 rounded-md bg-white dark:bg-slate-850 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-2xs"
        >
          {FONTS.map((font) => (
            <option key={font.name} value={font.name} className="dark:bg-slate-900 text-slate-800 dark:text-slate-100">
              {font.label}
            </option>
          ))}
        </select>
      </div>

      {/* Selector de Tamaño */}
      <div className="flex items-center pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <select
          value={
            editor.getAttributes('textStyle').style?.match(/font-size:\s*([^;]+)/)?.[1] ||
            currentFontSize
          }
          onChange={(e) => applyFontSize(e.target.value)}
          className="text-xs font-medium h-7 px-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-2xs"
        >
          {FONT_SIZES.map((size) => (
            <option key={size} value={size} className="dark:bg-slate-900">
              {size}
            </option>
          ))}
        </select>
      </div>

      {/* Estilos de encabezado */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('heading', { level: 1 })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Título Principal (H1)"
        >
          <Heading1 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('heading', { level: 2 })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Subtítulo (H2)"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('heading', { level: 3 })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Sección (H3)"
        >
          <Heading3 className="w-4 h-4" />
        </button>
      </div>

      {/* Formato de texto básico (B, I, U, S, Code) */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => toggleFormat('bold')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('bold')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold shadow-2xs'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Negrita (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat('italic')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('italic')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold shadow-2xs'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Cursiva (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat('underline')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('underline')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-semibold shadow-2xs'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Subrayado (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat('strike')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('strike')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 shadow-2xs'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Tachado"
        >
          <Strikethrough className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat('code')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('code')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 font-mono shadow-2xs'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Código en línea"
        >
          <Code className="w-4 h-4" />
        </button>
      </div>

      {/* Selector de Color y Resaltador */}
      <div className="flex items-center space-x-1 pr-1.5 border-r border-slate-200 dark:border-slate-800 relative">
        <div className="relative">
          {(() => {
            const activeColor = editor.getAttributes('textStyle').color;
            const hasCustomColor = !!activeColor && activeColor !== '#000000' && activeColor !== 'inherit';
            return (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowColorPicker(!showColorPicker);
                  setShowHighlightPicker(false);
                }}
                className={`flex items-center space-x-0.5 p-1.5 rounded-md transition-colors ${
                  hasCustomColor
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 font-medium'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
                title={`Color del texto ${activeColor ? `(${activeColor})` : ''}`}
              >
                <span
                  className="font-bold border-b-[3px] px-0.5 leading-none"
                  style={{ borderBottomColor: activeColor || 'currentColor' }}
                >
                  A
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            );
          })()}

          {showColorPicker && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 mt-1 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown flex gap-1 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    editor.chain().focus().setColor(c).run();
                    setShowColorPicker(false);
                  }}
                  className={`w-5 h-5 rounded-full border border-slate-200 dark:border-slate-700 transition-transform hover:scale-125 ${
                    editor.isActive('textStyle', { color: c }) ? 'ring-2 ring-indigo-500 scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          {(() => {
            const isHighlighted = editor.isActive('highlight');
            const activeHighlightColor = editor.getAttributes('highlight').color;
            return (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHighlightPicker(!showHighlightPicker);
                  setShowColorPicker(false);
                }}
                className={`flex items-center space-x-0.5 p-1.5 rounded-md transition-colors ${
                  isHighlighted
                    ? 'bg-amber-100/70 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
                title="Color de resaltado"
              >
                <Highlighter
                  className="w-4 h-4"
                  style={{ color: activeHighlightColor || (isHighlighted ? '#eab308' : 'currentColor') }}
                />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            );
          })()}

          {showHighlightPicker && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 mt-1 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-dropdown z-50 animate-in fade-in zoom-in-95 duration-100 min-w-[210px]"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5 px-0.5">
                Colores estándar
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {highlightColors.map((hc) => (
                  <button
                    key={hc}
                    type="button"
                    onClick={() => {
                      if (hc === 'transparent') {
                        editor.chain().focus().unsetHighlight().run();
                      } else {
                        editor.chain().focus().setHighlight({ color: hc }).run();
                      }
                      setShowHighlightPicker(false);
                    }}
                    className={`w-6 h-6 rounded-full border transition-transform hover:scale-115 relative flex items-center justify-center ${
                      editor.isActive('highlight', { color: hc })
                        ? 'border-indigo-600 ring-2 ring-indigo-500/40 scale-105'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                    style={{ backgroundColor: hc === 'transparent' ? '#ffffff' : hc }}
                    title={hc === 'transparent' ? 'Sin resaltado' : hc}
                  >
                    {hc === 'transparent' && <span className="text-[10px] text-rose-500 font-bold">✕</span>}
                  </button>
                ))}
              </div>

              {/* Colores personalizados guardados */}
              {customHighlights.length > 0 && (
                <>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5 px-0.5">
                    Personalizados
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {customHighlights.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().setHighlight({ color }).run();
                          setShowHighlightPicker(false);
                        }}
                        className={`w-6 h-6 rounded-full border transition-transform hover:scale-115 relative ${
                          editor.isActive('highlight', { color })
                            ? 'border-indigo-600 ring-2 ring-indigo-500/40 scale-105'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </>
              )}

              <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />

              {/* Botón para añadir color personalizado con selector nativo */}
              <button
                type="button"
                onClick={() => customColorInputRef.current?.click()}
                className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors active:scale-95"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-500" />
                <span>Añadir color personalizado</span>
              </button>
              <input
                ref={customColorInputRef}
                type="color"
                defaultValue="#ffdf7e"
                className="sr-only"
                onChange={(e) => {
                  const newColor = e.target.value;
                  if (newColor) {
                    editor.chain().focus().setHighlight({ color: newColor }).run();
                    if (!customHighlights.includes(newColor)) {
                      const updated = [newColor, ...customHighlights].slice(0, 10);
                      setCustomHighlights(updated);
                      try {
                        localStorage.setItem('riteit_custom_highlights', JSON.stringify(updated));
                      } catch (err) {
                        console.error('Error saving custom highlights:', err);
                      }
                    }
                    setShowHighlightPicker(false);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Alineaciones */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => toggleAlign('left')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive({ textAlign: 'left' })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Alinear a la izquierda"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleAlign('center')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive({ textAlign: 'center' })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Centrar"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleAlign('right')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive({ textAlign: 'right' })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Alinear a la derecha"
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => toggleAlign('justify')}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive({ textAlign: 'justify' })
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Justificar"
        >
          <AlignJustify className="w-4 h-4" />
        </button>
      </div>

      {/* Listas y tareas */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('bulletList')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Lista con viñetas"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('orderedList')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Lista numerada"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('taskList')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Lista de tareas (Checklist)"
        >
          <CheckSquare className="w-4 h-4" />
        </button>
      </div>

      {/* Inserciones: Cita, Separador, Enlace, Imagen, Tabla */}
      <div className="flex items-center space-x-0.5 pr-1.5 border-r border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('blockquote')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Cita textual"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          title="Línea divisoria horizontal"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={setLink}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('link')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Insertar/editar enlace (Ctrl+K)"
        >
          <Link className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          title="Insertar imagen"
        >
          <Image className="w-4 h-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />

        {/* Menú de Tablas */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTableMenu(!showTableMenu);
            }}
            className={`p-1.5 rounded-md flex items-center space-x-0.5 transition-colors ${
              editor.isActive('table')
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
            title="Herramientas de Tabla"
          >
            <Table className="w-4 h-4" />
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showTableMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-1 py-1 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-dropdown text-xs z-50 animate-in fade-in"
            >
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
                  setShowTableMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                + Insertar tabla (3x3)
              </button>
              <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().addRowAfter().run();
                  setShowTableMenu(false);
                }}
                disabled={!editor.can().addRowAfter()}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200"
              >
                Añadir fila abajo
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().addColumnAfter().run();
                  setShowTableMenu(false);
                }}
                disabled={!editor.can().addColumnAfter()}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200"
              >
                Añadir columna a la derecha
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().deleteRow().run();
                  setShowTableMenu(false);
                }}
                disabled={!editor.can().deleteRow()}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-rose-600 dark:text-rose-400"
              >
                Eliminar fila
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().deleteColumn().run();
                  setShowTableMenu(false);
                }}
                disabled={!editor.can().deleteColumn()}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-rose-600 dark:text-rose-400"
              >
                Eliminar columna
              </button>
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().deleteTable().run();
                  setShowTableMenu(false);
                }}
                disabled={!editor.can().deleteTable()}
                className="w-full text-left px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-medium"
              >
                Eliminar tabla entera
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Subíndice / Superíndice */}
      <div className="flex items-center space-x-0.5">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('subscript')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Subíndice (x₂)"
        >
          <Subscript className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          className={`p-1.5 rounded-md transition-colors ${
            editor.isActive('superscript')
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
          title="Superíndice (x²)"
        >
          <Superscript className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          title="Limpiar formato"
        >
          <Eraser className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {/* Botón Asistente IA Offline */}
      {onOpenAI && (
        <div className="flex items-center pl-1 border-l border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onOpenAI}
            className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 animate-in fade-in"
            title="Abrir Asistente IA (100% Offline: Resumir, Detallar, Resaltar)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tracking-wide">Asistente IA</span>
          </button>
        </div>
      )}
    </div>
  );
};
