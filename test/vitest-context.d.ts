declare module 'vitest' {
  export interface ProvidedContext {
    workerDatabases: string[];
  }
}

export {};
