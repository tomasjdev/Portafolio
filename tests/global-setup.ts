import { buildSite } from './helpers';

/** Builds the site once for the whole Vitest run, before any test file starts. */
export default function setup(): void {
  buildSite();
}
