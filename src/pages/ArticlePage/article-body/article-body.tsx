// @ts-nocheck
import { type ArticleBodyProps } from './article-body.logic';
import './article-body.module.css';

export default function ArticleBody({ model: $v }: ArticleBodyProps) {
  return (
    <>
      {$v.paragraphs.map((text, i) =>
        /^#{1,3}\s/.test(text) ? (
          <h2 className="spTextHeading" key={i}>
            {text.replace(/^#{1,3}\s/, '')}
          </h2>
        ) : (
          <p className="spTextText2" key={i}>
            {text}
          </p>
        ),
      )}
    </>
  );
}
