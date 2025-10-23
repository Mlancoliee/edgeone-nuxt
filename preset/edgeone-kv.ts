import { defineDriver, joinKeys } from 'unstorage';
import { createError } from 'unstorage/drivers/utils/index';

interface ListResult {
  complete: boolean;
  cursor: string;
  keys: Array<ListKey>;
}
interface ListKey {
  key: string;
}
declare class KVNamespace {
  put(key: string, value: string | ArrayBuffer | ArrayBufferView | ReadableStream): Promise<void>;
  get(
    key: string,
    object?: { type: string }
  ): Promise<string | object | ArrayBuffer | ReadableStream>;
  delete(key: string): Promise<void>;
  list(config: { prefix?: string; limit?: number; cursor?: string }): Promise<ListResult>;
}

export function getBinding(binding: string | KVNamespace): KVNamespace {
  let bindingName = '[binding]';
  if (typeof binding === 'string') {
    bindingName = binding;

    // @ts-expect-error
    binding = (globalThis[bindingName] ||
      // @ts-expect-error
      globalThis.__env__?.[bindingName] ||
      // @ts-expect-error
      global[bindingName]) as KVNamespace;
  }
  if (!binding) {
    throw createError('edgeone', `Invalid binding \`${bindingName}\`: \`${binding}\``);
  }
  for (const key of ['get', 'put', 'delete']) {
    if (!(key in binding)) {
      throw createError('edgeone', `Invalid binding \`${bindingName}\`: \`${key}\` key is missing`);
    }
  }
  return binding;
}
export function getKVBinding(binding = 'STORAGE') {
  return getBinding(binding);
}

const DRIVER_NAME = 'edgeone-kv';
export default defineDriver(opts => {
  const r = (key = '') => (opts.base ? joinKeys(opts.base, key) : key);

  async function getKeys(base = '') {
    base = r(base);
    const binding = getKVBinding(opts.binding);
    const keys: Array<ListKey> = [];
    let cursor: string | undefined = void 0;
    do {
      const kvList = await binding.list({ prefix: base || void 0, cursor });
      keys.push(...kvList.keys);
      cursor = kvList.complete ? void 0 : kvList.cursor;
    } while (cursor);
    return keys.map(key => key.key);
  }
  return {
    name: DRIVER_NAME,
    options: opts,
    getInstance: () => getKVBinding(opts.binding),
    async hasItem(key) {
      key = r(key);
      const binding = getKVBinding(opts.binding);
      return (await binding.get(key)) !== null;
    },
    getItem(key) {
      key = r(key);
      const binding = getKVBinding(opts.binding);
      return binding.get(key);
    },
    setItem(key, value) {
      key = r(key);
      const binding = getKVBinding(opts.binding);
      return binding.put(key, value);
    },
    removeItem(key) {
      key = r(key);
      const binding = getKVBinding(opts.binding);
      return binding.delete(key);
    },
    async getKeys(base) {
      const keys = await getKeys(base);
      return keys.map(key => (opts.base ? key.slice(opts.base.length) : key));
    },
    async clear(base) {
      const binding = getKVBinding(opts.binding);
      const keys = await getKeys(base);
      await Promise.all(keys.map(key => binding.delete(key)));
    }
  };
});
