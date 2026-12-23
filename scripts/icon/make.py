# App icon and logo, "between flat and glass": soft gradients, a light highlight on the dough and the
# rim, a gentle shadow; no full-tile sheen or edge light. Writes:
#   icon.svg         rounded tile (browser tab)
#   icon-square.svg  full-bleed tile (rendered to the Home Screen PNGs: iOS rounds the corners)
#   mark.svg         the trough with the dough alone, transparent (logo on the site)
#   intro.svg        the same mark for the launch animation in index.html (ids prefixed, dough in <g class="rise">)
import sys

DEFS = '''
  <radialGradient id="dough" cx=".42" cy=".3" r=".9"><stop offset="0" stop-color="#FBF2E2"/><stop offset=".7" stop-color="#F0DDB9"/><stop offset="1" stop-color="#DDBD8A"/></radialGradient>
  <linearGradient id="trough" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8993F"/><stop offset="1" stop-color="#B4762A"/></linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDBA6C"/><stop offset="1" stop-color="#D59A45"/></linearGradient>
  <filter id="soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="blur6" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>'''

def art(shadow_opacity, outline=False):
    # outline: a thin crust-coloured edge and a deeper lower shade, so the cream dough stands out on
    # the light page (the logo has no tile behind it)
    edge = '<path d="M104 272c8-78 74-124 152-124s144 46 152 124" fill="none" stroke="#B98A4E" stroke-opacity=".55" stroke-width="5"/>' if outline else ''
    return f'''
  <ellipse cx="256" cy="400" rx="168" ry="16" fill="#000" opacity="{shadow_opacity}" filter="url(#soft)"/>
  <path d="M104 272c8-78 74-124 152-124s144 46 152 124z" fill="url(#dough)"/>{edge}
  <ellipse cx="204" cy="198" rx="50" ry="15" transform="rotate(-18 204 198)" fill="#fff" opacity=".32" filter="url(#blur6)"/>
  <path d="M58 262h396l-38 124q-3 10-14 10H110q-11 0-14-10z" fill="url(#trough)"/>
  <rect x="52" y="253" width="408" height="18" rx="9" fill="url(#rim)"/>
  <rect x="66" y="256" width="380" height="3" rx="1.5" fill="#fff" opacity=".3"/>'''

def tile(rounded):
    rx = ' rx="114"' if rounded else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>{DEFS}
  <clipPath id="tile"><rect width="512" height="512"{rx}/></clipPath>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36291F"/><stop offset="1" stop-color="#231A14"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".2" r=".7"><stop offset="0" stop-color="#E8B868" stop-opacity=".12"/><stop offset="1" stop-color="#E8B868" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#tile)">
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect width="512" height="512" fill="url(#glow)"/>{art(.35)}
</g>
</svg>'''

def mark():
    # cropped to the drawing, transparent; a lighter shadow so it sits on light and dark pages
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 136 432 284">
<defs>{DEFS.replace('stop-color="#DDBD8A"', 'stop-color="#CFA86C"')}</defs>{art(.22, outline=True)}
</svg>'''

def intro():
    # Launch animation: on a near-black screen the dough rises in the trough (index.html, #intro).
    body = art(.35, outline=False).replace('  <path d="M104', '  <g class="rise"><path d="M104', 1)
    body = body.replace('filter="url(#blur6)"/>', 'filter="url(#blur6)"/></g>', 1)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 136 432 284" aria-hidden="true">
<defs>{DEFS}</defs>{body}
</svg>'''
    for i in ('dough', 'trough', 'rim', 'soft', 'blur6'):
        svg = svg.replace(f'id="{i}"', f'id="in-{i}"').replace(f'url(#{i})', f'url(#in-{i})')
    return svg

d = sys.argv[1]
open(d + '/icon.svg', 'w').write(tile(True))
open(d + '/icon-square.svg', 'w').write(tile(False))
open(d + '/mark.svg', 'w').write(mark())
open(d + '/intro.svg', 'w').write(intro())
