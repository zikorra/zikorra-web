import {
  BrushCleaning,
  Cctv,
  Flame,
  Hammer,
  PaintRoller,
  Shirt,
  Sofa,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** A service as the homepage lists it: from the API, or the fallback list. */
export type ListedService = { label: string; slug: string; href: string };

/** The API has no icons yet, so each service is matched to one by its slug. */
const LOOKS: { match: RegExp; icon: LucideIcon; color: string }[] = [
  { match: /paint/, icon: PaintRoller, color: "painting" },
  { match: /electric/, icon: Zap, color: "electrical" },
  { match: /plumb/, icon: Wrench, color: "plumbing" },
  { match: /clean/, icon: BrushCleaning, color: "cleaning" },
  { match: /carpent/, icon: Hammer, color: "carpentry" },
  { match: /interior/, icon: Sofa, color: "carpentry" },
  { match: /weld/, icon: Flame, color: "electrical" },
  { match: /cctv/, icon: Cctv, color: "painting" },
  { match: /laundry|iron/, icon: Shirt, color: "plumbing" },
];
const COLORS = ["painting", "electrical", "plumbing", "cleaning", "carpentry"];

/** Icon and colour name for a service; `index` spreads colours for unknown ones. */
export function serviceLook(slug: string, index: number) {
  return (
    LOOKS.find(({ match }) => match.test(slug)) ?? {
      icon: Wrench,
      color: COLORS[index % COLORS.length],
    }
  );
}
