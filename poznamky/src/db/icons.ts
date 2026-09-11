import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Code2,
  Dumbbell,
  FlaskConical,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  Leaf,
  Music,
  Palette,
  PenTool,
  Scale,
  type LucideIcon,
} from 'lucide-react'

/** Připravená sada ikon pro předměty. Klíč se ukládá do databáze. */
export const SUBJECT_ICONS: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'book', label: 'Kniha', Icon: BookOpen },
  { key: 'calculator', label: 'Kalkulačka', Icon: Calculator },
  { key: 'flask', label: 'Baňka', Icon: FlaskConical },
  { key: 'atom', label: 'Atom', Icon: Atom },
  { key: 'globe', label: 'Glóbus', Icon: Globe },
  { key: 'languages', label: 'Jazyky', Icon: Languages },
  { key: 'landmark', label: 'Budova', Icon: Landmark },
  { key: 'scale', label: 'Váhy', Icon: Scale },
  { key: 'code', label: 'Kód', Icon: Code2 },
  { key: 'brain', label: 'Mozek', Icon: Brain },
  { key: 'leaf', label: 'List', Icon: Leaf },
  { key: 'heart', label: 'Srdce', Icon: HeartPulse },
  { key: 'music', label: 'Hudba', Icon: Music },
  { key: 'palette', label: 'Paleta', Icon: Palette },
  { key: 'pen', label: 'Pero', Icon: PenTool },
  { key: 'dumbbell', label: 'Činka', Icon: Dumbbell },
]

export function subjectIcon(key: string): LucideIcon {
  return SUBJECT_ICONS.find((i) => i.key === key)?.Icon ?? BookOpen
}
