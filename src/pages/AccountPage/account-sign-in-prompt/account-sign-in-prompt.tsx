import Icon from '@/shared/ui/icon/icon';
import Link from '@/shared/ui/link/link.tsx';
import './account-sign-in-prompt.module.css';

export default function AccountSignInPrompt() {
  return (
    <>
      <section className="pageContainer spWrapLayout">
        <div className="spWrapGroup">
          <p className="spWrapText">Вы не вошли в аккаунт</p>
          <p className="spWrapText2">Войдите или зарегистрируйтесь, чтобы открыть свой каталог.</p>{' '}
          <Link href="/login" className="siteBtn spBtnLayout">
            Войти
            <Icon name="arrowRight" aria-hidden="true" className="spBtnIcon iconSize14By12" />
          </Link>{' '}
        </div>
      </section>
    </>
  );
}
