import { createRoot } from 'react-dom/client';
import '@fontsource/onest/200.css';
import '@fontsource/onest/300.css';
import '@fontsource/onest/400.css';
import '@fontsource/onest/500.css';
import '@fontsource/onest/600.css';
import App from '@/app/App.tsx';
import { startMetrika } from '@/shared/lib/metrika';
import { start } from './main.logic';

startMetrika();
let root: ReturnType<typeof createRoot> | undefined;
void start((version, retryCatalog) => {
  root ??= createRoot(document.getElementById('root')!);
  root.render(<App key={version} retryCatalog={retryCatalog} />);
});
