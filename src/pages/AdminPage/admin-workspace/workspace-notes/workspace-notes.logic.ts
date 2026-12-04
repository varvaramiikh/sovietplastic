import { date, label } from '../admin-workspace.logic';

interface WorkspaceNote {
  id: number;
  userId: number;
  comment1?: string;
  comment2?: string;
  comment3?: string;
  price?: number | string;
  modifyDate?: string;
  createDate?: string;
}

interface WorkspaceNoteUser {
  id: number;
  name?: string;
}

export interface WorkspaceNotesProps {
  rows: WorkspaceNote[];
  users: WorkspaceNoteUser[];
}

export function presentNotes(rows: WorkspaceNote[], users: WorkspaceNoteUser[]) {
  return rows.map((note) => ({
    id: note.id,
    author: label(users.find((user) => user.id === note.userId)),
    paragraphs: [note.comment1, note.comment2, note.comment3].filter(Boolean),
    price: Number(note.price) ? Number(note.price).toLocaleString('ru-RU') : 'Цена не указана',
    date: date(note.modifyDate || note.createDate),
  }));
}
