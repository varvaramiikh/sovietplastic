import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './demo-article-intro.module.css';

export default function DemoArticleIntro() {
  return (
    <>
      <div className="pageContainer spWrapLayout4">
        <div className="siteText">
          <p className="spTextText8">
            Абзац основного текста. Материал развивает тему последовательно: от вступления к разделам, каждый из которых
            отвечает на один вопрос.
          </p>
          <p className="spTextText9">
            {'Следующий абзац отделён отступом, без красной строки. Ссылки в тексте всегда подчёркнуты, например '}
            <Link className="spTextLink4" href="/catalog">
              предметы из каталога
            </Link>
            , чтобы их можно было отличить не только по цвету.
          </p>
          <h2 className="spTextHeading2">Заголовок раздела</h2>
          <p className="spTextText10">
            Перед новым разделом пространства больше, чем после его заголовка, поэтому заголовок визуально относится к
            следующему тексту.
          </p>
          <figure className="spTextFigure3">
            <div className="spTextGroup">
              <Image className="spTextImage2" src="/images/placeholder-ballerina.svg" alt="" />
            </div>
            <figcaption className="spTextCaption">Что изображено, автор или источник</figcaption>
          </figure>
          <h3 className="spTextSubheading">Подзаголовок</h3>
          <p className="spTextText11">
            {'Абзац под подзаголовком. Жирным выделяются только '}
            <strong className="spTextEmphasis">действительно важные фрагменты</strong>.
          </p>
          <p className="spTextText12">
            Важное замечание: небольшой отступ и тонкая линия слева, без значка, тени и рамки.
          </p>
          <ul className="spTextList">
            <li className="spTextListItem">
              <span className="spTextLabel" aria-hidden="true"></span>
              Первый пункт списка
            </li>
            <li className="spTextListItem2">
              <span className="spTextLabel2" aria-hidden="true"></span>
              Второй пункт, который может быть длиннее и переноситься на следующую строку
            </li>
            <li className="spTextListItem3">
              <span className="spTextLabel3" aria-hidden="true"></span>
              Третий пункт
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
