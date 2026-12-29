import { useCallback, useMemo, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { createEditor, Descendant, BaseEditor, Editor, Element as SlateElement, Transforms } from 'slate';
import { withHistory, HistoryEditor } from 'slate-history';
import {
  Slate,
  Editable,
  withReact,
  ReactEditor,
  useSlate,
  type RenderElementProps,
  type RenderLeafProps,
} from 'slate-react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Eraser,
  type LucideIcon,
} from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';
import { parseEditorContent, serializeEditorContent } from './content';

type BlockType =
  | 'paragraph'
  | 'heading-one'
  | 'heading-two'
  | 'heading-three'
  | 'block-quote'
  | 'code-block'
  | 'bulleted-list'
  | 'numbered-list'
  | 'list-item';

type Align = 'left' | 'center' | 'right' | 'justify';

type MarkFormat = 'bold' | 'italic' | 'underline' | 'strikethrough' | 'code';

type CustomElement = {
  type: BlockType;
  align?: Align;
  children: Descendant[];
};

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

type CustomEditor = BaseEditor & ReactEditor & HistoryEditor;

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}

const LIST_TYPES: BlockType[] = ['numbered-list', 'bulleted-list'];

const MARK_HOTKEYS: Record<string, MarkFormat> = {
  b: 'bold',
  i: 'italic',
  u: 'underline',
  '`': 'code',
};

const MARK_FORMATS: MarkFormat[] = ['bold', 'italic', 'underline', 'strikethrough', 'code'];

const defaultInitialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: 'Start editing your page content here...' }],
  },
];

const loadInitialValue = (): Descendant[] => {
  const savedContent = localStorage.getItem('content');
  try {
    const parsedContent = savedContent ? JSON.parse(savedContent) : null;
    return Array.isArray(parsedContent) && parsedContent.length > 0
      ? parsedContent
      : defaultInitialValue;
  } catch {
    return defaultInitialValue;
  }
};

const isBlockOfType = (format: BlockType | Align, key: 'type' | 'align') => (n: unknown) =>
  SlateElement.isElement(n) && n[key] === format;

const isBlockActive = (editor: CustomEditor, format: BlockType) => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Editor.nodes(editor, {
    at: Editor.unhangRange(editor, selection),
    match: isBlockOfType(format, 'type'),
  });
  return !!match;
};

const getCurrentAlign = (editor: CustomEditor): Align => {
  const { selection } = editor;
  if (!selection) return 'left';

  const [match] = Editor.nodes(editor, {
    at: Editor.unhangRange(editor, selection),
    match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) && !LIST_TYPES.includes(n.type),
    mode: 'lowest',
  });
  if (!match) return 'left';

  const node = match[0] as SlateElement;
  return node.align ?? 'left';
};

const isMarkActive = (editor: CustomEditor, format: MarkFormat) =>
  Editor.marks(editor)?.[format] === true;

const toggleMark = (editor: CustomEditor, format: MarkFormat) => {
  if (isMarkActive(editor, format)) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const clearMarks = (editor: CustomEditor) => {
  MARK_FORMATS.forEach(format => Editor.removeMark(editor, format));
};

const toggleBlock = (editor: CustomEditor, format: BlockType) => {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);

  // Lepas dulu list yang bersinggungan dengan seleksi, supaya bisa pindah tipe blok.
  Transforms.unwrapNodes(editor, {
    match: n => SlateElement.isElement(n) && LIST_TYPES.includes(n.type),
    split: true,
  });

  let newType: BlockType;
  if (isActive) {
    newType = 'paragraph';
  } else if (isList) {
    newType = 'list-item';
  } else {
    newType = format;
  }

  Transforms.setNodes<SlateElement>(
    editor,
    { type: newType },
    { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }
  );

  if (!isActive && isList) {
    Transforms.wrapNodes(editor, { type: format, children: [] });
  }
};

const toggleAlign = (editor: CustomEditor, align: Align) => {
  Transforms.setNodes<SlateElement>(
    editor,
    { align },
    {
      match: n =>
        SlateElement.isElement(n) && Editor.isBlock(editor, n) && !LIST_TYPES.includes(n.type),
    }
  );
};

const Divider = () => <div className="w-px h-6 bg-gray-200 dark:bg-white/10 mx-2" />;

interface ToolbarButtonProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onAction: () => void;
}

const ToolbarButton = ({ icon: Icon, label, active = false, disabled = false, onAction }: ToolbarButtonProps) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    disabled={disabled}
    onMouseDown={e => {
      // Cegah editor kehilangan fokus/seleksi saat tombol diklik.
      e.preventDefault();
      onAction();
    }}
    className={`p-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
      active ? 'bg-gray-200 dark:bg-white/10' : 'hover:bg-gray-100 dark:hover:bg-white/10'
    }`}
  >
    <Icon className="w-5 h-5" />
  </button>
);

