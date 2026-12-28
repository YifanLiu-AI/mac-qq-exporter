const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { checkFile, read, search, context } = require('./archive.cjs')

const load = (s, name = 'example.json') => read(name, Buffer.from(s))
const example = name => read(name, readFileSync(join(__dirname, '..', 'examples', name)))

test('find a time and meeting place in a real export shape', () => {
  const rows = example('outing.json')
  assert.equal(rows.length, 9)
  assert.deepEqual(search(rows, ' 北门 ', ''), [3, 6])
  assert.deepEqual(search(rows, '北门', '2026-04-17'), [3])
  assert.deepEqual(search(rows, '小禾', ''), [2, 5, 8])
  assert.deepEqual(search(rows, '🍪'), [5])
  assert.equal(rows[8].text.split('\n').length, 2)
  const group = context(rows, 3)
  assert.equal(group.length, 7)
  assert.equal(group[2].row.text, '明天在哪里集合呀？')
  assert.match(group.find(r => r.selected).row.text, /8:30/)
  assert.match(group[4].row.text, /天桥/)
})

test('context uses source positions at both edges and with duplicate text', () => {
  const rows = load('["a","b","b","a","b","c"]')
  assert.deepEqual(context(rows, 0).map(r => r.index), [0,1,2,3])
  assert.deepEqual(context(rows, 5).map(r => r.index), [2,3,4,5])
  assert.equal(context(rows, 4).find(r => r.selected).index, 4)
  assert.deepEqual(context(rows, -1), [])
})

test('QCE text with labels, multiline, CRLF and a footer', () => {
  const rows = example('outing.txt')
  assert.equal(rows.length, 3)
  assert.equal(rows[2].text, '地铁 2 号口出来往左走，\n过天桥就到。')
  assert.deepEqual(search(rows, '北门', '2026-04-17'), [1])
  assert.equal(rows[1].sender, '小屿')
  const file = '\ufeff[1]\r\n[班长] A：\r\n时间： 2024/2/29 18:01\r\n内容: 👋\r\n========\r\n 导出完成\r\n========\r\n'
  assert.deepEqual(load(file, 'in.TXT'), [
    { sender: '[班长] A', time:'2024-02-29 18:01', day:'2024-02-29', text:'👋' }
  ])
})

test('ordinary lines, sender labels and literal queries', () => {
  const rows = load('a\n\n[2026-4-2 11:05] Joe: 天气(晴)\nhello\n2026年4月3日 Bob：Ok', 'in.txt')
  assert.deepEqual(search(rows, 'joe'), [1])
  assert.deepEqual(search(rows, '(晴)', '2026-04-02'), [1])
  assert.deepEqual(search(rows, 'ok', '2026-04-03'), [3])
  assert.deepEqual(search(rows, '.', ''), [])
  assert.equal(rows[0].day, '')
})

test('JSON array and nested content remain text, including HTML', () => {
  const sample = [{sender:'A', text:'<b>hello</b>'}, {sender:{nickname:'B'},content:'👋'},
    {name:'C',message:'bye'}, {content:{resources:[{}]}}, {system:true,content:{}},
    {content:{elements:[{}]}}]
  const rows = load(JSON.stringify(sample))
  assert.deepEqual(rows.map(r => r.text), ['<b>hello</b>', '👋','bye','[附件]','[系统消息]','[非文字消息]'])
  assert.deepEqual(rows.slice(0,3).map(r => r.sender), ['A','B','C'])
})

test('prefer wall time, group epoch seconds and milliseconds by local day', () => {
  const stamp = new Date(2024, 2, 2, 4, 5).valueOf()
  const rows = load(JSON.stringify([
    {time:'2024-02-29T22:01:12+08:00',timestamp:stamp,text:'1'},
    {timestamp:stamp,text:'2'},{timestamp:stamp/1000,text:'3'},
    {time:'2024-02-31',text:'4'}
  ]))
  assert.deepEqual(rows.map(r => r.day), ['2024-02-29', '2024-03-02','2024-03-02',''])
})

