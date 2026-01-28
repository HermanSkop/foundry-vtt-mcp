import { defineConfig, type PluginOption } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'node:path';
import fs from 'node:fs';

const MODULE_ID = 'foundry-mcp-bridge';
const FOUNDRY_URL = process.env.FOUNDRY_URL ?? 'http://localhost:30001';

const copyModuleJson = (): PluginOption => ({
  name: 'copy-module-json',
  closeBundle() {
    const src = path.resolve(__dirname, 'module.json');
    const dest = path.resolve(__dirname, 'dist/module.json');
    fs.copyFileSync(src, dest);
    console.log('Copied module.json to dist/');
  },
});

const foundryHotReload = (): PluginOption => ({
  name: 'foundry-hot-reload',
  writeBundle() {
    const hotReloadFile = path.resolve(__dirname, 'dist/.hotreload');
    fs.writeFileSync(hotReloadFile, Date.now().toString());
    console.log('Triggered Foundry VTT hot reload');
  },
});

const copyStaticAssets = (): PluginOption => ({
  name: 'copy-static-assets',
  closeBundle() {
    const copyDir = (srcDir: string, destDir: string) => {
      if (!fs.existsSync(srcDir)) return;
      if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
      for (const file of fs.readdirSync(srcDir)) {
        const srcPath = path.join(srcDir, file);
        const destPath = path.join(destDir, file);
        if (fs.statSync(srcPath).isDirectory()) {
          copyDir(srcPath, destPath);
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    };

    copyDir(path.resolve(__dirname, 'lang'), path.resolve(__dirname, 'dist/lang'));
    copyDir(path.resolve(__dirname, 'styles'), path.resolve(__dirname, 'dist/styles'));
    copyDir(path.resolve(__dirname, 'templates'), path.resolve(__dirname, 'dist/templates'));
    console.log('Copied static assets to dist/');
  },
});

export default defineConfig(({ command }) => {
  const isServe = command === 'serve';

  return {
    root: isServe ? path.resolve(__dirname, 'dist') : 'src/',
    base: `/modules/${MODULE_ID}/`,
    publicDir: false,

    server: {
      port: 30002,
      strictPort: true,
      host: '0.0.0.0',
      open: false,
      proxy: {
        [`^(?!/modules/${MODULE_ID})`]: {
          target: FOUNDRY_URL,
          changeOrigin: true,
          ws: true,
        },
      },
      hmr: {
        port: 30002,
        host: 'localhost',
      },
    },

    build: isServe ? undefined : {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: false,
      sourcemap: true,
      lib: {
        name: MODULE_ID,
        entry: path.resolve(__dirname, 'src/main.ts'),
        formats: ['es'],
        fileName: 'main',
      },
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.name?.endsWith('.css')) {
              return `dm-ai-assistant.css`;
            }
            return assetInfo.name ?? 'asset';
          },
        },
      },
      watch: null,
    },

    plugins: [
      svelte({
        compilerOptions: {
          cssHash: ({ hash, css }) => `svelte-${MODULE_ID}-${hash(css)}`,
        },
      }),
      ...(isServe ? [] : [
        copyModuleJson(),
        copyStaticAssets(),
        foundryHotReload(),
      ]),
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@foundry-mcp/shared': path.resolve(__dirname, '../../shared/src'),
      },
    },
  };
});

