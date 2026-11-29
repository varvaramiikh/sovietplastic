// @ts-nocheck
import { signOut as serverSignOut } from '@/features/auth/model/auth';
import { DCLogic } from '@/shared/lib/DCLogic';

export default class SiteHeaderLogic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { signedIn: null, avatar: '', menuOpen: false };
  }
  componentDidMount() {
    var self = this;
    this.spRead();
    this._sync = function () {
      self.spRead();
    };
    try {
      window.addEventListener('storage', this._sync);
      window.addEventListener('focus', this._sync);
    } catch (e) {}
    this._menuKey = (event) => {
      if (!this.state.menuOpen) return;
      const trigger = document.querySelector('header [aria-haspopup="menu"]');
      if (event.key === 'Escape') {
        event.preventDefault();
        this.setState({ menuOpen: false }, () => trigger?.focus());
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        const items = Array.from(document.querySelectorAll('header [role="menuitem"]'));
        if (!items.length) return;
        event.preventDefault();
        const index = items.indexOf(document.activeElement);
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? items.length - 1
              : event.key === 'ArrowDown'
                ? (index + 1) % items.length
                : index < 0
                  ? items.length - 1
                  : (index - 1 + items.length) % items.length;
        items[next].focus();
      }
    };
    this._menuOutside = (event) => {
      if (this.state.menuOpen && !event.target.closest?.('[data-profile-menu]')) this.setState({ menuOpen: false });
    };
    document.addEventListener('keydown', this._menuKey);
    document.addEventListener('pointerdown', this._menuOutside);
    document.addEventListener('focusin', this._menuOutside);
  }
  componentWillUnmount() {
    document.removeEventListener('keydown', this._menuKey);
    document.removeEventListener('pointerdown', this._menuOutside);
    document.removeEventListener('focusin', this._menuOutside);
    try {
      window.removeEventListener('storage', this._sync);
      window.removeEventListener('focus', this._sync);
    } catch (e) {}
  }
  spRead() {
    try {
      var auth = window.localStorage.getItem('sp-auth') === '1';
      var prof = JSON.parse(window.localStorage.getItem('sp-profile') || '{}') || {};
      this.setState({
        signedIn: auth ? true : null,
        avatar: prof.avatar || '',
        isAdmin: auth && prof.isAdmin === true,
      });
    } catch (e) {}
  }
  renderVals() {
    var self = this;
    var cur = this.props.current || '';
    var signed = this.state.signedIn === null ? !!this.props.signedIn : this.state.signedIn;
    var links = [
      { key: 'catalog', label: 'Каталог', href: '/catalog' },
      { key: 'materials', label: 'Материалы', href: '/articles' },
    ].map(function (l) {
      return Object.assign({}, l, { active: l.key === cur });
    });
    return {
      links: links,
      signedIn: signed,
      isAdmin: signed && this.state.isAdmin,
      signedOut: !signed,
      avatar: this.state.avatar,
      hasAvatar: !!this.state.avatar,
      noAvatar: !this.state.avatar,
      menuOpen: this.state.menuOpen,
      menuExpanded: this.state.menuOpen ? 'true' : 'false',
      signOut: function () {
        serverSignOut().catch(() => alert('Не удалось выйти. Проверьте сервер и повторите.'));
      },
      toggleMenu: function () {
        self.setState({ menuOpen: !self.state.menuOpen });
      },
    };
  }
}
