// @ts-nocheck
import { formatArticleDate } from '../../../shared/calendar-date.mjs';
import { DCLogic } from '@/shared/lib/DCLogic';
import { isStaticDemo } from '@/shared/lib/urls';
import { readServerDb } from '@/data/serverDb';

export default class ArticleLogic extends DCLogic {
  renderVals() {
    if (isStaticDemo) return {};
    const infos = (readServerDb()?.infos || []).filter((info) => info.visible !== false);
    const requested = new URLSearchParams(window.location.search).get('id');
    const article = requested ? infos.find((a) => String(a.id) === requested) : infos[0];
    const files = (readServerDb()?.materialFiles || []).filter((file) => file.infoId === article?.id);
    const cover = files.find((file) => file.mime?.startsWith('image/'));
    return {
      live: true,
      article,
      cover,
      files: files.filter((file) => file !== cover),
      date: article ? formatArticleDate(article.infoDate) : '',
      paragraphs: String(article?.text || '')
        .split(/\n\s*\n/)
        .filter(Boolean),
    };
  }
}
