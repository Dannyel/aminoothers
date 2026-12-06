"""Fuentes SVG de los viales y atomizadores nasales, en capas para componer en PhotoCraft.

Cada escena se escribe en cuatro pasadas (se abren en VectorCraft y se exportan a PNG):
  base   vidrio, contenido, tapas y fondo
  label  solo las etiquetas (PhotoCraft las curva con Spherize horizontal)
  spec   solo los brillos del vidrio (PhotoCraft los desenfoca y los suma en Screen)
  shadow sombras de contacto y reflejos en el piso (PhotoCraft los desenfoca)
Uso: python3 build.py → <escena>-<pasada>.svg y scenes.json (cajas de las etiquetas).
"""
import json, pathlib, re

HERE = pathlib.Path(__file__).parent
BRAND = HERE.parents[2] / 'frontend' / 'static' / 'brand'
FONT = 'Source Sans 3'
PASS = 'base'
LABELS = []  # cajas de etiquetas en px del documento, para curvarlas


def only(p, svg):
    return svg if PASS == p else ''


def logo(name, cx, cy, length, prefix):
    s = (BRAND / name).read_text()
    vx, vy, vw, vh = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    body = s[s.index('>', s.index('<svg')) + 1: s.rindex('</svg>')]
    body = re.sub(r'clip-path-(\d+)', lambda m: f'{prefix}-c{m.group(1)}', body)
    h = length * vh / vw
    return (f'<g transform="translate({cx} {cy}) rotate(-90)"><svg x="{-length/2}" y="{-h/2}" '
            f'width="{length}" height="{h}" viewBox="{vx} {vy} {vw} {vh}">{body}</svg></g>')