const EditorToolbar = () => {
  const editor = useSlate();
  const currentAlign = getCurrentAlign(editor);
  const canUndo = editor.history.undos.length > 0;
  const canRedo = editor.history.redos.length > 0;

  return (
    <div role="toolbar" aria-label="Editor toolbar" className="flex flex-wrap items-center gap-1">
      <ToolbarButton
        icon={Undo2}
        label="Undo (Ctrl+Z)"
        disabled={!canUndo}
        onAction={() => HistoryEditor.undo(editor)}
      />
      <ToolbarButton
        icon={Redo2}
        label="Redo (Ctrl+Y)"
        disabled={!canRedo}
        onAction={() => HistoryEditor.redo(editor)}
      />

      <Divider />

      <ToolbarButton
        icon={Bold}
        label="Bold (Ctrl+B)"
        active={isMarkActive(editor, 'bold')}
        onAction={() => toggleMark(editor, 'bold')}
      />
      <ToolbarButton
        icon={Italic}
        label="Italic (Ctrl+I)"
        active={isMarkActive(editor, 'italic')}
        onAction={() => toggleMark(editor, 'italic')}
      />
      <ToolbarButton
        icon={Underline}
        label="Underline (Ctrl+U)"
        active={isMarkActive(editor, 'underline')}
        onAction={() => toggleMark(editor, 'underline')}
      />
      <ToolbarButton
        icon={Strikethrough}
        label="Strikethrough"
        active={isMarkActive(editor, 'strikethrough')}
        onAction={() => toggleMark(editor, 'strikethrough')}
      />
      <ToolbarButton
        icon={Code}
        label="Inline code (Ctrl+`)"
        active={isMarkActive(editor, 'code')}
        onAction={() => toggleMark(editor, 'code')}
      />
      <ToolbarButton
        icon={Eraser}
        label="Clear formatting"
        onAction={() => clearMarks(editor)}
      />

      <Divider />

      <ToolbarButton
        icon={Heading1}
        label="Heading 1"
        active={isBlockActive(editor, 'heading-one')}
        onAction={() => toggleBlock(editor, 'heading-one')}
      />
      <ToolbarButton
        icon={Heading2}
        label="Heading 2"
        active={isBlockActive(editor, 'heading-two')}
        onAction={() => toggleBlock(editor, 'heading-two')}
      />
      <ToolbarButton
        icon={Heading3}
        label="Heading 3"
        active={isBlockActive(editor, 'heading-three')}
        onAction={() => toggleBlock(editor, 'heading-three')}
      />
      <ToolbarButton
        icon={Quote}
        label="Block quote"
        active={isBlockActive(editor, 'block-quote')}
        onAction={() => toggleBlock(editor, 'block-quote')}
      />
      <ToolbarButton
        icon={Code2}
        label="Code block"
        active={isBlockActive(editor, 'code-block')}
        onAction={() => toggleBlock(editor, 'code-block')}
      />

      <Divider />

      <ToolbarButton
        icon={List}
        label="Bulleted list"
        active={isBlockActive(editor, 'bulleted-list')}
        onAction={() => toggleBlock(editor, 'bulleted-list')}
      />
      <ToolbarButton
        icon={ListOrdered}
        label="Numbered list"
        active={isBlockActive(editor, 'numbered-list')}
        onAction={() => toggleBlock(editor, 'numbered-list')}
      />

      <Divider />

      <ToolbarButton
        icon={AlignLeft}
        label="Align left"
        active={currentAlign === 'left'}
        onAction={() => toggleAlign(editor, 'left')}
      />
      <ToolbarButton
        icon={AlignCenter}
        label="Align center"
        active={currentAlign === 'center'}
        onAction={() => toggleAlign(editor, 'center')}
      />
      <ToolbarButton
        icon={AlignRight}
        label="Align right"
        active={currentAlign === 'right'}
        onAction={() => toggleAlign(editor, 'right')}
      />
      <ToolbarButton
        icon={AlignJustify}
        label="Justify"
        active={currentAlign === 'justify'}
        onAction={() => toggleAlign(editor, 'justify')}
      />
    </div>
  );
};

export interface AppEditorProps {
  /** Isi awal, hasil `onChange` sebelumnya. Tanpa ini, isinya disimpan sendiri di `localStorage`. */
  value?: string;
  /** Menerima isi dokumen dalam bentuk teks JSON, atau `""` jika kosong. */
  onChange?: (value: string) => void;
  /** Hanya menampilkan isinya, tanpa toolbar dan bingkai. Default: `false`. */
  isReadOnly?: boolean;
  /** Nama area tulis untuk pembaca layar. */
  ariaLabel?: string;
}

