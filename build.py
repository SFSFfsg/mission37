#!/usr/bin/env python3
"""Concatenate src/ into one self-contained index.html."""
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
head = open(os.path.join(src, 'head.html'), encoding='utf-8').read()
js = '\n'.join(open(os.path.join(src, f), encoding='utf-8').read() for f in ['art.js', 'bg.js', 'real.js', 'audio.js', 'engine.js', 'three3d.js', 'levels.js'])
three = open(os.path.join(here, 'vendor', 'three.min.js'), encoding='utf-8').read()
three = '0,' + three[three.index('\n') + 1:] if three.startswith('console.warn') else three
html = head + '<script>\n' + three + '\n</script>\n<script>\n{\n' + js + '\n}\n</script>\n</body>\n</html>\n'
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html', len(html), 'bytes')
