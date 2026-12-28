/* The same parser runs in the portable reader and in node --test. */
const Archive = (() => {
  'use strict'
  const MAX_BYTES = 16 * 1024 * 1024
  const MAX_ROWS = 50000
  const MAX_TEXT_LINES = 300000
  const DAY = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?=[ T]|$)/
  const TOO_LARGE = '文件超过 16 MiB。请先按月份拆成小文件。'
  const TOO_MANY_ROWS = '消息超过 5 万条。请先按月份拆成小文件。'
  const TOO_MANY_LINES = 'TXT 超过 30 万行，空行也计入总数。请在两条消息之间拆分文件。'
  const NONE = '没有找到可读的消息。请换一份含文字的 TXT 或消息数组 JSON。'
  const pad = n => String(n).padStart(2, '0')
  const pick = (...args) => args.find(s => typeof s === 'string' && s.trim()) || ''

  function calendar(value) {
    const raw = String(value ?? '').trim()
    if (/^(?:\d{10}|\d{13})$/.test(raw)) {
      const dt = new Date(Number(raw) * (raw.length === 10 ? 1000 : 1))
      const day = [dt.getFullYear(), pad(dt.getMonth()+1), pad(dt.getDate())].join('-')
      return { day, time: day + ' ' + dt.toTimeString().slice(0, 8) }
    }
    const fields = DAY.exec(raw)
    if (fields) {
      const day = [fields[1], pad(fields[2]), pad(fields[3])].join('-')
      const date = new Date(day + 'T00:00:00Z')
      if (Number.isFinite(date.valueOf()) && date.toISOString().startsWith(day)) {
        return { day, time: day + raw.slice(fields[0].length).replace(/^T/, ' ') }
      }
    }
    return { day: '', time: raw }
  }

  function messageText(item) {
    const content = item?.content
    const direct = pick(content?.text, content, item?.text, item?.message)
    if (direct) return direct
    // Respect explicit status markers before inspecting structured fragments.
    if (item?.recalled === true) return '[已撤回]'
    if (item?.system === true) return '[系统消息]'
    const parts = Array.isArray(content?.elements) ? content.elements : []
    const text = parts.map(part => {
      const values = [part?.textElement?.content, part?.text, part?.data?.text, part]
      return values.find(value => typeof value === 'string') || ''
    }).join('')
    if (text.trim()) return text
    if (Array.isArray(content?.resources) && content.resources.length) return '[附件]'
    return parts.length ? '[非文字消息]' : ''
  }

  function fromJSON(source, add) {
    let data
    try { data = JSON.parse(source) }
    catch { throw new Error('JSON 格式有误。请确认文件完整，或把普通文字保存为 TXT 再打开。') }
    const messages = Array.isArray(data) ? data : data?.messages
    if (!Array.isArray(messages)) throw new Error('需要消息数组，或包含 messages 数组的 JSON。')
    if (messages.length > MAX_ROWS) throw new Error(TOO_MANY_ROWS)
    messages.forEach((item, index) => {
      if (typeof item === 'string' && item.trim()) return add('', '', item)
      const who = item?.sender
      const name = pick(who?.name, who?.groupCard, who?.nickname, who, item?.name, item?.nickname)
      const text = messageText(item)
      if (!text) throw new Error('第 ' + (index + 1) + ' 条缺少文字，请检查 content.text 或 text 字段。')
      add(item?.time || item?.timestamp || item?.date, name, text)
    })
  }

  function fromText(source, add) {
    // One extra line detects overflow without allocating the rest of a large file.
    const lines = source.split(/\r\n?|\n/, MAX_TEXT_LINES + 1)
    if (lines.length > MAX_TEXT_LINES) throw new Error(TOO_MANY_LINES)
    // QCE groups a sender, time, optional type and multiline content in a record.
    const groups = []
    for (let i=0; i<lines.length; i++) {
      const match = lines[i].match(/^时间[:：]\s*(.+)$/)
      if (!match) continue
      const start = i + (/^类型[:：]/.test(lines[i+1]) ? 2 : 1)
      if (!/^内容[:：]/.test(lines[start])) continue
      const label = lines[i-1]?.match(/^(.+)[:：]\s*$/)
      let first = label ? i-1 : i
      if (/^\[\d+\]$/.test(lines[first-1])) first--
      groups.push({ first, start, time: match[1], sender: label?.[1] || '' })
      if (groups.length > MAX_ROWS) throw new Error(TOO_MANY_ROWS)
    }
    if (groups.length) {
      const end = lines.findIndex((line, i) => i > groups.at(-1).start &&
        /^={8,}$/.test(line) && lines[i+1]?.trim() === '导出完成' && /^={8,}$/.test(lines[i+2]))
      groups.forEach(({ start, time, sender }, i) => {
        const text = lines.slice(start, groups[i+1]?.first ?? (end === -1 ? lines.length : end)).join('\n')
          .replace(/^内容[:：][ \t]?/, '').trimEnd()
        add(time, sender, text || '[无文本内容]')
      })
      return
    }
    // Simple one-line exports and text notes. Preserve line order and literal markup.
    const timed = /^(\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?)(?:\]|\s|$)\s*(.*)$/
    for (const raw of lines) {
      if (!raw.trim()) continue
      const match = timed.exec(raw.trim().replace(/^\[/, ''))
      if (!match || !match[2]) { add(match?.[1], '', raw); continue }
      const parts = /^([^:：]{1,60})[:：]\s*(.+)$/.exec(match[2])
      add(match[1], parts?.[1] || '', parts?.[2] || match[2])
    }
  }

  function checkFile(name, size) {
    if (!/\.(txt|json)$/i.test(name)) throw new Error('请选择 .txt 或 .json 文件。')
    if (size > MAX_BYTES) throw new Error(TOO_LARGE)
  }

  function read(name, bytes) {
    checkFile(name, bytes.byteLength)
    let source
    try { source = new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
    catch { throw new Error('无法读取文字。请用文本编辑器另存为 UTF-8 后再打开。') }
    if (source.includes('\0')) throw new Error('请打开 UTF-8 文本格式的消息记录。')
    if (!source.trim()) throw new Error(NONE)
    const rows = []
    function add(value, sender, text) {
      if (rows.length >= MAX_ROWS) throw new Error(TOO_MANY_ROWS)
      rows.push({ ...calendar(value), sender: sender.trim(), text })
    }
    if (/\.json$/i.test(name)) fromJSON(source, add)
    else fromText(source, add)
    if (!rows.length) throw new Error(NONE)
    return rows
  }

  function search(rows, keyword, day) {
    const needle = keyword.trim().toLowerCase()
    const matches = []
    rows.forEach((row, i) => {
      if (day && day !== row.day) return
      if (!needle || row.text.toLowerCase().includes(needle) ||
          row.sender.toLowerCase().includes(needle)) matches.push(i)
    })
    return matches
  }

  function context(rows, index, radius = 3) {
    if (!Number.isInteger(index) || !rows[index]) return []
    const start = Math.max(0, index - radius)
    return rows.slice(start, index + radius + 1).map((row,i) =>
      ({ row, index: start + i, selected: start + i === index }))
  }

  return { checkFile, read, search, context }
})()
if (typeof module === 'object') module.exports = Archive
