/** The app's icons, from Lucide, drawn the same weight everywhere, with the web app's names. */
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
  Ellipsis,
  ExternalLink,
  FileText,
  Flag,
  Info,
  Lightbulb,
  ListOrdered,
  LogOut,
  Pause,
  Pencil,
  Play,
  Radio,
  Repeat,
  RotateCcw,
  Share2,
  Target,
  Timer,
  Trash2,
  Trophy,
  Undo2,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { colours } from './colours.ts';

const icons = {
  arrow: ArrowRight,
  back: ChevronLeft,
  close: X,
  copy: Copy,
  concede: Flag,
  edit: Pencil,
  live: Radio,
  more: Ellipsis,
  handOver: Repeat,
  undo: Undo2,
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

export function Icon({
  name,
  size = 20,
  colour = colours.ice,
  filled = false,
}: {
  name: IconName;
  size?: number;
  colour?: string;
  /** Fill the shape too, as the web does for the play button. */
  filled?: boolean;
}) {
  const Drawing = icons[name];
  return (
    <Drawing
      size={size}
      color={colour}
      fill={filled ? colour : 'none'}
      strokeWidth={2.2}
      accessible={false}
    />
  );
}
