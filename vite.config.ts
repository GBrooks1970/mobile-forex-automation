import { defineConfig } from 'vite';

/** Resolve Vite base path: '/' locally and in Playwright; subpath in Pages builds. */
export function resolveBasePath(
  env: Readonly<Record<string, string | undefined>> = process.env,
): string {
  return env['VITE_BASE_PATH'] ?? '/';
}

// Local development and Playwright preview run at `/`. The Pages workflow
// supplies the repository sub-path so emitted asset URLs work at the public URL.
export default defineConfig({
  base: resolveBasePath(),
});