test('do not return a partial archive after a malformed entry', () => {
  assert.throws(() => load('["开头", {}]'), /第 2 条/)
  assert.throws(() => load('[]'), /没有找到/)
  assert.throws(() => load('{}'), /messages/)
  assert.throws(() => load('{'), /JSON 格式/)
  assert.throws(() => load('  ', 'a.txt'), /没有找到/)
  assert.throws(() => read('a.txt', Uint8Array.of(255)), /UTF-8/)
  assert.throws(() => load('a\0b', 'a.txt'), /UTF-8/)
  assert.throws(() => load('a', 'a.jpg'), /请选择/)
})

test('apply limits before file I/O and during parsing', () => {
  assert.doesNotThrow(() => checkFile('x.json', 16 * 1024 ** 2))
  assert.throws(() => checkFile('x.json', 16 * 1024 ** 2 + 1), /16 MiB/)
  assert.throws(() => load('文字\n'.repeat(50001), 'x.txt'), /5 万条/)
  assert.equal(load('a\n'.repeat(50000), 'x.txt').length, 50000)
  assert.throws(() => load(JSON.stringify(Array(50001).fill('a'))), /消息超过 5 万条/)
  assert.throws(() => load('时间：1\n内容：a\n'.repeat(50001), 'x.txt'), /消息超过 5 万条/)
})

test('TXT accepts 300000 lines in a single message and rejects one more line', () => {
  const text = '时间：2026-04-17 20:09\r\n内容：集合' + '\r\n'.repeat(299998) + '北门'
  const rows = load(text, 'x.TXT')
  assert.equal(rows.length, 1)
  assert.ok(rows[0].text.endsWith('北门'))
  assert.throws(() => load(text + '\n', 'x.txt'), /TXT 超过 30 万行/)
  assert.equal(load('\n'.repeat(300001) + '["北门"]')[0].text, '北门')
})

test('a short file with 43000 seven-line records reports only the TXT line limit', () => {
  const segment = '小雨：\n时间：12:00\n内容：集合\n北门\n南门\n西门\n东门'
  const text = Array(43000).fill(segment).join('\n')
  assert.ok(Buffer.byteLength(text) < 16 * 1024 ** 2)
  assert.throws(() => load(text, 'x.txt'), error => {
    assert.match(error.message, /TXT 超过 30 万行/)
    assert.doesNotMatch(error.message, /16 MiB|5 万条/)
    return true
  })
})

test('segmented exports preserve spaces, source order and explicit text', () => {
  const elements = [
    {textElement: {content: '北门'}}, {text: ' '}, {data: {text: '08:30'}},
    {image: 'asset.png'}, ' 👋'
  ]
  const rows = load(JSON.stringify({messages: [
    {content: {elements}}, {content: {text: '优先显示原文', elements}},
    {content: {elements: [{image:'asset.png'}], resources: [{}]}}
  ]}))
  assert.deepEqual(rows.map(x => x.text), ['北门 08:30 👋', '优先显示原文', '[附件]'])
  assert.deepEqual(search(rows, '北门 08:30'), [0])
})

test('status-only messages stay placeholders when fragments are present', () => {
  const content = {elements: [{text:'片段'}]}
  const rows = load(JSON.stringify([{recalled:true, content}, {system:true, content}]))
  assert.deepEqual(rows.map(x => x.text), ['[已撤回]', '[系统消息]'])
})

