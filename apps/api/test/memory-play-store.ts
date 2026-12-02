import { DatabaseSync } from 'node:sqlite';
import { createPlayStore } from '../src/play/store.ts';
import { sqliteSql } from '../src/sql.ts';

/** A Play store in memory, for tests that do not look at Play. */
export const memoryPlayStore = () => createPlayStore(sqliteSql(new DatabaseSync(':memory:')));
