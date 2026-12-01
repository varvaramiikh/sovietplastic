import { ROUTES } from '@/app/routes';
import { isStaticDemo, routePath } from './urls';

const counterId = 114800270;
const scriptUrl = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
const publicRoutes = new Set<string>([
  ROUTES.Main,
  ROUTES.Catalog,
  ROUTES.Figurine,
  ROUTES.Carbolite,
  ROUTES.Materials,
  ROUTES.Article,
]);

type Metrika = (counter: number, method: 'init', options: Record<string, unknown>) => void;

export function startMetrika() {
  if (
    !import.meta.env.PROD ||
    isStaticDemo ||
    window.parent !== window ||
    !publicRoutes.has(routePath(location.pathname))
  ) return;

  const metrikaWindow = window as Window & { ym?: Metrika };
  if (Array.from(document.scripts).some(script => script.src === scriptUrl)) return;

  // The tag reads queued calls from ym.a as soon as the script loads.
  const queue: Parameters<Metrika>[] = [];
  const ym = (metrikaWindow.ym ??= Object.assign(
    (...args: Parameters<Metrika>) => { queue.push(args); },
    { a: queue, l: Date.now() },
  ));

  ym(counterId, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: 'dataLayer',
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });

  const script = document.createElement('script');
  script.src = scriptUrl;
  script.async = true;
  document.head.append(script);
}
