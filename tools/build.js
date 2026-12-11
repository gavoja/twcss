import { context } from 'esbuild'
import { copyFile } from 'node:fs/promises'
import { serve } from '@gavoja/liveserve'

const IS_DEV = process.argv.includes('--dev')

// if (process.argv.includes('--dev')) {
//   const dev = await context({
//     ...bundleOptions,
//     entryPoints: ['src/twcss.min.js', 'src/test.js', 'src/benchmark-inline.js', 'src/benchmark-twcss.js'],
//     outdir: 'static',
//     write: false,
//     sourcemap: 'inline',
//     banner: { js: "new EventSource('/esbuild').addEventListener('change', () => location.reload());" },
//   })
//   await dev.watch()
//   const { port } = await dev.serve({ servedir: 'static', host: '127.0.0.1', port: 3000 })
//   console.log(`Development server: http://127.0.0.1:${port}`)
// } else {
//   await build({
//     ...bundleOptions,
//     entryPoints: ['src/twcss.min.js'],
//     outfile: 'target/twcss.min.js',
//     minify: true,
//   })
//   await copyFile('static/index.html', 'target/index.html')
// }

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
    await copyFile('static/index.html', 'target/index.html')
    await copyFile('static/twcss.js', 'target/twcss.js')
  }
}

if (import.meta.main) {
  await build()
}
