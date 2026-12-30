import {
  Bot,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  CheckCheck,
  Cloud,
  Code,
  Compass,
  Database,
  FileText,
  GitBranch,
  GraduationCap,
  Layers,
  Link as LinkIcon,
  MapPin,
  MessageSquare,
  Monitor,
  Network,
  Palette,
  Plug,
  Search,
  Server,
  Settings,
  TriangleAlert,
  User,
  Zap,
  type LucideIcon,
} from "lucide-react";

import type { IconKey } from "@/types/portfolio";

/**
 * Resolves serializable icon keys from `data/*` to Lucide components.
 * Kept free of client-only APIs so Server and Client Components can share it.
 */
export const iconMap: Record<IconKey, LucideIcon> = {
  bot: Bot,
  layers: Layers,
  link: LinkIcon,
  "graduation-cap": GraduationCap,
  user: User,
  building: Building2,
  "book-open": BookOpen,
  "map-pin": MapPin,
  compass: Compass,
  briefcase: Briefcase,
  plug: Plug,
  settings: Settings,
  search: Search,
  "git-branch": GitBranch,
  monitor: Monitor,
  code: Code,
  server: Server,
  database: Database,
  cloud: Cloud,
  palette: Palette,
  zap: Zap,
  "message-square": MessageSquare,
  brain: Brain,
  "check-check": CheckCheck,
  "file-text": FileText,
  network: Network,
  "triangle-alert": TriangleAlert,
};

type IconProps = {
  name: IconKey;
  className?: string;
  strokeWidth?: number;
};

export function Icon({ name, className, strokeWidth }: IconProps) {
  const Glyph = iconMap[name];
  return (
    <Glyph
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}
