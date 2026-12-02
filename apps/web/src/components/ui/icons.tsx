/** The app's icons, from Lucide, drawn the same weight everywhere. They inherit the text colour. */
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crosshair,
  ExternalLink,
  FileText,
  Info,
  Lightbulb,
  ListOrdered,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Share2,
  UserPlus,
  Users,
  Target,
  Timer,
  Trash2,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react';

const icons = {
  arrow: ArrowRight,
  back: ChevronLeft,
  close: X,
  copy: Copy,
  down: ChevronDown,
  erase: Trash2,
  external: ExternalLink,
  goal: Target,
  hours: Clock,
  info: Info,
  next: ChevronRight,
  pause: Pause,
  play: Play,
  reset: RotateCcw,
  results: FileText,
  sessions: CalendarCheck,
  setup: Crosshair,
  share: Share2,
  friends: Users,
  addFriend: UserPlus,
  signOut: LogOut,
  steps: ListOrdered,
  test: Award,
  tick: Check,
  timer: Timer,
  tip: Lightbulb,
  trophy: Trophy,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  const Drawing = icons[name];
  return <Drawing className={className} strokeWidth={2.2} aria-hidden="true" />;
}
