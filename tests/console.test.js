import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseConsole, renderConsole } from '../.vitepress/theme/lib/console.js'

const commands = (src) => parseConsole(src).filter((l) => l.type === 'command').map((l) => [l.prompt, l.text])

/** What the VitePress copy button copies: the text without the `.vp-copy-ignore` nodes (never nested here). */
const copied = (html) =>
  /<code>(.*)<\/code>/s
    .exec(html)[1]
    .replace(/<(span|button) class="[^"]*vp-copy-ignore[^"]*"[^>]*>[^<]*<\/\1>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

test('the prompts of the devices are separated from the commands', () => {
  for (const [line, prompt, command] of [
    ['#ONT>system', '#ONT>', 'system'],
    ['#ONT/system/misc> eqsn get', '#ONT/system/misc> ', 'eqsn get'],
    ['# /bin/iptables -D INPUT', '# ', '/bin/iptables -D INPUT'],
    ['   # flash set PON_MODE 3', '# ', 'flash set PON_MODE 3'],
    ['$ ssh root@192.168.0.1', '$ ', 'ssh root@192.168.0.1'],
    ['> prog.exe', '> ', 'prog.exe'],
    ['WAP>omcicmd mib show', 'WAP>', 'omcicmd mib show'],
    ['FALCON => saveenv', 'FALCON => ', 'saveenv'],
    ['=> i2c probe', '=> ', 'i2c probe'],
    ['Cortina(config-aal)# xgpon', 'Cortina(config-aal)# ', 'xgpon'],
    ['tftp> get <file>', 'tftp> ', 'get <file>'],
    ['ca-iros-> wca_get -id 0', 'ca-iros-> ', 'wca_get -id 0'],
    ['root@saturn:~# reboot', 'root@saturn:~# ', 'reboot'],
    ['FGS202:/# show i2c', 'FGS202:/# ', 'show i2c'],
    ['9601D# upgdimage', '9601D# ', 'upgdimage'],
    ['User name:ONTUSER', 'User name:', 'ONTUSER'],
    ["root@192.168.0.1's password: abc", "root@192.168.0.1's password: ", 'abc']
  ]) {
    assert.deepEqual(commands(line), [[prompt, command]], line)
  }
})

test('the output is not a command', () => {
  for (const line of [
    'GPON_SN=TMBB00000000',
    '---ATECMDRESULT--- OK',
    '## Ready for binary (kermit) download',
    '##################',
    'search->result[1].entry=3a00140',
    'Link to PPTP eth: ------->instance 0x301',
    'Password: ****',
    '    Password:                   41 42 43'
  ]) {
    assert.deepEqual(parseConsole(line), [{ type: 'output', text: line }], line)
  }
})

test('a prompt without a command and a command on more lines', () => {
  assert.deepEqual(parseConsole('#ONT>'), [{ type: 'prompt', prompt: '#ONT>' }])
  assert.deepEqual(commands('# scp a \\\n  b\nout'), [['# ', 'scp a \\\n  b']])
})

test('only the commands are copied, without the final new line', () => {
  const html = renderConsole('#ONT>system\n#ONT/system>get "<x>"\nx: 1\n\ny & z\n#ONT/system>exit\ndone\n#ONT>\n')
  assert.equal(copied(html), 'system\nget "<x>"\nexit')
  assert.equal(html.match(/<button class="copy-command/g).length, 3)
})

test('a block with only output is copied as it is', () => {
  const html = renderConsole('# not a prompt\na <b>\n', true)
  assert.equal(copied(html), '# not a prompt\na <b>')
  assert.doesNotMatch(html, /copy-command/)
})
