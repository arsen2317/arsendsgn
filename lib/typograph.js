// Typograph: non-breaking spaces so short words never hang at the end of a line («в | МТС», «a | design»).
// Runs on the DOM of the whole site (components/Typograph.js in app/layout.js) and re-applies to anything React
// renders later (language switch, menus), so write copy with normal spaces. Inputs, code and contenteditable are
// skipped; mark an element with data-no-typograph to opt out. Same rules as the vacations prototype + short English words.

const NBSP = '\u00a0'
const LETTER = 'A-Za-zА-Яа-яЁё'

// Prepositions, conjunctions and particles longer than two letters that also stick to the next word
// (every 1–2-letter word, Russian or English, is covered by the regex itself)
const SHORT_WORDS = [
  'для', 'без', 'при', 'над', 'под', 'про', 'обо', 'изо', 'как', 'или', 'что', 'это', 'все', 'всё', 'его', 'еще', 'ещё', 'уже', 'так', 'чем', 'том', 'тем',
  'the', 'and', 'for', 'but', 'nor', 'via', 'with', 'from', 'into', 'onto',
]
const SHORT = `[${LETTER}]{1,2}|${SHORT_WORDS.map(w => `${w}|${w[0].toUpperCase()}${w.slice(1)}`).join('|')}`

const RULES = [
  // 1–2-буквенные слова и короткие предлоги — неразрывный пробел после них (в начале строки, после пробела, скобки, кавычки)
  [new RegExp(`(?<=^|[\\s${NBSP}(«"„])(${SHORT}) (?=[^\\s]|$)`, 'g'), `$1${NBSP}`],
  // частицы «ли», «же», «бы» — неразрывный пробел перед ними
  [new RegExp(` (?=(ли|же|ж|бы|б)(?![${LETTER}]))`, 'g'), NBSP],
  // тире не начинает строку
  [/ (?=[—–])/g, NBSP],
  // число и то, что после него: «6 млн», «4 из 6», «3 471 905», «20 %»
  [new RegExp(`(?<=\\d) (?=[\\d${LETTER}%₽])`, 'g'), NBSP],
  // инициалы и сокращения: «т. е.», «п. п.»
  [new RegExp(`(?<=(^|[\\s${NBSP}])[${LETTER}]{1,3}\\.) (?=[${LETTER}]{1,3}\\.)`, 'g'), NBSP],
]

export function typograph(text) {
  if (!text || !text.includes(' ')) return text
  return RULES.reduce((t, [re, to]) => t.replace(re, to), text)
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT'])

function skipped(node) {
  for (let el = node.parentElement; el; el = el.parentElement) {
    if (SKIP.has(el.tagName) || el.isContentEditable || el.hasAttribute('data-no-typograph')) return true
  }
  return false
}

function fixTextNode(node) {
  if (skipped(node)) return
  const next = typograph(node.nodeValue)
  if (next !== node.nodeValue) node.nodeValue = next // повторный вызов ничего не меняет, поэтому цикла нет
}

function fixTree(root) {
  if (root.nodeType === Node.TEXT_NODE) { fixTextNode(root); return }
  if (root.nodeType !== Node.ELEMENT_NODE || SKIP.has(root.tagName)) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) fixTextNode(n)
}

export function installTypograph(root = document.body) {
  fixTree(root)
  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.type === 'characterData') fixTextNode(m.target)
      else m.addedNodes.forEach(fixTree)
    }
  })
  observer.observe(root, { childList: true, subtree: true, characterData: true })
  return () => observer.disconnect()
}
