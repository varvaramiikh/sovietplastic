export interface RecordTableProps {
  section: any;
  head: any;
  references: any;
  shown: any;
  thumb: any;
  db: any;
  open: any;
  label: any;
  columns: any;
  optionalColumns: any;
  Visibility: any;
  usage: any;
  formatArticleDate: any;
  rows: any;
}

export function getTableColumns(section: string, columns: string[], optionalColumns: [string, string][]) {
  const isFigures = section === 'figures';
  const extraColumns = isFigures
    ? optionalColumns.filter(([key]) => columns.includes(key)).map(([key, title]) => ({ key, title }))
    : [];
  return { isFigures, extraColumns, canScroll: extraColumns.length > 0 };
}
