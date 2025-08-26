/**
 * Definiciones de tipos para SQL.js
 * Definiciones propias para evitar dependencias npm problemáticas
 */

export interface SQLJSDatabase {
  run(sql: string, params?: any[]): void;
  exec(sql: string): any[];
  prepare(sql: string): SQLJSStatement;
  export(): Uint8Array;
  close(): void;
}

export interface SQLJSStatement {
  step(): boolean;
  getAsObject(params?: any[]): any;
  get(params?: any[]): any[];
  run(params?: any[]): void;
  bind(params?: any[]): void;
  free(): void;
}

export interface SQLJSStatic {
  Database: new (data?: ArrayLike<number>) => SQLJSDatabase;
}

export interface SQLJSConfig {
  locateFile?: (file: string) => string;
}

declare global {
  interface Window {
    initSqlJs: (config?: SQLJSConfig) => Promise<SQLJSStatic>;
  }
}
