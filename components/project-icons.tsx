import type { ComponentType } from 'react'
import {
  Computer,
  House,
  Map as MapIcon,
  MapPin,
  SearchCheck,
  Trophy,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

function IconTile({ subject: Subject, badge: Badge }: { subject: LucideIcon; badge: LucideIcon }) {
  return (
    <div className="project-icon-box" aria-hidden>
      <Subject className="project-icon-subject" strokeWidth={1.75} />
      <span className="project-icon-badge"><Badge strokeWidth={2} /></span>
    </div>
  )
}

/** Provinces, tasted: a folded map with a fork and knife. */
function NeyimizMeshurIcon() {
  return <IconTile subject={MapIcon} badge={UtensilsCrossed} />
}

/** Housing, screened: a house with a magnifier that carries a check. */
function HuurCheckIcon() {
  return <IconTile subject={House} badge={SearchCheck} />
}

/** Places, ranked: a map pin with a trophy. */
function OwntownIcon() {
  return <IconTile subject={MapPin} badge={Trophy} />
}

/** Old computers, restored: a computer with a wrench. */
function OldByteIcon() {
  return <IconTile subject={Computer} badge={Wrench} />
}

export const projectIcons: Record<string, ComponentType> = {
  neyimizmeshur: NeyimizMeshurIcon,
  huurcheck: HuurCheckIcon,
  owntown: OwntownIcon,
  oldbyte: OldByteIcon,
}

export function resolveProjectIcon(key: string): ComponentType | null {
  return projectIcons[key] ?? null
}
