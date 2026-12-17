declare module 'node:sqlite' {
  export interface Database {
    run(sql: string, params: any, callback?: (this: RunResult, err: Error | null) => void): this;
    run(sql: string, callback?: (this: RunResult, err: Error | null) => void): this;
    get(sql: string, params: any, callback?: (this: Statement, err: Error | null, row: any) => void): this;
    get(sql: string, callback?: (this: Statement, err: Error | null, row: any) => void): this;
    all(sql: string, params: any, callback?: (this: Statement, err: Error | null, rows: any[]) => void): this;
    all(sql: string, callback?: (this: Statement, err: Error | null, rows: any[]) => void): this;
    exec(sql: string, callback?: (err: Error | null) => void): this;
    close(callback?: (err: Error | null) => void): void;
  }

  export interface RunResult {
    lastID: number;
    changes: number;
  }

  export interface Statement {
    bind(params: any, callback?: (err: Error | null) => void): this;
    reset(callback?: (err: Error | null) => void): this;
    finalize(callback?: (err: Error | null) => void): this;
    run(params: any, callback?: (err: Error | null) => void): this;
    get(params: any, callback?: (err: Error | null, row: any) => void): this;
    all(params: any, callback?: (err: Error | null, rows: any[]) => void): this;
  }

  export function verbose(): Database;
  export function Database(filename: string, callback?: (err: Error | null) => void): Database;
  export function Database(filename: string, mode?: number, callback?: (err: Error | null) => void): Database;
}
