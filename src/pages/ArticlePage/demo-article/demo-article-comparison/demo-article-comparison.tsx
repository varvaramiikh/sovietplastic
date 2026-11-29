import Icon from '@/shared/ui/icon/icon';
import Image from '@/shared/ui/image/image.tsx';
import Link from '@/shared/ui/link/link.tsx';
import './demo-article-comparison.module.css';

export default function DemoArticleComparison() {
  return (
    <>
      <div className="pageContainer spWrapLayout6">
        <div className="siteText">
          <h2 className="spTextHeading3">Сравнение предметов</h2>
          <div className="sitePair">
            <figure className="spPairFigure">
              <div className="spPairGroup">
                <Image className="spPairImage" src="/images/placeholder-skater.svg" alt="" />
              </div>
              <figcaption className="spPairCaption">
                Предмет или ракурс 1<span className="spPairLabel">Подпись</span>
              </figcaption>
            </figure>
            <figure className="spPairFigure2">
              <div className="spPairGroup2">
                <Image className="spPairImage2" src="/images/placeholder-ballerina.svg" alt="" />
              </div>
              <figcaption className="spPairCaption2">
                Предмет или ракурс 2<span className="spPairLabel2">Подпись</span>
              </figcaption>
            </figure>
          </div>
          <div className="spTextGroup3">
            <table className="spTextTable">
              <thead className="spTextThead">
                <tr className="spTextTr">
                  <th className="spTextTh" scope="col">
                    Признак
                  </th>
                  <th className="spTextTh2" scope="col">
                    Предмет 1
                  </th>
                  <th className="spTextTh3" scope="col">
                    Предмет 2
                  </th>
                </tr>
              </thead>
              <tbody className="spTextTbody">
                <tr className="spTextTr2">
                  <th className="spTextTh4" scope="row">
                    Признак
                  </th>
                  <td className="spTextTd">Значение</td>
                  <td className="spTextTd2">Значение</td>
                </tr>
                <tr className="spTextTr3">
                  <th className="spTextTh5" scope="row">
                    Признак
                  </th>
                  <td className="spTextTd3">Значение</td>
                  <td className="spTextTd4">Значение</td>
                </tr>
                <tr className="spTextTr4">
                  <th className="spTextTh6" scope="row">
                    Признак
                  </th>
                  <td className="spTextTd5">Значение</td>
                  <td className="spTextTd6">Значение</td>
                </tr>
              </tbody>
            </table>
          </div>{' '}
          <Link className="spTextLink5" href="/articles">
            <Icon name="arrowLeft" aria-hidden="true" className="spTextIcon iconSize14By12" />
            Все материалы
          </Link>{' '}
        </div>
      </div>
    </>
  );
}
