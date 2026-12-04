import Link from '@/shared/ui/link/link.tsx';
import { getNotFoundData } from './not-found.logic';
import './not-found.css';

export default function NotFound() {
  const { pathname, links } = getNotFoundData();
  return (
    <div className="notFound">
      <h1 className="notFoundTitle">Страница не найдена</h1>
      <p className="notFoundMessage">Адрес {pathname} не входит в маршруты проекта.</p>
      <ul className="notFoundList">
        {links.map(([name, href]) => (
          <li className="notFoundListItem" key={name}>
            <Link className="notFoundLink" href={href}>
              {href}
            </Link>{' '}
            — {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