DEFS = '''
<linearGradient id="glass" x1="0" x2="1">
 <stop offset="0" stop-color="#0a1622" stop-opacity=".85"/><stop offset=".035" stop-color="#5d7891" stop-opacity=".55"/>
 <stop offset=".09" stop-color="#c8d8e6" stop-opacity=".28"/><stop offset=".2" stop-color="#ffffff" stop-opacity=".07"/>
 <stop offset=".8" stop-color="#ffffff" stop-opacity=".05"/><stop offset=".92" stop-color="#b6c9da" stop-opacity=".25"/>
 <stop offset=".965" stop-color="#4f6a83" stop-opacity=".55"/><stop offset="1" stop-color="#081320" stop-opacity=".9"/>
</linearGradient>
<linearGradient id="glassTop" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#ffffff" stop-opacity=".0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/>
</linearGradient>
<linearGradient id="amber" x1="0" x2="1">
 <stop offset="0" stop-color="#170700"/><stop offset=".06" stop-color="#4a1d05"/><stop offset=".2" stop-color="#8c4512"/>
 <stop offset=".42" stop-color="#a9561a"/><stop offset=".7" stop-color="#7a3a0e"/><stop offset=".92" stop-color="#3d1704"/><stop offset="1" stop-color="#120500"/>
</linearGradient>
<linearGradient id="amberLiquid" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#e08a3c" stop-opacity=".55"/><stop offset=".15" stop-color="#7a3509" stop-opacity=".25"/><stop offset="1" stop-color="#2a0e02" stop-opacity=".55"/>
</linearGradient>
<linearGradient id="metal" x1="0" x2="1">
 <stop offset="0" stop-color="#4f5963"/><stop offset=".08" stop-color="#9aa5b0"/><stop offset=".2" stop-color="#eef2f6"/>
 <stop offset=".3" stop-color="#b7c1cb"/><stop offset=".48" stop-color="#7d8894"/><stop offset=".66" stop-color="#d9e0e7"/>
 <stop offset=".86" stop-color="#7a8591"/><stop offset="1" stop-color="#3f4851"/>
</linearGradient>
<linearGradient id="metalV" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".15" stop-color="#fff" stop-opacity="0"/>
 <stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
</linearGradient>
<linearGradient id="rubber" x1="0" x2="1">
 <stop offset="0" stop-color="#1b1f23"/><stop offset=".3" stop-color="#4b525a"/><stop offset=".65" stop-color="#30363c"/><stop offset="1" stop-color="#15181b"/>
</linearGradient>
<linearGradient id="cake" x1="0" x2="1">
 <stop offset="0" stop-color="#9aa6b2"/><stop offset=".08" stop-color="#dfe4ea"/><stop offset=".35" stop-color="#fbfcfd"/>
 <stop offset=".7" stop-color="#eef1f4"/><stop offset=".93" stop-color="#c9d1d9"/><stop offset="1" stop-color="#8e9aa6"/>
</linearGradient>
<linearGradient id="cakeV" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#2b3a48" stop-opacity=".25"/>
</linearGradient>
<linearGradient id="shade" x1="0" x2="1">
 <stop offset="0" stop-color="#020812" stop-opacity=".62"/><stop offset=".1" stop-color="#020812" stop-opacity=".18"/>
 <stop offset=".3" stop-color="#020812" stop-opacity="0"/>
 <stop offset=".75" stop-color="#020812" stop-opacity=".05"/><stop offset=".9" stop-color="#020812" stop-opacity=".25"/><stop offset="1" stop-color="#020812" stop-opacity=".66"/>
</linearGradient>
<linearGradient id="plastic" x1="0" x2="1">
 <stop offset="0" stop-color="#8c96a0"/><stop offset=".12" stop-color="#d9dfe5"/><stop offset=".3" stop-color="#ffffff"/>
 <stop offset=".6" stop-color="#eef1f4"/><stop offset=".88" stop-color="#bcc5ce"/><stop offset="1" stop-color="#7c8792"/>
</linearGradient>
<linearGradient id="specV" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff" stop-opacity=".95"/>
 <stop offset=".85" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<radialGradient id="contact" cx=".5" cy=".5" r=".5">
 <stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".5" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
</radialGradient>
<linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/>
</linearGradient>
<radialGradient id="studio" cx=".5" cy=".38" r=".8">
 <stop offset="0" stop-color="#24476a"/><stop offset=".45" stop-color="#11263b"/><stop offset="1" stop-color="#050c15"/>
</radialGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#0c1a29" stop-opacity="0"/><stop offset=".25" stop-color="#0a1724" stop-opacity=".85"/><stop offset="1" stop-color="#03070c"/>
</linearGradient>
<linearGradient id="horizon" x1="0" y1="0" x2="1" y2="0">
 <stop offset="0" stop-color="#8fb3d1" stop-opacity="0"/><stop offset=".5" stop-color="#8fb3d1" stop-opacity=".22"/><stop offset="1" stop-color="#8fb3d1" stop-opacity="0"/>
</linearGradient>
'''

CAPS = {'copper': ['#5a2a10', '#8a4520', '#e6ad84', '#b8693d', '#6a3215'],
        'ink': ['#010307', '#0d1b2b', '#4a6a8a', '#14283d', '#02060b'],
        'ice': ['#7d94a8', '#b9cad8', '#ffffff', '#d8e5ef', '#71889c']}
_n = 0


def nid(p):
    global _n
    _n += 1
    return f'{p}{_n}'


def cap_grad(c):
    g = nid('cap'); a, b, m, d, e = CAPS[c]
    return g, (f'<linearGradient id="{g}" x1="0" x2="1"><stop offset="0" stop-color="{a}"/><stop offset=".1" stop-color="{b}"/>'
               f'<stop offset=".3" stop-color="{m}"/><stop offset=".55" stop-color="{d}"/><stop offset="1" stop-color="{e}"/></linearGradient>')


def tx(x, y, size, text, fill, weight=400, ls=0):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'letter-spacing="{ls}" fill="{fill}" text-anchor="middle">{text}</text>')


