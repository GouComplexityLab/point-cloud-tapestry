"""Assemble the two offline editions. Uses only Python's standard library."""
from pathlib import Path
import json,re,sys
D=Path(__file__).resolve().parent
S=D/"src"
read=lambda s:(S/s).read_text(encoding="utf-8")
for asset in ('inputs.js','reference.json'):
    if not (S/asset).is_file():
        raise SystemExit(f'Missing src/{asset}. Download the complete repository.')
pal=json.loads(read('palettes.json'))
for row,en in zip(pal, ['Gilded Peacock','Porcelain Blue','Crimson Haze','Lunar Eclipse']):row['en']=en
pal.append(dict(pal[0],name='紫晶流金',en='Gilded Amethyst',ground='#311547',trim='#703a9c',edge='#f6ce78',
 colors=['#ffedab','#efc168','#bc843b','#532378','#a469d3','#6e329d','#381551','#210f35','#643681','#cb9451','#efc477','#7b42a8','#7d4ea3','#331546','#2b103a']))
data='const PAL='+json.dumps(pal,ensure_ascii=False)+';\nconst REFERENCE='+read('reference.json')+';'
code='\n'.join(read(x+'.js') for x in ['icons','cloth','material','software','import','app','drag','export','gallery'])
page=read('studio.html').replace('@@STYLE',read('style.css')).replace('@@INPUT',read("inputs.js")).replace('@@DATA',data).replace('@@SOLVE',read('solver.js')).replace('@@APP',code)
assert not re.search('@@(?!LANG|TITLE)[A-Z]{2,}',page)
for lang,path,title in [('zh','纹序·中文工作室.html','纹序 · 点云反应扩散斑图的艺术'),('en','Turing Atelier · English.html','Turing Atelier · Reaction–Diffusion on Point Clouds')]:
    dest=D/path
    content=page.replace('@@LANG',lang).replace('@@TITLE',title)
    if '--check' in sys.argv:
        if dest.read_text(encoding='utf-8')!=content:
            raise SystemExit(f'Outdated page {dest.name}. Run python build.py')
    else:
        dest.write_text(content, encoding='utf-8', newline='\n')
    print(dest.name,dest.stat().st_size)

