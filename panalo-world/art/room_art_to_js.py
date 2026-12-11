# Converts the canvas room art (room-art.json) into students/js/room-art.js.
import json, re, sys
src, dst = sys.argv[1], sys.argv[2]
a = json.load(open(src))
def clean(s):
    s = re.sub(r'<button type="button" onClick="\{\{ pick_(\w+) \}\}"', r'<button type="button" class="rm-piece" data-place="\1"', s)
    s = re.sub(r' animation: \{\{ hop_\w+ \}\};', '', s)
    s = re.sub(r'<span aria-hidden="true" style="([^"]*?)opacity: \{\{ pin_\w+ \}\}; transition: opacity 260ms; ', r'<span aria-hidden="true" class="rm-pin" style="\1', s)
    s = s.replace('{{ sky }}', 'var(--rm-sky)').replace('{{ sunOp }}', 'var(--rm-sun)').replace('{{ cloudOp }}', 'var(--rm-cloud)').replace('{{ lightsOp }}', 'var(--rm-lights)')
    s = re.sub(r'animation: (steam|breathe|sway|twinkle|float|mote|drift|rain|hop)\b', r'animation: rm-\1', s)
    s = s.replace('url(#wcr)', 'url(#rmwc)').replace('id="wcr"', 'id="rmwc"')
    s = s.replace("font-family: 'Newsreader', Georgia, serif", 'font-family: var(--f-display)')
    s = s.replace("font-family: 'Geist Mono', ui-monospace, monospace", 'font-family: var(--f-mono)')
    assert '{{' not in s, s[:200]
    return s
keys = ['defs', 'desk', 'shelf', 'kit', 'easel', 'beanbag', 'motes', 'journey', 'window', 'lights', 'pin']
lines = [
    '// The paper art of Your Comfy Zone (js/room.js): ink-and-watercolour cut-outs,',
    '// drawn for the design canvas and carried over unchanged. Static markup only:',
    '// no data goes into these strings, so they are safe to set as HTML.',
    '// Their keyframes (rm-*) and the weather variables (--rm-*) are in css/room.css.',
    'export const ART = {',
]
for k in keys:
    lines.append(f'  {k}: {json.dumps(clean(a[k]))},')
lines.append('};')
open(dst, 'w').write('\n'.join(lines) + '\n')
print('wrote', dst)
