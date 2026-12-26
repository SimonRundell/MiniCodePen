/**
 * EditorPanel
 *
 * A single resizable Monaco code editor pane.  Consists of a coloured header
 * bar with the language label, an Undo button and a Copy button, followed by
 * a full-height Monaco editor instance with syntax highlighting and
 * IntelliSense for the panel's language.
 *
 * Undo/redo is delegated entirely to Monaco's own model history (Ctrl+Z
 * inside the editor already works natively); the header Undo button
 * triggers the same 'undo' command on the underlying editor instance.
 *
 * @param {Object}   props
 * @param {string}   props.label    - Editor label shown in the header ("HTML" | "CSS" | "JS").
 * @param {string}   props.value    - Current editor content (controlled).
 * @param {Function} props.onChange - Called with the new string on every keystroke.
 *
 * @license CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/
 */

import { useState, useCallback, useRef } from 'react';
import Editor from '@monaco-editor/react';

/** Accent colours per language – used for the left border stripe. */
const ACCENT = { HTML: '#e5534b', CSS: '#3b82f6', JS: '#f59e0b' };

/** Monaco language id per panel label. */
const MONACO_LANGUAGE = { HTML: 'html', CSS: 'css', JS: 'javascript' };

export default function EditorPanel({ label, value, onChange }) {
  const [copied, setCopied] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const editorRef = useRef(null);

  /** Copy current editor content to clipboard and flash the button. */
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [value]);

  /** Trigger Monaco's native undo on the underlying editor instance. */
  const handleUndo = useCallback(() => {
    editorRef.current?.trigger('toolbar', 'undo', null);
  }, []);

  /**
   * Stores the editor instance and keeps the Undo button's enabled state in
   * sync with Monaco's own undo stack by polling its model version id.
   * @param {import('monaco-editor').editor.IStandaloneCodeEditor} editor
   */
  const handleMount = useCallback((editor) => {
    editorRef.current = editor;
    const model = editor.getModel();
    const initialVersion = model.getAlternativeVersionId();

    model.onDidChangeContent(() => {
      setCanUndo(model.getAlternativeVersionId() !== initialVersion);
    });
  }, []);

  const accent = ACCENT[label] ?? '#64748b';

  return (
    <div className="editor-panel">
      <div className="editor-panel-header" style={{ borderLeftColor: accent }}>
        <span className="editor-panel-label" style={{ color: accent }}>
          {label}
        </span>
        <div className="editor-panel-actions">
          <button
            className={`ep-btn${canUndo ? '' : ' ep-btn--disabled'}`}
            onClick={handleUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label={`Undo last ${label} change`}
          >
            ↩ Undo
          </button>
          <button
            className={`ep-btn${copied ? ' ep-btn--copied' : ''}`}
            onClick={handleCopy}
            title="Copy to clipboard"
            aria-label={`Copy ${label} code`}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="editor-monaco-wrap">
        <Editor
          language={MONACO_LANGUAGE[label]}
          value={value}
          onChange={(newValue) => onChange(newValue ?? '')}
          onMount={handleMount}
          theme="vs-dark"
          options={{
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: 13,
            lineHeight: 1.65,
            minimap: { enabled: false },
            tabSize: 2,
            insertSpaces: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            wordWrap: 'off',
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
          }}
        />
      </div>
    </div>
  );
}
