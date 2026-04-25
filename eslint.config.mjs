import next from 'eslint-config-next';

/** ESLint 9 flat config. Run `npm run lint:eslint` to lint; `npm run lint` is TypeScript-only (Next.js 16 removed `next lint`). */
/** @type {import('eslint').Linter.Config[]} */
export default [...next];