def vial(X, Y, S, name, dose, cap='copper', dark=False, refl=True):
    """Vial de 3 ml. Caja local 200 × 400 (base en y=400)."""
    gid, grad = cap_grad(cap)
    body = ('M54 84 H146 V98 C146 112 186 114 186 142 V384 C186 394 178 400 168 400 H32 '
            'C22 400 14 394 14 384 V142 C14 114 54 112 54 98 Z')
    ink, mute = ('#ffffff', '#93a8bc') if dark else ('#0b1b2b', '#5b6b7b')
    lid = nid('lab')
    # caja de la etiqueta en px del documento
    LABELS.append([X + 14 * S, Y + 172 * S, 172 * S, 150 * S])
    bumps = 'M20 344 ' + ' '.join(f'Q{24+i*16} {338+(i%3)} {32+i*16} {341+((i*7)%4)}' for i in range(10)) + ' L180 344 V384 C180 390 175 394 168 394 H32 C25 394 20 390 20 384 Z'
    g = f'<g transform="translate({X} {Y}) scale({S})">'
    out = g
    out += only('shadow', f'''
  <ellipse cx="100" cy="400" rx="98" ry="9" fill="url(#contact)"/>
  <ellipse cx="100" cy="401" rx="70" ry="4" fill="#000" opacity=".9"/>
  {f'<g transform="translate(0 802) scale(1 -1)" opacity=".28"><path d="{body}" fill="url(#reflFade)"/></g>' if refl else ''}''')
    out += only('base', f'''<defs>{grad}</defs>
  <rect x="58" y="80" width="84" height="30" rx="4" fill="url(#rubber)"/>
  <path d="{body}" fill="url(#glass)"/>
  <path d="{body}" fill="url(#glassTop)"/>
  <path d="{bumps}" fill="url(#cake)"/>
  <path d="{bumps}" fill="url(#cakeV)"/>
  <path d="M24 346 C70 340 130 340 176 346" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-opacity=".8"/>
  <path d="M18 392 C60 399 140 399 182 392" fill="none" stroke="#dfeaf3" stroke-opacity=".55" stroke-width="2"/>
  <path d="{body}" fill="none" stroke="#dbe7f1" stroke-opacity=".45" stroke-width="1"/>
  <path d="M38 44 H162 V78 C162 83 158 86 153 86 H47 C42 86 38 83 38 78 Z" fill="url(#metal)"/>
  <path d="M38 44 H162 V78 C162 83 158 86 153 86 H47 C42 86 38 83 38 78 Z" fill="url(#metalV)"/>
  <path d="M40 80 C70 84 130 84 160 80" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
  <path d="M32 9 C32 3 36 0 44 0 H156 C164 0 168 3 168 9 V40 C168 44 164 47 160 47 H40 C36 47 32 44 32 40 Z" fill="url(#{gid})"/>
  <ellipse cx="100" cy="4" rx="62" ry="3" fill="#fff" opacity=".22"/>
  <rect x="32" y="39" width="136" height="8" rx="3" fill="#000" opacity=".28"/>
  <rect x="50" y="7" width="8" height="28" rx="4" fill="#fff" opacity=".28"/>''')
    out += only('label', f'''<defs><clipPath id="{lid}"><rect x="14" y="172" width="172" height="150"/></clipPath></defs>
  <g clip-path="url(#{lid})">
   <rect x="14" y="172" width="172" height="150" fill="{'#0b1b2b' if dark else '#f7f5f0'}"/>
   <rect x="14" y="172" width="172" height="4" fill="#c27a4e"/><rect x="14" y="318" width="172" height="4" fill="#c27a4e"/>
   <rect x="140" y="176" width="46" height="142" fill="{'#c27a4e' if dark else '#0b1b2b'}"/>
   {logo('logo-white.svg', 163, 247, 128, lid)}
   {tx(77, 200, 6.5, 'RESEARCH GRADE', '#c27a4e', 600, 1.6)}
   {tx(77, 236, 24 if len(name) <= 7 else 20, name, ink, 700)}
   {tx(77, 253, 8.5, dose, ink, 600, .8)}
   <rect x="40" y="263" width="74" height=".8" fill="{mute}"/>
   {tx(77, 276, 5.4, 'FOR LABORATORY RESEARCH ONLY', mute, 600, .7)}
   {tx(77, 285, 5.4, 'NOT FOR HUMAN OR VETERINARY USE', mute, 400, .7)}
   {tx(77, 302, 5, 'LYOPHILIZED · STORE AT −20 °C', mute, 400, .5)}
   <rect x="14" y="172" width="172" height="150" fill="url(#shade)"/>
  </g>''')
    sid = nid('glassonly')
    out += only('spec', f'''<defs><clipPath id="{sid}"><rect x="0" y="0" width="200" height="172"/><rect x="0" y="322" width="200" height="90"/></clipPath></defs>
  <g clip-path="url(#{sid})">
  <rect x="28" y="128" width="10" height="258" rx="5" fill="url(#specV)"/>
  <rect x="44" y="150" width="3" height="230" rx="1.5" fill="url(#specV)" opacity=".45"/>
  <rect x="166" y="138" width="5" height="246" rx="2.5" fill="url(#specV)" opacity=".55"/>
  <path d="M62 104 C60 116 40 122 30 134" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  <path d="M140 106 C142 116 160 122 168 132" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
  <rect x="62" y="48" width="10" height="34" rx="2" fill="#fff" opacity=".55"/>
  </g>''')
    return out + '</g>'