// Keep the portable reader's controls in the same test run as its parser.
// Only the in-repository fictional example is loaded.
function readerUI() {
  const page = readFileSync(join(__dirname, 'index.html'), 'utf8')
  const ui = { focused: null }
  const node = () => ({
    value: '', children: [], attributes: {},
    append(...items) { this.children.push(...items) },
    replaceChildren(...items) { this.children = items },
    setAttribute(key, value) { this.attributes[key] = value },
    querySelector(selector) {
      return this.children.find(child => selector === '.current'
        ? child.className === 'current' : child.attributes['aria-current'] === 'true')
    },
    focus() { ui.focused = this },
    click() { this.clicked = true },
    getBoundingClientRect() { return { top: 0 } },
    scrollIntoView() {},
  })
  const controls = Object.fromEntries([...page.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, node()]))
  controls.example.textContent = readFileSync(join(__dirname, '..', 'examples', 'outing.json'), 'utf8')
  require('node:vm').runInNewContext(readFileSync(join(__dirname, 'reader.js'), 'utf8'), {
    document: { getElementById: id => controls[id], createElement: node, createDocumentFragment: node },
    window: { matchMedia: () => ({ matches: true }), addEventListener() {} },
    Archive: require('./archive.cjs'), TextEncoder, DOMException, clearTimeout, setTimeout,
  })
  return { ui, controls }
}

test('reader restores keyboard focus after a result, empty filter and clear', () => {
  const { ui, controls: c } = readerUI()
  c.sample.onclick()
  assert.equal(ui.focused, c.query)
  assert.equal(c.query.value, '北门')
  const hit = c.results.children[0]
  hit.onclick()
  assert.equal(ui.focused, c.reading)
  c.return.onclick()
  assert.equal(ui.focused, hit)
  c.date.value = '1800-01-01'
  c.date.onchange()
  assert.equal(c.reading.hidden, true)
  c.results.children[0].onclick()
  assert.equal(c.reading.hidden, false)
  assert.equal(c.date.value, '')
  assert.equal(c.query.value, '')
  assert.equal(ui.focused, c.query)
  c.clear.onclick()
  assert.equal(ui.focused, c.choose)
  assert.equal(c.open.hidden, true)
  assert.equal(c.context.children.length, 0)
})

test('reader offers retry without discarding the current selection on a bad file', async () => {
  const { ui, controls: c } = readerUI()
  c.sample.onclick()
  const hit = c.results.children[0]
  c.file.files = [{ name: 'not-text.mp4', size: 1 }]
  await c.file.onchange()
  assert.equal(c.failure.hidden, false)
  assert.equal(c.progress.hidden, true)
  assert.equal(c.results.children[0], hit)
  assert.equal(ui.focused, c.retry)
  c.retry.onclick()
  assert.equal(c.file.clicked, true)
  c.clear.onclick()
  assert.equal(c.failure.hidden, true)
})

test('reader pagination, boundary controls and later file selections keep the active file', async () => {
  const { ui, controls: c } = readerUI()
  const text = Array.from({ length: 25 }, (_, i) => 'line ' + i).join('\n')
  const bytes = Buffer.from(text)
  c.file.files = [{ name: 'list.txt', size: bytes.length, arrayBuffer: async () => bytes }]
  await c.file.onchange()
  assert.equal(c.pages.hidden, false)
  assert.equal(c.date.disabled, true)
  assert.equal(c.results.children.length, 24)
  c.next.onclick()
  assert.equal(c.page.textContent, '2 / 2')
  assert.equal(c.results.children.length, 1)
  assert.equal(ui.focused, c.results.children[0])
  c.prevMsg.onclick()
  c.nextMsg.onclick()
  assert.equal(ui.focused, c.prevMsg)
  c.back.onclick()
  assert.equal(c.page.textContent, '1 / 2')
  assert.equal(ui.focused, c.results.children[0])
  let finish
  c.file.files = [{ name: 'slow.txt', size: 3, arrayBuffer: () => new Promise(resolve => { finish = resolve }) }]
  const pending = c.file.onchange()
  c.clear.onclick()
  c.sample.onclick()
  finish(Buffer.from('old'))
  await pending
  assert.equal(c.title.textContent, '周六散步小组')
  assert.equal(c.query.value, '北门')
})
