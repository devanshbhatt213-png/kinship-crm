import { Database } from 'bun:sqlite'

// Minimal D1Database stand-in backed by bun:sqlite, for Worker tests only.
// Covers the calls the Worker makes: prepare, bind, first, all, run, batch.
type SqlValue = string | number | null | Uint8Array

function normalize(value: unknown): SqlValue {
  if (value === undefined) return null
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value === null || typeof value === 'string' || typeof value === 'number') return value
  if (value instanceof Uint8Array) return value
  return String(value)
}

class FakeStatement {
  constructor(
    private db: Database,
    private sql: string,
    private params: SqlValue[] = [],
  ) {}

  bind(...values: unknown[]) {
    return new FakeStatement(this.db, this.sql, values.map(normalize))
  }

  private query() {
    return this.db.query(this.sql)
  }

  private isRead() {
    return /^\s*(SELECT|WITH|PRAGMA|EXPLAIN)\b/i.test(this.sql)
  }

  async first<T = Record<string, unknown>>(column?: string): Promise<T | null> {
    const row = this.query().get(...this.params) as Record<string, unknown> | null
    if (!row) return null
    if (column) return (row[column] ?? null) as T
    return row as T
  }

  async all<T = Record<string, unknown>>() {
    const results = this.query().all(...this.params) as T[]
    return { results, success: true, meta: { changes: 0, duration: 0, last_row_id: 0, served_by: 'fake-d1', size_after: 0, rows_read: results.length, rows_written: 0, changed_db: false } }
  }

  async run() {
    if (this.isRead()) {
      const results = this.query().all(...this.params)
      return { results, success: true, meta: { changes: 0, last_row_id: 0 } }
    }
    let changes = 0
    let lastRowId = 0
    const trimmed = this.sql.trim().toUpperCase()
    if (trimmed.startsWith('INSERT') || trimmed.startsWith('UPDATE') || trimmed.startsWith('DELETE') || trimmed.startsWith('REPLACE')) {
      const info = this.query().run(...this.params)
      changes = Number(info.changes ?? 0)
      lastRowId = Number(info.lastInsertRowid ?? 0)
    } else {
      this.db.exec(this.sql)
    }
    return { results: [], success: true, meta: { changes, last_row_id: lastRowId } }
  }
}

export class FakeD1 {
  db = new Database(':memory:')

  prepare(sql: string) {
    return new FakeStatement(this.db, sql)
  }

  async batch(statements: FakeStatement[]) {
    const results = []
    for (const statement of statements) {
      results.push(await statement.run())
    }
    return results
  }

  async exec(sql: string) {
    this.db.exec(sql)
    return { count: 1, duration: 0 }
  }

  close() {
    this.db.close()
  }
}

export function asD1(fake: FakeD1): D1Database {
  return fake as unknown as D1Database
}
