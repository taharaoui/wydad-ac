// Lets unit tests import server modules (lib/cms/…). The 'server-only' marker throws outside React
// Server Components; Next resolves it to its empty module on the server, and so do the tests.
import Module, { createRequire, register } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const empty = path.join(path.dirname(require.resolve('server-only')), 'empty.js');

// TypeScript files run as CommonJS (tsx)…
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  return request === 'server-only' ? empty : resolveFilename.call(this, request, ...rest);
};

// …and ES modules go through the loader hooks
register(
  'data:text/javascript,' +
    encodeURIComponent(`export async function resolve(specifier, context, next) {
      return specifier === 'server-only' ? { url: ${JSON.stringify(pathToFileURL(empty).href)}, shortCircuit: true } : next(specifier, context);
    }`),
);
