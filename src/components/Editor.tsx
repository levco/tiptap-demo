'use client'

import { useEditor, EditorContent, JSONContent } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Typography from '@tiptap/extension-typography'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import CodeBlock from '@tiptap/extension-code-block'
import { Button } from '@/components/ui/button'

interface EditorProps {
  content?: JSONContent // JSON content from TipTap
  onChange?: (content: JSONContent) => void
}

export default function Editor({ content = {}, onChange }: EditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false, // Disable default codeBlock to use our custom one
      }),
      CodeBlock,
      Typography,
      TextStyle,
      Color,
      Placeholder.configure({
        placeholder: 'Start writing...',
        emptyEditorClass: 'cursor-text text-gray-400 before:content-[attr(data-placeholder)] before:absolute before:opacity-50',
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-neutral dark:prose-invert max-w-none focus:outline-none px-8 py-8 min-h-[500px]',
      },
    },
  })

  return (
    <div className="relative">
      <EditorContent editor={editor} />
      
      {editor && (
        <BubbleMenu
          editor={editor}
          className="flex items-center space-x-1 bg-background border border-border rounded-md shadow-lg p-2"
        >
          <Button
            variant={editor.isActive('bold') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className="h-8 w-8 p-0"
          >
            B
          </Button>
          <Button
            variant={editor.isActive('italic') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className="h-8 w-8 p-0 italic"
          >
            I
          </Button>
          <Button
            variant={editor.isActive('heading', { level: 1 }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className="h-8 px-2"
          >
            H1
          </Button>
          <Button
            variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className="h-8 px-2"
          >
            H2
          </Button>
          <Button
            variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className="h-8 px-2"
          >
            • List
          </Button>
          <Button
            variant={editor.isActive('codeBlock') ? 'default' : 'ghost'}
            size="sm"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className="h-8 px-2"
          >
            {'</>'}
          </Button>
        </BubbleMenu>
      )}
    </div>
  )
}