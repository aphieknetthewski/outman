"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  CalendarDays,
  Camera,
  Citrus,
  Droplet,
  Droplets,
  FileText,
  FlaskConical,
  Flower2,
  Gem,
  Home,
  MessageCircle,
  Mountain,
  Moon,
  Package,
  Palette,
  Shapes,
  Shirt,
  ShoppingBag,
  Sparkles,
  UsersRound,
} from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  luxury: Gem,
  beauty: Droplets,
  fashion: Shirt,
  home: Home,
  general: ShoppingBag,
};

const audienceIcons: Record<string, LucideIcon> = {
  young: Flower2,
  "white-collar": Briefcase,
  housewife: UsersRound,
};

const dimensionIcons: Record<string, LucideIcon> = {
  content: FileText,
  visual: Palette,
  tone: MessageCircle,
  schedule: CalendarDays,
};

const productGlyphs: Record<string, LucideIcon> = {
  droplet: Droplet,
  moon: Moon,
  sparkles: Sparkles,
  citrus: Citrus,
  flask: FlaskConical,
};

/** 头像方向：真人 / 抽象 / 场景 */
const avatarPresetIcons: Record<string, LucideIcon> = {
  photo: Camera,
  abstract: Shapes,
  scene: Mountain,
};

function renderGlyph(Icon: LucideIcon, className?: string) {
  return <Icon className={cn("shrink-0", className)} strokeWidth={2} aria-hidden />;
}

export function CategoryGlyph({ id, className }: { id: string; className?: string }) {
  const Icon = categoryIcons[id] ?? Package;
  return renderGlyph(Icon, className);
}

export function AudienceGlyph({ id, className }: { id: string; className?: string }) {
  const Icon = audienceIcons[id] ?? UsersRound;
  return renderGlyph(Icon, className);
}

export function DimensionGlyph({ iconKey, className }: { iconKey: string; className?: string }) {
  const Icon = dimensionIcons[iconKey] ?? FileText;
  return renderGlyph(Icon, className);
}

export function ProductGlyph({ glyph, className }: { glyph: string; className?: string }) {
  const Icon = productGlyphs[glyph] ?? Package;
  return renderGlyph(Icon, className);
}

export function AvatarPresetGlyph({ preset, className }: { preset: string; className?: string }) {
  const Icon = avatarPresetIcons[preset] ?? Camera;
  return renderGlyph(Icon, className);
}