/**
 * Organism: editor teks berformat. Isinya disimpan sebagai JSON, bukan HTML, supaya aman ditampilkan kembali.
 * `value` hanya dibaca saat pertama kali tampil.
 */
const AppEditor = ({ value, onChange, isReadOnly = false, ariaLabel }: AppEditorProps) => {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);
  const isInForm = value !== undefined;
  const [initialValue] = useState<Descendant[]>(() => (isInForm ? parseEditorContent(value) : loadInitialValue()));

  const renderElement = useCallback((props: RenderElementProps) => {
    const { element, attributes, children } = props;
    const style: CSSProperties = { textAlign: element.align ?? 'left' };

    switch (element.type) {
      case 'heading-one':
        return <h1 {...attributes} className="text-4xl font-bold mb-4" style={style}>{children}</h1>;
      case 'heading-two':
        return <h2 {...attributes} className="text-2xl font-bold mb-3" style={style}>{children}</h2>;
      case 'heading-three':
        return <h3 {...attributes} className="text-xl font-bold mb-2" style={style}>{children}</h3>;
      case 'block-quote':
        return (
          <blockquote {...attributes} className="border-l-4 border-gray-300 dark:border-white/20 pl-4 italic text-gray-600 dark:text-gray-400 mb-4" style={style}>
            {children}
          </blockquote>
        );
      case 'code-block':
        return (
          <pre {...attributes} className="bg-gray-100 dark:bg-white/10 rounded-lg p-4 mb-4 overflow-x-auto font-mono text-sm">
            {children}
          </pre>
        );
      case 'bulleted-list':
        return <ul {...attributes} className="list-disc pl-6 mb-4">{children}</ul>;
      case 'numbered-list':
        return <ol {...attributes} className="list-decimal pl-6 mb-4">{children}</ol>;
      case 'list-item':
        return <li {...attributes} style={style}>{children}</li>;
      default:
        return <p {...attributes} className="mb-4" style={style}>{children}</p>;
    }
  }, []);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    const { attributes, children, leaf } = props;
    let node: ReactNode = children;

    if (leaf.bold) {
      node = <strong>{node}</strong>;
    }
    if (leaf.code) {
      node = <code className="bg-gray-100 dark:bg-white/10 rounded px-1 py-0.5 font-mono text-sm">{node}</code>;
    }
    if (leaf.italic) {
      node = <em>{node}</em>;
    }
    if (leaf.underline) {
      node = <u>{node}</u>;
    }
    if (leaf.strikethrough) {
      node = <s>{node}</s>;
    }

    return <span {...attributes}>{node}</span>;
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (!(event.ctrlKey || event.metaKey)) return;

    const key = event.key.toLowerCase();

    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) {
        HistoryEditor.redo(editor);
      } else {
        HistoryEditor.undo(editor);
      }
      return;
    }

    if (key === 'y') {
      event.preventDefault();
      HistoryEditor.redo(editor);
      return;
    }

    const mark = MARK_HOTKEYS[key];
    if (mark) {
      event.preventDefault();
      toggleMark(editor, mark);
    }
  }, [editor]);

  return (
    <ErrorBoundary>
      <div className={isReadOnly ? '' : `w-full border border-gray-200 dark:border-white/10 rounded-lg ${isInForm ? 'p-4' : 'p-6'}`}>
        <Slate
          editor={editor}
          initialValue={initialValue}
          onChange={newValue => {
            // Hanya simpan saat isi dokumen berubah, bukan saat kursor/seleksi berpindah.
            const isContentChange = editor.operations.some(op => op.type !== 'set_selection');
            if (!isContentChange) return;
            if (isInForm) {
              onChange?.(serializeEditorContent(newValue));
            } else {
              localStorage.setItem('content', JSON.stringify(newValue));
            }
          }}
        >
          {!isReadOnly && (
            <div className="border-b border-gray-200 dark:border-white/10 pb-4 mb-4">
              <EditorToolbar />
            </div>
          )}
          <Editable
            readOnly={isReadOnly}
            aria-label={ariaLabel}
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            onKeyDown={handleKeyDown}
            placeholder={isReadOnly ? undefined : 'Start typing...'}
            className={`${isReadOnly ? '' : isInForm ? 'min-h-40' : 'min-h-[500px]'} focus:outline-none prose max-w-none`}
          />
        </Slate>
      </div>
    </ErrorBoundary>
  );
};

export default AppEditor;
