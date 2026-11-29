// @ts-nocheck
import ArticleBreadcrumbs from './article-breadcrumbs/article-breadcrumbs';
import ArticleHeading from './article-heading/article-heading';
import ArticleBody from './article-body/article-body';
import ArticleAttachments from './article-attachments/article-attachments';
import ArticleSource from './article-source/article-source';
import DemoArticle from './demo-article/demo-article';
import { Fragment } from 'react';
import { __s, __href } from '@/shared/lib/dc';
import SiteHeader from '@/widgets/site-header/site-header.tsx';
import SiteFooter from '@/widgets/site-footer/site-footer.tsx';

function View({ $v }: { $v: any }) {
  if ($v?.live)
    return (
      <div className="articleGroup">
        <SiteHeader current="materials" />
        <main className="articleContent">
          <section className="pageContainer spWrapLayout">
            <ArticleBreadcrumbs model={{ article: $v?.article }} />
            <article className="siteText spTextLayout">
              <ArticleHeading model={{ article: $v?.article, date: $v?.date, cover: $v?.cover }} />
              <ArticleBody model={{ paragraphs: $v?.paragraphs }} />
              <ArticleAttachments model={{ files: $v?.files }} />
              <ArticleSource model={{ article: $v?.article }} />
            </article>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  return (
    <>
      <div className="articleGroup2">
        <SiteHeader current="materials" />
        <main className="articleContent2">
          <DemoArticle />
        </main>
        <div className="articleGroup3">
          <SiteFooter />
        </div>
      </div>
    </>
  );
}

import { definePage } from '@/shared/lib/definePage';
import Logic from './article.logic';
import css from './article.css?raw';

export default definePage(Logic, View, css, {
  title: 'Материал — пример материала',
  defaults: {},
  preview: {
    width: 1440,
    height: 4920,
  },
});
