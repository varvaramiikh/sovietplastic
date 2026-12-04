// @ts-nocheck
import { WishlistLogic } from '@/features/wishlist/model/wishlist-logic';
import { readFiguresFromDb } from '@/entities/figurine/model/figures-from-db';
import { demoFigurineFigures } from '@/data/demo/demoFigurineFigures';
import { isStaticDemo } from '@/shared/lib/urls';
import { showPublicCategories } from '@/shared/lib/features';

export default class FigurineLogic extends WishlistLogic {
  constructor(props) {
    super(props);
    let requested = null;
    try {
      const query = new URLSearchParams(window.location.search);
      requested = query.get('id');
      if (requested === null && isStaticDemo) requested = window.localStorage.getItem('sp-item');
    } catch {}
    const id =
      /^[1-9][0-9]*$/.test(requested || '') && Number.isSafeInteger(Number(requested)) ? Number(requested) : null;
    this.state = { id, tagsOpen: false, seed: Math.floor(Math.random() * 200) + 1 };
  }
  componentDidMount() {
    this.spInit();
  }

  spFromDb() {
    return readFiguresFromDb();
  }
  spItems() {
    var fromDb = this.spFromDb();
    if (fromDb) return fromDb;
    return demoFigurineFigures();
  }
  tagCls(w) {
    return w >= 70 ? 'siteTagHi' : w >= 40 ? 'siteTagMid' : 'siteTagLo';
  }
  renderVals() {
    var self = this,
      st = this.state;
    var all = this.spItems();
    var item = all.filter(function (x) {
      return x.id === st.id;
    })[0];
    if (!item) return { notFound: true };
    const photos = (item.photos?.length ? item.photos : [{ img: item.img }]).map((photo, index) => ({
      src: photo.img || photo.thumb || item.img,
      alt: index ? item.title + ', фото ' + (index + 1) : item.title,
    }));
    var mkTags = function (tags) {
      return tags.map(function (t) {
        return Object.assign({}, t, {
          cls: self.tagCls(t.weight),
          href: '/catalog?' + new URLSearchParams({ tag: t.label }),
        });
      });
    };
    var seed = (st.seed || 1) * 1000 + item.id;
    var rnd = function () {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    var mine = item.tags.map(function (t) {
      return t.label;
    });
    var pool = all.filter(function (o) {
      return o.id !== item.id;
    });
    for (var s1 = pool.length - 1; s1 > 0; s1--) {
      var r1 = Math.floor(rnd() * (s1 + 1));
      var tmp = pool[s1];
      pool[s1] = pool[r1];
      pool[r1] = tmp;
    }
    var shared = function (o) {
      return o.tags.some(function (t) {
        return mine.indexOf(t.label) >= 0;
      });
    };
    var picked = pool
      .filter(shared)
      .concat(
        pool.filter(function (o) {
          return !shared(o);
        }),
      )
      .slice(0, 4);
    var others = [];
    for (var j = 0; j < picked.length; j++) {
      var o = picked[j];
      (function (o) {
        others.push(
          Object.assign(
            {},
            o,
            {
              mainTag: o.tags[0] ? o.tags[0].label : '',
              year: '[год]',
              tags: mkTags(o.tags),
              go: function () {
                self.spStore('sp-item', o.id);
              },
            },
            self.spMark(o),
          ),
        );
      })(o);
    }
    var specList = [
      { k: 'Категория', v: item.category },
      { k: 'Высота', v: item.height },
      { k: 'Длина', v: item.length },
      { k: 'Производитель', v: item.factory },
      { k: 'Автор', v: item.author },
      {
        k: 'Первообраз',
        v: item.original?.title,
        href: item.original ? '/figurine?id=' + item.original.id : undefined,
      },
      { k: 'Источник', v: item.sourceText || item.sourceUrl, href: item.sourceUrl },
    ].filter(function (s) {
      return !!s.v && (s.k !== 'Категория' || showPublicCategories);
    });
    return {
      item: item,
      plan: this.spPlan(),
      gate: this.spGate(),
      itemPlan: (function () {
        var w = self.state.spAuth ? self.state.want || {} : {};
        var on = Object.prototype.hasOwnProperty.call(w, item.id);
        var e = self.spEntry(w[item.id]);
        return {
          on: on,
          note: e.note || 'Не указано',
          price: e.price ? Number(e.price).toLocaleString('ru-RU') : 'Не указана',
          edit: function () {
            self.spEditPlan(item.id, item.title);
          },
        };
      })(),
      itemMark: self.spMark(item),
      specs: specList,
      tags: mkTags(item.tags),
      shownTags: mkTags(item.tags.slice(0, 6)),
      hasMoreTags: item.tags.length > 6,
      tagCount: item.tags.length,
      tagsOpen: st.tagsOpen,
      openTags: function () {
        self.setState({ tagsOpen: true });
      },
      closeTags: function () {
        self.setState({ tagsOpen: false });
      },
      photos,
      others: others,
    };
  }
}
