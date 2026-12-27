/**
 * Terminal sessions: the ```console blocks, with prompts, commands and output, and the ```output blocks,
 * with only the output. Only the commands are copied.
 */

const prompts = [
  // Nokia/CIG shell: #ONT>, #ONT/system/misc>
  /#ONT[^>\s]*>/,
  // U-Boot
  /(?:FALCON )?=>/,
  // name of the device or of the tool: WAP>, 9601D#, Cortina(config)#, tftp>
  /\w[\w-]*(?:\([\w-]+\))?(?:(?<!-)>|#)/,
  /ca-iros->/,
  /\d+\/>/,
  // user@host:path#, FGS202:/#, / #
  /[\w.-]+@[\w.-]+:[^\s#$]*[#$]/,
  /[\w.-]+:\/[#$]/,
  /[/~] [#$]/,
  /[#$>](?=\s|$)/,
  // questions of the login: not the hidden passwords (****), nor the aligned values of a table
  /(?:User name|Login|(?:\S+ )?password):(?!\s*\*+\s*$|\s{2,}\S)/i
]
const promptLine = new RegExp(`^\\s*((?:${prompts.map((p) => p.source).join('|')})\\s?)(.*)$`, 'i')

/** Lines of a terminal session: `command` (with its prompt), `prompt` without a command, or `output`. */
export function parseConsole(src) {
  const lines = []
  let continued = false
  for (const line of src.replace(/\s+$/, '').split(/\r?\n/)) {
    if (continued) {
      lines.at(-1).text += '\n' + line
    } else {
      const [, prompt, command] = promptLine.exec(line) ?? []
      if (prompt === undefined) lines.push({ type: 'output', text: line })
      else if (!command.trim()) lines.push({ type: 'prompt', prompt: prompt.trim() })
      else lines.push({ type: 'command', prompt, text: command.trimEnd() })
    }
    continued = lines.at(-1).type === 'command' && line.trimEnd().endsWith('\\')
  }
  return lines
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** HTML of the block, with the structure and the classes of the VitePress code blocks. */
export function renderConsole(src, onlyOutput = false) {
  const lines = onlyOutput ? [{ type: 'output', text: src.replace(/\s+$/, '') }] : parseConsole(src)
  const last = lines.findLastIndex((l) => l.type === 'command')
  // the copy button of VitePress skips the nodes with this class
  const ignore = last === -1 ? '' : ' vp-copy-ignore'

  let code = ''
  for (let i = 0; i < lines.length; i++) {
    const { type, prompt, text } = lines[i]
    if (type === 'command') {
      const label = escapeHtml(`Copy command: ${text}`)
      code +=
        `<span class="console-command"><button class="copy-command vp-copy-ignore" type="button" title="Copy command" aria-label="${label}"></button>` +
        `<span class="console-prompt vp-copy-ignore">${escapeHtml(prompt)}</span><kbd>${escapeHtml(text)}</kbd>` +
        (i === last ? '<span class="vp-copy-ignore">\n</span>' : '\n') +
        '</span>'
    } else if (type === 'prompt') {
      code += `<span class="console-prompt console-waiting vp-copy-ignore">${escapeHtml(prompt)}\n</span>`
    } else {
      const output = [text]
      while (lines[i + 1]?.type === 'output') output.push(lines[++i].text)
      // the blank lines around the output are only spacing
      const content = output.join('\n').replace(/^(?:[ \t]*\n)+|\s+$/g, '')
      if (!content) continue
      code += `<span class="console-output${ignore}" role="group" aria-label="Output">${escapeHtml(content)}${i < lines.length - 1 ? '\n' : ''}</span>`
    }
  }

  const copyable = last !== -1 || lines.some((l) => l.type === 'output')
  const button = copyable
    ? `<button title="${last === -1 ? 'Copy output' : 'Copy only the commands'}" class="copy"></button>`
    : ''
  return (
    `<div class="language-console vp-adaptive-theme">${button}<span class="lang"></span>` +
    `<pre class="vp-code" tabindex="0" v-pre><code>${code}</code></pre></div>\n`
  )
}

/** Copy button of each command. */
export function setupCopyCommand() {
  document.addEventListener('click', async (e) => {
    const button = e.target instanceof Element && e.target.closest('.copy-command')
    if (!button) return
    try {
      await navigator.clipboard.writeText(button.parentElement.querySelector('kbd').textContent)
    } catch {
      return
    }
    const label = button.dataset.label ?? button.getAttribute('aria-label')
    button.dataset.label = label
    button.setAttribute('aria-label', 'Copied')
    button.classList.add('copied')
    setTimeout(() => {
      button.setAttribute('aria-label', label)
      button.classList.remove('copied')
    }, 2000)
  })
}
