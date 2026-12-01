import type { AdminSection } from '@/app/routes';
import type { RussianNounForms } from '@/shared/lib/russian-count';

export const adminRecordLabels: Record<AdminSection, { forms: RussianNounForms; object: string }> = {
  figures: { forms: ['статуэтка', 'статуэтки', 'статуэток'], object: 'статуэтку' },
  infos: { forms: ['материал', 'материала', 'материалов'], object: 'материал' },
  banners: { forms: ['баннер', 'баннера', 'баннеров'], object: 'баннер' },
  kinds: { forms: ['тип статуэтки', 'типа статуэток', 'типов статуэток'], object: 'тип статуэтки' },
  authors: { forms: ['автор', 'автора', 'авторов'], object: 'автора' },
  tags: { forms: ['тег', 'тега', 'тегов'], object: 'тег' },
  users: { forms: ['пользователь', 'пользователя', 'пользователей'], object: 'пользователя' },
};
