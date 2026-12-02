import { DatabaseSync } from 'node:sqlite';
import { PGlite } from '@electric-sql/pglite';
import { createPlayStore, type PlayStore } from '../src/play/store.ts';
import { postgresSql, sqliteSql } from '../src/sql.ts';

/** The Play store on each database, so its SQL is checked on both. */
export const playStores: [string, () => { store: PlayStore; close: () => Promise<void> }][] = [
  [
    'SQLite',
    () => {
      const db = new DatabaseSync(':memory:');
      return { store: createPlayStore(sqliteSql(db)), close: async () => db.close() };
    },
  ],
  [
    'PostgreSQL',
    () => {
      const db = new PGlite();
      return { store: createPlayStore(postgresSql(db)), close: () => db.close() };
    },
  ],
];
