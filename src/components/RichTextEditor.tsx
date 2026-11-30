import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-amber-900/25 bg-[#fdf8ee] dark:border-amber-500/25 dark:bg-[#1c130c]">
      <div className="flex gap-1 border-b border-amber-900/15 bg-amber-900/5 px-2.5 py-1.5 dark:border-amber-500/15">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-label="Жирний текст"
          className={`cursor-pointer rounded p-1.5 ${
            editor.isActive('bold') ? 'bg-amber-700 text-white' : 'hover:bg-amber-900/10'
          }`}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Курсив"
          className={`cursor-pointer rounded p-1.5 ${
            editor.isActive('italic') ? 'bg-amber-700 text-white' : 'hover:bg-amber-900/10'
          }`}
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Маркований список"
          className={`cursor-pointer rounded p-1.5 ${
            editor.isActive('bulletList') ? 'bg-amber-700 text-white' : 'hover:bg-amber-900/10'
          }`}
        >
          <List className="h-3.5 w-3.5" />
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-3.5 text-sm outline-none [&_.ProseMirror]:min-h-24 [&_.ProseMirror]:outline-none"
      />
    </div>
  );
}