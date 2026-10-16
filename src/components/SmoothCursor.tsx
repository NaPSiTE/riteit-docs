import React, { useEffect, useState, useRef } from 'react';
import { Editor } from '@tiptap/react';

interface SmoothCursorProps {
  editor: Editor | null;
}

export const SmoothCursor: React.FC<SmoothCursorProps> = ({ editor }) => {
  const [cursorPos, setCursorPos] = useState<{
    left: number;
    top: number;
    height: number;
    visible: boolean;
  }>({ left: 0, top: 0, height: 20, visible: false });

  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (!editor) return;

    const updateCursor = () => {
      if (!editor.view || !editor.view.dom) {
        setCursorPos((prev) => ({ ...prev, visible: false }));
        return;
      }

      // Check if editor has focus and valid selection
      const isFocused = editor.view.hasFocus();
      isFocusedRef.current = isFocused;

      if (!isFocused) {
        setCursorPos((prev) => ({ ...prev, visible: false }));
        return;
      }

      const { state } = editor;
      const { selection } = state;

      // Only show when selection is collapsed (cursor, not range highlight)
      if (!selection.empty) {
        setCursorPos((prev) => ({ ...prev, visible: false }));
        return;
      }

      try {
        const coords = editor.view.coordsAtPos(selection.from);
        const editorContainer = editor.view.dom.closest('.page-container');
        
        if (coords && editorContainer) {
          const containerRect = editorContainer.getBoundingClientRect();
          const left = coords.left - containerRect.left;
          const top = coords.top - containerRect.top;
          const height = Math.max(16, coords.bottom - coords.top);

          setCursorPos({
            left,
            top,
            height,
            visible: true,
          });
        } else {
          setCursorPos((prev) => ({ ...prev, visible: false }));
        }
      } catch {
        setCursorPos((prev) => ({ ...prev, visible: false }));
      }
    };

    editor.on('transaction', updateCursor);
    editor.on('selectionUpdate', updateCursor);
    editor.on('focus', updateCursor);
    editor.on('blur', () => setCursorPos((prev) => ({ ...prev, visible: false })));

    // Window resize / scroll updates
    window.addEventListener('resize', updateCursor);
    window.addEventListener('scroll', updateCursor, true);

    // Initial check
    updateCursor();

    return () => {
      editor.off('transaction', updateCursor);
      editor.off('selectionUpdate', updateCursor);
      editor.off('focus', updateCursor);
      editor.off('blur', () => {});
      window.removeEventListener('resize', updateCursor);
      window.removeEventListener('scroll', updateCursor, true);
    };
  }, [editor]);

  if (!cursorPos.visible) return null;

  return (
    <div
      className="smooth-caret-indicator"
      style={{
        transform: `translate3d(${cursorPos.left}px, ${cursorPos.top}px, 0)`,
        height: `${cursorPos.height}px`,
      }}
    >
      <div className="smooth-caret-bar" />
    </div>
  );
};
