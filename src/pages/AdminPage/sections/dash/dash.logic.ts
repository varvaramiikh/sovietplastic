import type { AdminSection } from '@/app/routes';

export const totals = ['figures', 'infos', 'banners'] as const;
const recentSections = [...totals, 'kinds', 'authors', 'tags'] as const;
type ContentSection = (typeof recentSections)[number];

interface ContentRecord {
  id: number;
  name?: string | null;
  tagText?: string | null;
  createDate?: string | null;
  modifyDate?: string | null;
}

interface FigureRecord extends ContentRecord {
  authorId?: number | null;
  factoryName?: string | null;
  pictureMainUrl?: string | null;
  height?: number | null;
  length?: number | null;
}

type OverviewData = Record<Exclude<ContentSection, 'figures'>, ContentRecord[]> & {
  figures: FigureRecord[];
  photos: { figureId: number }[];
};

export interface AdminOverviewProps {
  db: OverviewData;
  names: Record<AdminSection, string>;
  singular: Record<AdminSection, string>;
}

export function recentChanges(db: OverviewData) {
  return recentSections
    .flatMap((section) =>
      db[section].map((row) => ({
        section,
        id: row.id,
        title: row.name || row.tagText || 'Без названия',
        timestamp: Date.parse(row.modifyDate || row.createDate || ''),
      })),
    )
    .filter(({ timestamp }) => Number.isFinite(timestamp))
    .sort((a, b) => b.timestamp - a.timestamp || b.id - a.id)
    .slice(0, 8);
}

export function missingFigureFields({ figures, photos }: OverviewData) {
  const photographed = new Set(photos.map(({ figureId }) => figureId));
  return [
    { label: 'Без фото', count: figures.filter((row) => !row.pictureMainUrl && !photographed.has(row.id)).length },
    { label: 'Без автора', count: figures.filter((row) => !row.authorId).length },
    { label: 'Без производителя', count: figures.filter((row) => !row.factoryName?.trim()).length },
    { label: 'С неизвестными размерами', count: figures.filter((row) => !row.height || !row.length).length },
  ];
}
