import express from 'express';
import type { Express } from 'express';
import { createApp } from '../../src/app.js';

let app: Express | null = null;

export function getTestApp(): Express {
  if (!app) {
    app = createApp();
  }
  return app;
}

export function createFreshApp(): Express {
  return createApp();
}
