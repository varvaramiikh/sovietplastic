// @ts-nocheck
import { publicUrl } from '@/shared/lib/urls';
import { DCLogic } from '@/shared/lib/DCLogic';
import { authRequest } from '@/api/auth';
import { cacheUser } from '@/features/auth/model/auth';

export default class LoginLogic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      mode: props.mode === 'register' ? 'register' : 'login',
      name: '',
      email: '',
      pass: '',
      pass2: '',
      code: '',
      challengeId: '',
      verificationToken: '',
      error: '',
      message: '',
      busy: false,
    };
  }
  changeMode = (mode) => {
    if (!this.state.busy)
      this.setState({
        mode,
        pass: '',
        pass2: '',
        code: '',
        challengeId: '',
        verificationToken: '',
        error: '',
        message: '',
      });
  };
  sendCode = async (registration) => {
    const data = await authRequest(registration ? 'register/start' : 'forgot', { email: this.state.email });
    this.setState({
      mode: registration ? 'register-code' : 'reset-code',
      challengeId: data.challengeId,
      verificationToken: '',
      code: '',
      pass: '',
      pass2: '',
      message: data.message,
    });
  };
  resend = async () => {
    if (this.state.busy) return;
    this.setState({ busy: true, error: '', message: '' });
    try {
      await this.sendCode(this.state.mode.startsWith('register'));
    } catch (error) {
      this.setState({ error: error.message });
    } finally {
      this.setState({ busy: false });
    }
  };
  submit = async (e) => {
    e?.preventDefault();
    if (this.state.busy) return;
    const st = this.state;
    if (['register-details', 'reset-password'].includes(st.mode) && st.pass !== st.pass2) {
      this.setState({ error: 'Пароли не совпадают.' });
      return;
    }
    this.setState({ busy: true, error: '', message: '' });
    try {
      if (st.mode === 'register' || st.mode === 'forgot') {
        await this.sendCode(st.mode === 'register');
      } else if (st.mode === 'register-code' || st.mode === 'reset-code') {
        const registration = st.mode === 'register-code';
        const data = await authRequest(registration ? 'register/verify' : 'reset/verify', {
          challengeId: st.challengeId,
          code: st.code,
        });
        this.setState({
          mode: registration ? 'register-details' : 'reset-password',
          verificationToken: data.verificationToken,
          challengeId: '',
          code: '',
          message: data.message,
        });
      } else if (st.mode === 'reset-password') {
        const data = await authRequest('reset', { verificationToken: st.verificationToken, password: st.pass });
        this.setState({
          mode: 'login',
          pass: '',
          pass2: '',
          code: '',
          challengeId: '',
          verificationToken: '',
          message: data.message,
        });
      } else {
        const data = await authRequest(
          st.mode === 'register-details' ? 'register' : 'login',
          st.mode === 'register-details'
            ? { verificationToken: st.verificationToken, password: st.pass, name: st.name }
            : { email: st.email, password: st.pass },
        );
        cacheUser(data.user);
        window.location.assign(publicUrl('/account'));
      }
    } catch (error) {
      this.setState({ error: error.message });
    } finally {
      this.setState({ busy: false });
    }
  };
  renderVals() {
    const st = this.state,
      reg = st.mode.startsWith('register'),
      recovery = st.mode.startsWith('reset') || st.mode === 'forgot',
      reset = st.mode === 'reset-password';
    const details = st.mode === 'register-details',
      codeStep = st.mode.endsWith('-code');
    const set = (key) => (e) => this.setState({ [key]: e.target.value, error: '' });
    return {
      ...st,
      isReg: details,
      recovery,
      reset,
      codeStep,
      showEmail: ['login', 'register', 'forgot'].includes(st.mode),
      showPassword: st.mode === 'login' || details || reset,
      confirmPassword: details || reset,
      crumb: recovery ? 'Восстановление пароля' : reg ? 'Регистрация' : 'Вход',
      heading: codeStep
        ? 'Введите код'
        : reset
          ? 'Новый пароль'
          : recovery
            ? 'Восстановление пароля'
            : reg
              ? 'Регистрация'
              : 'Вход',
      lead: codeStep
        ? 'Введите шестизначный код из письма. Код действует 10 минут.'
        : reset
          ? 'Придумайте новый пароль для своего аккаунта.'
          : details
            ? 'Почта подтверждена. Укажите имя и пароль.'
            : st.mode === 'register'
              ? 'Сначала подтвердите электронную почту. Мы отправим на неё код.'
              : recovery
                ? 'Введите почту своего аккаунта. Мы отправим код для восстановления пароля.'
                : 'Войдите, чтобы открыть личный кабинет и свои подборки статуэток.',
      loginTabCls: !reg && !recovery ? 'isActiveTab' : '',
      regTabCls: reg ? 'isActiveTab' : '',
      loginSel: !reg && !recovery,
      regSel: reg,
      toLogin: () => this.changeMode('login'),
      toReg: () => this.changeMode('register'),
      toForgot: () => this.changeMode('forgot'),
      editEmail: () => this.changeMode(reg ? 'register' : 'forgot'),
      resend: this.resend,
      canRestart: codeStep || details || reset,
      switchMode: () => this.changeMode(reg || recovery ? 'login' : 'register'),
      switchText: reg || recovery ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?',
      switchLink: reg || recovery ? 'Войти' : 'Зарегистрироваться',
      setName: set('name'),
      setEmail: set('email'),
      setPass: set('pass'),
      setPass2: set('pass2'),
      setCode: set('code'),
      passAuto: details || reset ? 'new-password' : 'current-password',
      passHint: details || reset ? 'От 8 до 128 символов' : '',
      submitLabel: st.busy
        ? 'Подождите…'
        : codeStep
          ? 'Подтвердить код'
          : details
            ? 'Создать аккаунт'
            : ['register', 'forgot'].includes(st.mode)
              ? 'Отправить код'
              : reset
                ? 'Изменить пароль'
                : 'Войти',
      hasError: !!st.error,
      submit: this.submit,
    };
  }
}
