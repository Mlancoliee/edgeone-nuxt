import './edgeone';
import type { Nitro, NitroPreset } from 'nitropack';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { join, parse, relative } from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

export default <NitroPreset>{
  entry: fileURLToPath(new URL('./entry.ts', import.meta.url)),
  static: false,
  prerender: {
    // 404.html 预渲染
    routes: ['/404.html']
  },
  commands: {
    preview: 'edgeone pages dev',
    deploy: ''
  },
  hooks: {
    compiled(nitro: Nitro) {
      const { serverDir } = nitro.options.output;
      const nodeFunctionDir = join(process.cwd(), 'node-functions');
      rmSync(nodeFunctionDir, { recursive: true, force: true });
      mkdirSync(nodeFunctionDir, { recursive: true });
      rmSync('dist', { recursive: true, force: true });

      execSync(`npx @vercel/ncc build ${serverDir}/index.mjs -o dist -m -a`, {
        stdio: 'inherit'
      });

      // 获取路由表
      const routes = nitro.options.ssrRoutes;
      if (nitro.options.edgeone?.routes) {
        routes.push(...nitro.options.edgeone.routes);
      }
      if (nitro.scannedHandlers.length > 0) {
        nitro.scannedHandlers.forEach(handler => {
          if (handler.route) {
            routes.push(handler.route);
          }
        });
      }
      console.log(routes);
      routes.forEach(route => {
        const p = parse(route);
        mkdirSync(join(nodeFunctionDir, p.dir), { recursive: true });
        let fileName = '';
        if (p.base === '') {
          fileName = `index.ts`;
        } else if (p.base.startsWith(':')) {
          fileName = `[${p.base.slice(1)}].ts`;
        } else if (p.base.startsWith('**:')) {
          fileName = `[[${p.base.slice(3)}]].ts`;
        } else {
          fileName = `${p.base}.ts`;
        }
        const path1 = relative(
          join(nodeFunctionDir, p.dir, fileName, '..'),
          join('dist/index.mjs')
        ).replaceAll('\\', '/');

        writeFileSync(join(nodeFunctionDir, p.dir, fileName), file(path1));
      });
    }
  }
};

function file(file: string) {
  return `import fetch from '${file}';
export default function onRequest(event: { request: any; env: Record<string, any> }) {
  return fetch(event);
}`;
}