def spray(X, Y, S, name, dose, refl=True):
    """Atomizador nasal de 10 ml, vidrio ámbar y bomba blanca. Caja local 130 × 340 (base en y=340)."""
    body = ('M44 128 H86 V136 C86 146 124 146 124 172 V326 C124 334 118 340 110 340 H20 '
            'C12 340 6 334 6 326 V172 C6 146 44 146 44 136 Z')
    lid = nid('lab')
    LABELS.append([X + 6 * S, Y + 204 * S, 118 * S, 108 * S])
    ribs = ''.join(f'<rect x="{37+i*4}" y="96" width="1.3" height="30" fill="#000" opacity=".08"/>' for i in range(15))
    out = f'<g transform="translate({X} {Y}) scale({S})">'
    out += only('shadow', f'''
  <ellipse cx="65" cy="340" rx="64" ry="7" fill="url(#contact)"/>
  <ellipse cx="65" cy="341" rx="46" ry="3" fill="#000" opacity=".9"/>
  {f'<g transform="translate(0 682) scale(1 -1)" opacity=".2"><path d="{body}" fill="url(#reflFade)"/></g>' if refl else ''}''')
    out += only('base', f'''
  <path d="{body}" fill="url(#amber)"/>
  <path d="M10 222 C40 218 90 218 120 222 V326 C120 332 116 336 110 336 H20 C14 336 10 332 10 326 Z" fill="url(#amberLiquid)"/>
  <path d="M12 222 C40 218 90 218 118 222" fill="none" stroke="#ffc58a" stroke-opacity=".5" stroke-width="1.4"/>
  <rect x="62.5" y="126" width="5" height="210" rx="2.5" fill="#f3d9bd" opacity=".32"/>
  <path d="{body}" fill="none" stroke="#e7a26a" stroke-opacity=".35" stroke-width="1"/>
  <path d="M35 94 H95 V122 C95 126 92 128 88 128 H42 C38 128 35 126 35 122 Z" fill="url(#plastic)"/>
  {ribs}
  <rect x="35" y="120" width="60" height="8" rx="3" fill="#000" opacity=".18"/>
  <path d="M12 80 C12 74 22 72 32 72 H98 C108 72 118 74 118 80 V86 C118 92 108 94 98 94 H32 C22 94 12 92 12 86 Z" fill="url(#plastic)"/>
  <path d="M16 75 C40 72.5 90 72.5 114 75" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="12" y="88" width="106" height="6" rx="3" fill="#000" opacity=".14"/>
  <path d="M56 7 C56 3 60 0 65 0 C70 0 74 3 74 7 L80 72 H50 Z" fill="url(#plastic)"/>
  <ellipse cx="65" cy="3.5" rx="2.6" ry="1.3" fill="#5f6b77"/>
  <path d="M50 66 H80 L81 72 H49 Z" fill="#000" opacity=".1"/>''')
    out += only('label', f'''<defs><clipPath id="{lid}"><rect x="6" y="204" width="118" height="108"/></clipPath></defs>
  <g clip-path="url(#{lid})">
   <rect x="6" y="204" width="118" height="108" fill="#f7f5f0"/>
   <rect x="6" y="204" width="118" height="3" fill="#c27a4e"/><rect x="6" y="309" width="118" height="3" fill="#c27a4e"/>
   <rect x="92" y="207" width="32" height="102" fill="#0b1b2b"/>
   {logo('logo-white.svg', 108, 258, 90, lid)}
   {tx(49, 223, 5, 'NASAL SPRAY · 10 ML', '#c27a4e', 600, 1.4)}
   {tx(49, 249, 16 if len(name) <= 6 else 14, name, '#0b1b2b', 700)}
   {tx(49, 262, 7, dose, '#0b1b2b', 600, .8)}
   <rect x="22" y="269" width="54" height=".7" fill="#5b6b7b"/>
   {tx(49, 280, 4, 'FOR LABORATORY RESEARCH ONLY', '#5b6b7b', 600, .5)}
   {tx(49, 287, 4, 'NOT FOR HUMAN OR VETERINARY USE', '#5b6b7b', 400, .5)}
   {tx(49, 300, 3.9, 'SOLUTION · KEEP REFRIGERATED', '#5b6b7b', 400, .4)}
   <rect x="6" y="204" width="118" height="108" fill="url(#shade)"/>
  </g>''')
    sid = nid('glassonly')
    out += only('spec', f'''<defs><clipPath id="{sid}"><rect x="0" y="0" width="130" height="204"/><rect x="0" y="312" width="130" height="40"/></clipPath></defs>
  <g clip-path="url(#{sid})">
  <rect x="17" y="160" width="8" height="172" rx="4" fill="url(#specV)" opacity=".8"/>
  <rect x="29" y="170" width="2.5" height="160" rx="1.2" fill="url(#specV)" opacity=".35"/>
  <rect x="108" y="166" width="4" height="164" rx="2" fill="url(#specV)" opacity=".45"/>
  <path d="M46 140 C44 150 26 154 18 164" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
  <rect x="60" y="6" width="3" height="60" rx="1.5" fill="#fff" opacity=".9"/>
  <rect x="44" y="98" width="6" height="26" rx="2" fill="#fff" opacity=".6"/>
  </g>''')
    return out + '</g>'


