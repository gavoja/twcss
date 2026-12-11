/* global DOMParser, HTMLElement, customElements */
import { init, tw } from 'twcss/compiler'
import { UTILS } from 'twcss/utils'
import { STATES, STRING_SIZES, QUERIES } from 'twcss/constants'

document.addEventListener('DOMContentLoaded', async () => {
  globalThis.tw = tw

  // Init TWCSS and extend.
  init(document, {
    classes: {
      foo: '{ width: 50px; height: 50px }',
      'hide-last-child': '> :last-child { display: none }',
      'animate-spin': '{ animation: spin 3s linear infinite }',
      'after': '{ content: "after" }',
      'active': '{ content: "active" }',
      'sm': '{ content: "sm" }',
      'xl': '{ content: "xl" }', // Custom
    },
    colors: {
      octarine: '0.9 0.4 20',
    },
    keyframes: {
      spin: 'to { transform: rotate(360deg) }',
    },
    queries: {
      xl: '@media screen and (min-width: 1280px)',
      'after': '[RESERVED]',
      'active': '[RESERVED]',
    },
    preflight: [
      'body { width: 1000px; margin: 0 auto }',
    ],
  })

  registerOuterInner()

  addTestDiv()
  addCustomElement('custom-element-1')
  const el = addCustomElement('custom-element-2')
  await delay(10)
  el.remove()

  addDivWithPrefixedClasses()
  addDivWithCustomClasses()
  addDivWithAllClasses()
})

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function register (name, renderFixture) {
  class CustomElement extends HTMLElement {
    constructor () {
      super()
      const root = this.attachShadow({ mode: 'open' })
      const fixture = new DOMParser().parseFromString(renderFixture(root), 'text/html')
      root.append(...fixture.body.childNodes)
    }
  }

  customElements.define(name, CustomElement)
}

function registerOuterInner () {
  // Every new registered root needs to be explicitly intialized with TWCSS.
  // - TWCSS does not detect newly registered elements that are already in the DOM.
  // - Some of them may not need TWCSS support and this is up to the user.
  register('inner-element-1', shadowRoot => {
    init(shadowRoot)
    return `
      <div tw="p-4 bg-fuchsia-300 border-2 rounded-md w-[300px]">
        Shadow DOM: custom-element-1
      </div>
    `
  })

  register('inner-element-2', shadowRoot => {
    const add = init(shadowRoot)
    const classes = add('p-4 bg-fuchsia-300 border-2 rounded-md w-[300px]', shadowRoot)
    return `
      <div class="${classes}">
        Shadow DOM: inner-element-2
      </div>
    `
  })

  register('outer-element', shadowRoot => {
    init(shadowRoot)
    return `
      <div tw="bg-[linear-gradient(90deg,_oklch(0.809_0.105_251.813),_oklch(0.656_0.241_354.308))] p-4 rounded-md border-2 space-y-4">
        <div>Shadow DOM: outer-element</div>
        <inner-element-1 tw="block"></inner-element-1>
        <inner-element-2 tw="block"></inner-element-2>
      </div>
    `
  })
}

function addTestDiv () {
  const innerDiv = document.createElement('div')
  innerDiv.setAttribute('tw', 'bg-violet-200 p-4 rounded-md w-[100px] h-[100px] border-2')
  innerDiv.textContent = 'Inner DIV'

  const div = document.createElement('div')
  const array = ['bg-violet-300 p-4 rounded-md', 'w-[calc(50%_-_50px)]', 'h-[200px]', false]
  div.setAttribute('tw', array)
  div.appendChild(innerDiv)

  document.body.appendChild(div)
  div.setAttribute('tw', `${div.getAttribute('tw')} border-2`)
}

function addDivWithAllClasses () {
  const classes = []

  // Iterate all utils.
  for (const [cls, value] of UTILS.entries()) {
    if (typeof value === 'string') {
      classes.push(cls)
      continue
    }

    if (value.string) {
      for (const str of Object.keys(STRING_SIZES)) {
        classes.push(`${cls}${str}`)
        classes.push(`-${cls}${str}`)
      }
    }

    if (value.number) {
      classes.push(`${cls}23`)
      classes.push(`-${cls}23`)
      classes.push(`md:hover:after:-${cls}45`)
    }

    if (value.fraction) {
      classes.push(`${cls}1/4`)
      classes.push(`-${cls}1/4`)
    }

    if (value.raw) {
      classes.push(`${cls}(--my-var)`)
      classes.push(`${cls}[inherit]`)
    }
  }

  // Some random custom classes.
  classes.push('font-[JetBrains_Mono]')
  classes.push('p-[1px_2px_3px_4px]')
  classes.push('bg-[url(https://picsum.photos/id/11/1280/720)]')

  const div = document.createElement('div')
  div.setAttribute('tw', classes.join(' '))
  div.textContent = 'All classes'
  document.body.appendChild(div)
}

function addDivWithPrefixedClasses () {
  const cls = 'hidden'
  const classes = [cls]

  for (const state of STATES.keys()) {
    classes.push(`${state}:${cls}`)
  }

  // Test multiple states.
  classes.push(`focus:hover:${cls}`)
  classes.push(`focus:hover:focus:${cls}`)

  for (const mq of QUERIES.keys()) {
    classes.push(`${mq}:${cls}`)
    for (const state of STATES.keys()) {
      classes.push(`${mq}:${state}:${cls}`)
    }
  }

  const div = document.createElement('div')
  div.setAttribute('tw', classes.join(' '))
  div.textContent = 'Prefixed classes'
  document.body.appendChild(div)
}

function addCustomElement (name) {
  register(name, () => `<div tw="bg-amber-300 p-4 rounded-md border-2">Shadow DOM: ${name}</div>`)
  const el = document.createElement(name)
  el.setAttribute('tw', 'block animate-fade')
  document.body.appendChild(el)

  return el
}

function addDivWithCustomClasses () {
  const div = document.createElement('div')
  div.setAttribute(
    'tw',
    'm-[30px] foo hide-last-child animate-spin bg-octarine/20 text-octarine xl:bg-red-300 flex items-center justify-center',
  )
  div.textContent = 'Spin'
  document.body.appendChild(div)
}

function delay (ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
