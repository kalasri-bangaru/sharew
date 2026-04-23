'use client';

/**
 * Barrel file for Firebase functionality.
 * Implementation logic is moved to leaf nodes (like init.ts) to prevent circular dependencies.
 */

export * from './init';
export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';

