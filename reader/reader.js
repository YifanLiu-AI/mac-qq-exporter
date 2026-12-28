(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const PAGE = 24
  const size = window.matchMedia('(max-width: 740px)')
  let rows = []
  let matches = []
  let selected = -1
  let current = -1
  let offset = 0
  let generation = 0
  let timer

  function el(tag, text, className) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }

  function excerpt(value, length) {
    const needle = $('query').value.trim().toLowerCase()
    const pos = needle ? value.toLowerCase().indexOf(needle) : -1
    const start = value.length <= length ? 0 : Math.max(0, pos - Math.floor(length / 3))
    const end = start + Math.max(length, needle.length + 50)
    const text = value.slice(start, end)
    const part = document.createDocumentFragment()
    if (start) part.append('…')
    if (pos >= start) {
      const i = pos - start
      part.append(text.slice(0,i), el('mark', text.slice(i, i+needle.length)), text.slice(i+needle.length))
    } else part.append(text)
    if (end < value.length) part.append('…')
    return part
  }

  function meta(row, i) {
    const line = el('span', null, 'meta')
    const sender = el('strong')
    sender.append(excerpt(row.sender || '记录 ' + (i+1), 80))
    line.append(sender, el('span', row.time.slice(0, 64)))
    return line
  }

  function readAt(index) {
    current = index
    const panel = $('context')
    panel.replaceChildren()
    $('where').textContent = index < 0 ? '对话原文' : '原文 · 第 ' + (index+1) + ' 条'
    $('prevMsg').disabled = index <= 0
    $('nextMsg').disabled = index < 0 || index >= rows.length-1
    $('contextNote').hidden = $('reading').hidden = index < 0
    if (index < 0) return
    for (const item of Archive.context(rows, index)) {
      const card = el('article', null, item.selected ? 'current' : '')
      const text = el('p')
      text.append(excerpt(item.row.text, 2000))
      card.append(meta(item.row, item.index), text)
      if (item.row.text.length > 2000) {
        const show = el('button', '展开整条')
        show.onclick = () => {
          text.textContent = item.row.text
          text.tabIndex = -1
          text.focus()
          show.remove()
        }
        card.append(show)
      }
      panel.append(card)
    }
    const focus = panel.querySelector('.current')
    const top = focus.getBoundingClientRect().top - panel.getBoundingClientRect().top
    panel.scrollTop = Math.max(0, top - Math.max(0, (panel.clientHeight - focus.offsetHeight) / 2))
  }

  function displayPage() {
    const hits = $('results')
    hits.replaceChildren()
    $('count').textContent = matches.length ? '找到 ' + matches.length + ' 条' : '没找到匹配的消息'
    $('page').textContent = matches.length ? (offset/PAGE+1) + ' / ' + Math.ceil(matches.length/PAGE) : ''
    $('pages').hidden = matches.length <= PAGE
    $('back').disabled = offset === 0
    $('next').disabled = offset + PAGE >= matches.length
    if (!matches.length) {
      const all = el('button', '查看全部记录')
      all.onclick = resetFilters
      hits.append(all)
    }
    selected = matches[offset] ?? -1
    for (const i of matches.slice(offset, offset+PAGE)) {
      const button = el('button',null,'hit')
      button.setAttribute('aria-current',String(i === selected))
      button.append(meta(rows[i],i), excerpt(rows[i].text, 96))
      button.onclick = () => {
        hits.querySelector('[aria-current="true"]')?.setAttribute('aria-current','false')
        button.setAttribute('aria-current','true')
        selected = i
        readAt(i)
        if (size.matches) {
          $('reading').focus({ preventScroll: true })
          $('reading').scrollIntoView({ block: 'start' })
        }
      }
      hits.append(button)
    }
    hits.scrollTop = 0
    readAt(selected)
  }

  function filter() {
    clearTimeout(timer)
    matches = Archive.search(rows, $('query').value, $('date').value)
    offset = 0
    displayPage()
  }

  function notice(message = '') {
    $('error').textContent = message
    $('failure').hidden = !message
    if (message) $('retry').focus()
  }

  function show(name, parsed, example = false) {
    rows = parsed
    $('title').textContent = name
    $('total').textContent = (example ? '虚构示例 · ' : '') + rows.length + ' 条记录'
    $('welcome').hidden = true
    $('book').hidden = false
    $('open').hidden = $('clear').hidden = false
    $('date').value = ''
    $('query').value = example ? '北门' : ''
    $('date').disabled = !rows.some(r => r.day)
    $('dateLabel').textContent = $('date').disabled ? '无可用日期' : '消息日期'
    notice()
    filter()
    $('query').focus()
  }

  function clear() {
    generation++
    clearTimeout(timer)
    $('progress').hidden = true
    rows = []
    matches = []
    offset = 0
    selected = current = -1
    for (const id of ['file','date','query']) $(id).value = ''
    for (const id of ['title','total','page','count','results','context','where']) $(id).replaceChildren()
    $('welcome').hidden = false
    $('book').hidden = true
    $('open').hidden = $('clear').hidden = true
    notice()
  }

  $('file').onchange = async () => {
    const file = $('file').files[0]
    if (!file) return
    $('file').value = ''
    const id = ++generation
    $('progress').hidden = false
    notice()
    try {
      Archive.checkFile(file.name, file.size)
      const bytes = await file.arrayBuffer()
      if (id !== generation) return
      show(file.name, Archive.read(file.name, bytes))
    } catch (error) {
      if (id === generation) {
        notice((error instanceof DOMException ? '文件打开失败，请确认文件还在本机。' : error.message)
          + (rows.length ? ' 当前记录仍在。' : ''))
      }
    } finally {
      if (id === generation) $('progress').hidden = true
    }
  }

  function resetFilters() {
    $('query').value = ''
    $('date').value = ''
    filter()
    $('query').focus()
  }

  function focusResult() {
    const selectedResult = $('results').querySelector('[aria-current="true"]')
    if (!selectedResult) return
    selectedResult.focus({ preventScroll: true })
    selectedResult.scrollIntoView({ block: 'nearest' })
  }

  $('retry').onclick = $('open').onclick = $('choose').onclick = () => $('file').click()
  $('sample').onclick = () => {
    generation++
    $('progress').hidden = true
    const bytes = new TextEncoder().encode($('example').textContent)
    show('周六散步小组', Archive.read('outing.json', bytes), true)
  }
  $('clear').onclick = () => {
    clear()
    $('choose').focus()
  }
  $('query').oninput = () => { clearTimeout(timer); timer = setTimeout(filter, 120) }
  $('date').onchange = filter
  $('reset').onclick = resetFilters
  $('back').onclick = () => { offset -= PAGE; displayPage(); focusResult() }
  $('next').onclick = () => { offset += PAGE; displayPage(); focusResult() }
  $('prevMsg').onclick = () => {
    readAt(current-1)
    if ($('prevMsg').disabled) $('nextMsg').focus()
  }
  $('nextMsg').onclick = () => {
    readAt(current+1)
    if ($('nextMsg').disabled) $('prevMsg').focus()
  }
  $('return').onclick = focusResult
  window.addEventListener('pagehide', clear)
  clear()
})()
