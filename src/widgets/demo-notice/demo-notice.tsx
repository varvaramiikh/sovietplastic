import Button from '@/shared/ui/button/button.tsx';
import { openDemoAccount } from './demo-notice.logic';
import styles from './demo-notice.module.css';
export default function DemoNotice() {
  return (
    <aside className={'demoNotice ' + styles.root}>
      <span className="demoNoticeLabel">Демонстрационный макет. Данные сохраняются только в этом браузере; письма не отправляются.</span>
      <Button className="demoNoticeButton" onClick={openDemoAccount}>
        Открыть демо-кабинет
      </Button>
    </aside>
  );
}