def backdrop(w, h, floor_y):
    return (f'<rect width="{w}" height="{h}" fill="url(#studio)"/>'
            f'<rect y="{floor_y-40}" width="{w}" height="{h-floor_y+40}" fill="url(#floor)"/>'
            f'<rect y="{floor_y-1}" width="{w}" height="2" fill="url(#horizon)"/>')


SCENES = {
    # Portada: recorte transparente 2000 × 2000 (se reduce a 1000).
    'cutout': (2000, 2000, None, lambda: vial(470, 240, 3.7, 'BPC-157', '10 MG · ≥99% PURITY', 'copper', True, False)
               + spray(1225, 904, 2.4, 'Semax', '5 MG · 10 ML', False)),
    'hero': (1800, 1800, 1560, lambda: vial(480, 360, 3.0, 'BPC-157', '10 MG · ≥99% PURITY', 'copper', True)
             + spray(1110, 924, 1.87, 'Semax', '5 MG · 10 ML')),
    'lineup': (2400, 1500, 1250, lambda: spray(240, 777, 1.39, 'Selank', '5 MG · 10 ML')
               + vial(540, 518, 1.83, 'TB-500', '10 MG · ≥99% PURITY', 'ink')
               + vial(950, 330, 2.3, 'BPC-157', '10 MG · ≥99% PURITY', 'copper', True)
               + vial(1494, 518, 1.83, 'GHK-Cu', '50 MG · ≥99% PURITY', 'ice')
               + spray(1979, 777, 1.39, 'Semax', '5 MG · 10 ML')),
}

meta = {}
for scene, (w, h, floor_y, draw) in SCENES.items():
    for p in ('base', 'label', 'spec', 'shadow'):
        PASS, LABELS = p, []
        body = draw()
        back = backdrop(w, h, floor_y) if (p == 'base' and floor_y) else ''
        (HERE / f'{scene}-{p}.svg').write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}"><defs>{DEFS}</defs>{back}{body}</svg>')
        if p == 'label':
            meta[scene] = {'size': [w, h], 'labels': [[round(v) for v in b] for b in LABELS]}
(HERE / 'scenes.json').write_text(json.dumps(meta, indent=1))
print(json.dumps(meta))
