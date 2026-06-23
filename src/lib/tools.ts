import type { Icon } from "@phosphor-icons/react";
import {
  ChatText,
  FishSimple,
  Hash,
  IdentificationCard,
  Clock,
  TextAa,
  Lightbulb,
  ChatsCircle,
  FilmSlate,
  At,
  CursorClick,
  ChartLineUp,
  TestTube,
} from "@phosphor-icons/react";
import {
  TOOL_DATA,
  type ToolData,
  type ToolIconKey,
} from "@/lib/tools-data";

// Re-export pure data helpers so existing imports keep working.
export {
  TOOL_CATEGORIES,
  getToolData,
  toolMetadata,
  type ToolData,
  type ToolIconKey,
} from "@/lib/tools-data";

const ICON_MAP: Record<ToolIconKey, Icon> = {
  ChatText,
  FishSimple,
  Hash,
  IdentificationCard,
  Clock,
  TextAa,
  Lightbulb,
  ChatsCircle,
  FilmSlate,
  At,
  CursorClick,
  ChartLineUp,
  TestTube,
};

export interface ToolMeta extends Omit<ToolData, "iconKey"> {
  icon: Icon;
}

export const TOOLS: ToolMeta[] = TOOL_DATA.map(({ iconKey, ...rest }) => ({
  ...rest,
  icon: ICON_MAP[iconKey],
}));

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
