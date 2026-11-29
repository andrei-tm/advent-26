"""
Draws the pictures used by the "very easy" puzzles:
  img/flags/<country>.svg   simple flags
  img/shirts/<player>.svg   the back of a football shirt with a number

Run it from the repo folder with:   python3 tools/make_pictures.py
To add a flag or a shirt, add a line to FLAGS or SHIRTS below and run it again.
(You can also drop your own photo into img/ and point "image:" at it.)
"""

import os

ROOT = os.path.join(os.path.dirname(__file__), '..', 'img')


# ---------------------------------------------------------------- flags

def stripes(width, height, colours, vertical):
    out = []
    n = len(colours)
    for i, c in enumerate(colours):
        if vertical:
            out.append(f'<rect x="{width * i / n:.2f}" y="0" width="{width / n + 0.5:.2f}" height="{height}" fill="{c}"/>')
        else:
            out.append(f'<rect x="0" y="{height * i / n:.2f}" width="{width}" height="{height / n + 0.5:.2f}" fill="{c}"/>')
    return ''.join(out)


def flag_svg(width, height, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img" aria-label="{label}">'
            f'<clipPath id="c"><rect width="{width}" height="{height}" rx="6"/></clipPath>'
            f'<g clip-path="url(#c)">{body}</g>'
            f'<rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="6" fill="none" stroke="#00000033" stroke-width="2"/></svg>\n')


def sun(cx, cy, r, colour):
    rays = []
    for i in range(16):
        rays.append(f'<rect x="{cx - 1.2}" y="{cy - r * 1.75}" width="2.4" height="{r * 0.7}" fill="{colour}" transform="rotate({i * 22.5} {cx} {cy})"/>')
    return ''.join(rays) + f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{colour}"/>'


FLAGS = {
    'france':      lambda: flag_svg(180, 120, stripes(180, 120, ['#0055a4', '#ffffff', '#ef4135'], True), 'Flag of France'),
    'romania':     lambda: flag_svg(180, 120, stripes(180, 120, ['#002b7f', '#fcd116', '#ce1126'], True), 'Flag of Romania'),
    'germany':     lambda: flag_svg(200, 120, stripes(200, 120, ['#000000', '#dd0000', '#ffce00'], False), 'Flag of Germany'),
    # Spain: red, a double-height yellow band, red (the coat of arms is left out to keep it simple)
    'spain':       lambda: flag_svg(180, 120, '<rect width="180" height="120" fill="#c60b1e"/><rect y="30" width="180" height="60" fill="#ffc400"/>', 'Flag of Spain'),
    'argentina':   lambda: flag_svg(180, 120, stripes(180, 120, ['#74acdf', '#ffffff', '#74acdf'], False) + sun(90, 60, 9, '#f6b40e'), 'Flag of Argentina'),
    # Switzerland's flag is square
    'switzerland': lambda: flag_svg(120, 120, '<rect width="120" height="120" fill="#da291c"/>'
                                              '<rect x="48.75" y="22.5" width="22.5" height="75" fill="#fff"/>'
                                              '<rect x="22.5" y="48.75" width="75" height="22.5" fill="#fff"/>', 'Flag of Switzerland'),
}


# ---------------------------------------------------------------- shirts

SHIRT = ('M62 22 L86 14 Q100 26 114 14 L138 22 L186 52 L168 88 L148 77 L148 188 '
         'L52 188 L52 77 L32 88 L14 52 Z')


def shirt_svg(number, colour, number_colour, stripes_colour=None, label='Football shirt'):
    fill = f'<path d="{SHIRT}" fill="{colour}"/>'
    if stripes_colour:  # vertical stripes, like Argentina's shirt
        bars = ''.join(f'<rect x="{x}" y="0" width="16" height="200" fill="{stripes_colour}"/>' for x in range(8, 200, 32))
        fill += f'<clipPath id="s"><path d="{SHIRT}"/></clipPath><g clip-path="url(#s)">{bars}</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="{label}">'
            f'{fill}<path d="{SHIRT}" fill="none" stroke="#1d2433" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M86 14 Q100 26 114 14" fill="none" stroke="#1d2433" stroke-width="4"/>'
            f'<text x="100" y="146" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" '
            f'font-size="76" fill="{number_colour}" stroke="#1d2433" stroke-width="2" paint-order="stroke">{number}</text></svg>\n')


# player: (number, shirt colour, number colour, stripe colour or None)
SHIRTS = {
    'messi':       ('10', '#ffffff', '#1d2433', '#75aadb'),   # Argentina
    'ronaldo':     ('7',  '#c8102e', '#f1c400', None),        # Portugal
    'mbappe':      ('10', '#1f2a5c', '#ffffff', None),        # France
    'neymar':      ('10', '#fedd00', '#0b5fa5', None),        # Brazil
    'haaland':     ('9',  '#ba0c2f', '#ffffff', None),        # Norway
    'yamal':       ('19', '#c60b1e', '#ffc400', None),        # Spain
    'lewandowski': ('9',  '#ffffff', '#dc143c', None),        # Poland
}


def main():
    os.makedirs(os.path.join(ROOT, 'flags'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'shirts'), exist_ok=True)
    for name, make in FLAGS.items():
        with open(os.path.join(ROOT, 'flags', name + '.svg'), 'w') as f:
            f.write(make())
    for name, (num, colour, num_colour, stripe) in SHIRTS.items():
        with open(os.path.join(ROOT, 'shirts', name + '.svg'), 'w') as f:
            f.write(shirt_svg(num, colour, num_colour, stripe, f'A football shirt with number {num}'))
    print(f'Drew {len(FLAGS)} flags and {len(SHIRTS)} shirts.')


if __name__ == '__main__':
    main()
