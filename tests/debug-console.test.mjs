import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/components/Root/Root.tsx', import.meta.url), 'utf8');
function mount(debug, load) {
  const effects = [];
  const jsx = (Component, props) => typeof Component === 'function' ? Component(props) : null;
  const provider = ({ children }) => children;
  const react = { useEffect: fn => effects.push(fn), useState: value => [value, () => {}] };
  const modules = {
    react, 'react/jsx-runtime': { jsx, jsxs: jsx },
    '@tonconnect/ui-react': { TonConnectUIProvider: provider },
    '@/hooks/useSession': { TelegramSessionContext: { Provider: provider } },
  };
  // Keep dynamic imports controlled so late imports and failures can be exercised.
  const code = ts.transpileModule(source.replaceAll('import("eruda")', '__loadEruda()'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports = {};
  const webApp = {
    platform: 'ios', initDataUnsafe: { start_param: debug ? 'debug' : undefined },
    ready() {}, onEvent() {}, offEvent() {},
  };
  vm.runInNewContext(code, {
    URL, exports, require: id => modules[id] || {}, process: { env: { NODE_ENV: 'development' } },
    window: { location: { origin: 'https://example.invalid' }, Telegram: { WebApp: webApp } },
    __loadEruda: load, console,
  });
  exports.RootInner({ children: null });
  const cleanups = effects.map(fn => fn());
  return () => cleanups.forEach(fn => typeof fn === 'function' && fn());
}
const flush = () => new Promise(resolve => setImmediate(resolve));
test('ordinary launches never load the debug console', async () => {
  let loads = 0;
  const unmount = mount(false, async () => { loads++; return { default: { init() {} } }; });
  await flush();
  unmount();
  assert.equal(loads, 0);
});
test('debug launches initialize once and destroy on cleanup', async () => {
  let starts = 0, stops = 0;
  const unmount = mount(true, async () => ({ default: { init() { starts++; }, destroy() { stops++; } } }));
  await flush();
  assert.equal(starts, 1);
  unmount();
  assert.equal(stops, 1);
});

test('a debugger import resolving after unmount cannot create a console', async () => {
  let resolveImport, starts = 0;
  const pending = new Promise(resolve => { resolveImport = resolve; });
  const unmount = mount(true, () => pending);
  unmount();
  resolveImport({ default: { init() { starts++; }, destroy() {} } });
  await flush();
  assert.equal(starts, 0);
});
test('an unavailable optional debugger does not cause an unhandled rejection', async () => {
  const unmount = mount(true, () => Promise.reject(new Error('chunk unavailable')));
  await flush();
  unmount();
});
