import { readFileSync } from 'node:fs'
import { defineConfig } from 'tsup'

/**
 * 宿主是 Node ESM。客户端被已安装的 dsh-client-modules 当作经典脚本下发，
 * 必须注册 window.__ModuleLoader__.load，函数体内用 CJS 的 require/exports
 * （与 dsh-tauri-trust-mode 的产物一致）。源码两边都是 ESM。
 */
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { name: string }
const id = JSON.stringify(pkg.name)

const external = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  /^@deepseek-ai\//,
]

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: 'esm',
    outDir: 'dist',
    dts: true,
    clean: false,
    sourcemap: true,
    platform: 'node',
    target: 'es2022',
    shims: false,
    external,
  },
  {
    entry: { client: 'src/client/index.ts' },
    format: 'cjs',
    outDir: 'dist',
    dts: true,
    clean: false,
    sourcemap: true,
    platform: 'browser',
    target: 'es2022',
    shims: false,
    splitting: false,
    external,
    outExtension() {
      return { js: '.js' }
    },
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    banner: {
      js: `window.__ModuleLoader__.load({id:${id},factory:(require)=>{var module={exports:{}};var exports=module.exports;`,
    },
    footer: {
      js: 'return module.exports;}});',
    },
  },
])
