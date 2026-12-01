import type { AdminSection } from '@/app/routes';

export interface RecordBrowserProps {
  busy: boolean;
  db: any;
  section: AdminSection;
  names: any;
  rows: any;
  shown: any;
  q: any;
  setQ: any;
  setPage: any;
  kindFilter: any;
  setKindFilter: any;
  visibility: any;
  setVisibility: any;
  columns: any;
  setColumns: any;
  optionalColumns: any;
  open: any;
  head: any;
  references: any;
  usage: any;
  thumb: any;
  label: any;
  currentPage: any;
  pageCount: any;
  per: any;
  setPer: any;
  Visibility: any;
  formatArticleDate: any;
}
