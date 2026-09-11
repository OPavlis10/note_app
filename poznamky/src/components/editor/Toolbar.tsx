import { useEditorState, type Editor } from '@tiptap/react'
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Underline,
} from 'lucide-react'
import type React from 'react'
import { IconButton } from '../ui/IconButton'

interface ToolbarProps {
  editor: Editor
  onLink: () => void
}

/** Panel formátování. Aktivní stav se čte přes useEditorState, aby se překresloval jen panel. */
export function Toolbar({ editor, onLink }: ToolbarProps) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h1: e.isActive('heading', { level: 1 }),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      taskList: e.isActive('taskList'),
      blockquote: e.isActive('blockquote'),
      codeBlock: e.isActive('codeBlock'),
      link: e.isActive('link'),
    }),
  })

  const run = (fn: (chain: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => () =>
    fn(editor.chain().focus()).run()

  const Sep = () => <span className="mx-1 h-4 w-px bg-line" aria-hidden />

  // Tlačítka nesmí editoru sebrat fokus, jinak by se ztratil výběr a uložené značky
  const keepFocus = (e: React.MouseEvent) => e.preventDefault()

  return (
    <div role="toolbar" aria-label="Formátování" className="flex flex-wrap items-center gap-0.5" onMouseDown={keepFocus}>
      <IconButton size="sm" label="Nadpis 1" active={s.h1} onClick={run((c) => c.toggleHeading({ level: 1 }))}>
        <Heading1 className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Nadpis 2" active={s.h2} onClick={run((c) => c.toggleHeading({ level: 2 }))}>
        <Heading2 className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Nadpis 3" active={s.h3} onClick={run((c) => c.toggleHeading({ level: 3 }))}>
        <Heading3 className="h-4 w-4" />
      </IconButton>
      <Sep />
      <IconButton size="sm" label="Tučné (Ctrl+B)" active={s.bold} onClick={run((c) => c.toggleBold())}>
        <Bold className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Kurzíva (Ctrl+I)" active={s.italic} onClick={run((c) => c.toggleItalic())}>
        <Italic className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Podtržení (Ctrl+U)" active={s.underline} onClick={run((c) => c.toggleUnderline())}>
        <Underline className="h-4 w-4" />
      </IconButton>
      <Sep />
      <IconButton size="sm" label="Odrážkový seznam" active={s.bulletList} onClick={run((c) => c.toggleBulletList())}>
        <List className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Číslovaný seznam" active={s.orderedList} onClick={run((c) => c.toggleOrderedList())}>
        <ListOrdered className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Zaškrtávací seznam" active={s.taskList} onClick={run((c) => c.toggleTaskList())}>
        <ListChecks className="h-4 w-4" />
      </IconButton>
      <Sep />
      <IconButton size="sm" label="Citace" active={s.blockquote} onClick={run((c) => c.toggleBlockquote())}>
        <Quote className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Blok kódu" active={s.codeBlock} onClick={run((c) => c.toggleCodeBlock())}>
        <Code className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Odkaz" active={s.link} onClick={onLink}>
        <LinkIcon className="h-4 w-4" />
      </IconButton>
      <IconButton size="sm" label="Vodorovná čára" onClick={run((c) => c.setHorizontalRule())}>
        <Minus className="h-4 w-4" />
      </IconButton>
    </div>
  )
}
