// @ts-nocheck
import { DCLogic } from '@/shared/lib/DCLogic';
import { readArticlesFromDb } from '@/entities/material/model/articles-from-db';

export default class MaterialsLogic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { type: 'all', q: new URLSearchParams(location.search).get('q') || '' };
  }
  componentDidUpdate(_props, previous) {
    if (previous.q === this.state.q) return;
    const url = new URL(location.href);
    if (this.state.q) url.searchParams.set('q', this.state.q);
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  }
  spArticles() {
    return readArticlesFromDb();
  }
  renderVals() {
    var self = this;
    var ALL = [
      {
        type: '',
        title: 'Название материала',
        text: 'Краткое описание: о чём материал и зачем его читать.',
        bg: '#DBE2EA',
        h: '82%',
        mb: '-6px',
      },
      {
        type: 'Справка',
        title: 'Название материала средней длины',
        text: 'Краткое описание в одно-два предложения.',
        bg: '#C9D5E5',
        h: '190%',
        mb: '-40%',
      },
      {
        type: 'Материал',
        title: 'Длинное название материала, которое занимает две строки в списке материалов',
        text: 'Краткое описание: о чём материал и зачем его читать.',
        bg: '#DBE2EA',
        h: '70%',
        mb: '0px',
      },
      {
        type: 'Справка',
        title: 'Название материала',
        text: 'Краткое описание в одно-два предложения.',
        bg: '#C9D5E5',
        h: '160%',
        mb: '-20%',
      },
      {
        type: 'Материал',
        title: 'Название материала средней длины',
        text: 'Краткое описание: о чём материал и зачем его читать.',
        bg: '#DBE2EA',
        h: '88%',
        mb: '-10px',
      },
    ];
    var dbA = this.spArticles();
    if (dbA) ALL = dbA;
    var filters = [
      { key: 'all', label: 'Все' },
      { key: 'Материал', label: 'Материалы' },
      { key: 'Справка', label: 'Справки' },
    ];
    var cur = this.state.type;
    var query = this.state.q.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е');
    var matches = function (m) {
      return (
        (cur === 'all' || m.type === cur) &&
        [m.title, m.searchText || m.text].join(' ').toLocaleLowerCase('ru').replace(/ё/g, 'е').includes(query)
      );
    };
    return {
      q: this.state.q,
      search: (event) => this.setState({ q: event.target.value }),
      empty: !ALL.some(matches),
      count: ALL.filter(matches).length,
      tabs: filters.map(function (f) {
        var n =
          f.key === 'all'
            ? ALL.length
            : ALL.filter(function (m) {
                return m.type === f.key;
              }).length;
        return {
          label: f.label,
          count: n,
          cls: f.key === cur ? 'isActiveTab' : '',
          pressed: f.key === cur ? 'true' : 'false',
          pick: function () {
            self.setState({ type: f.key });
          },
        };
      }),
      items: ALL.filter(matches).map(function (m, n) {
        return Object.assign({}, m, {
          href: m.href && self.state.q ? m.href + '&' + new URLSearchParams({ q: self.state.q }) : m.href,
          date: m.date || '00 месяц 0000',
          img:
            m.cover ||
            ['/images/placeholder-ballerina.svg', '/images/placeholder-boxer.svg', '/images/placeholder-skater.svg'][
              n % 3
            ],
        });
      }),
    };
  }
}
