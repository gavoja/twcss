import { context } from 'esbuild'
import { copyFile, mkdir, rm } from 'node:fs/promises'
import { serve } from '@gavoja/liveserve'

const IS_DEV = process.argv.includes('--dev')

async function build () {
  const ctx = await context({
    bundle: true,
    format: 'iife',
    entryPoints: ['src/twcss.js', 'src/test.js', 'src/benchmark-inline.js', 'src/benchmark-twcss.js'],
    outdir: 'static',
    minify: !IS_DEV,
    sourcemap: IS_DEV ? 'inline' : false,
  })

  if (IS_DEV) {
    await ctx.watch()
    await serve({ root: 'static' })
  } else {
    await ctx.rebuild()
    await ctx.dispose()
    await rm('target', { recursive: true, force: true })
    await mkdir('target')
    await copyFile('static/index.html', 'target/index.html')
    await copyFile('static/twcss.js', 'target/twcss.js')
  }
}

if (import.meta.main) {
  await build()
}
