"""Validate the finished media without the source workspace or a browser."""
from pathlib import Path
import sys, re, subprocess, json,struct,hashlib
import imageio_ffmpeg
here=Path(__file__).resolve().parent
media=here.parent/'media'
ff=imageio_ffmpeg.get_ffmpeg_exe()
def run(*args):
    return subprocess.run([ff,'-hide_banner','-nostats','-xerror','-threads','5',*map(str,args)],capture_output=True,check=True)
def probe(name,shape,seconds):
    file=media/name
    audio=seconds>8
    args=['-i',file,'-filter_threads','3','-vf','blackdetect=d=0.065:pix_th=0.08:pic_th=0.98','-map','0:v:0']
    if audio:args+=['-map','0:a:0','-af','ebur128=peak=true:framelog=verbose']
    s=run(*args,'-f','null','-').stderr.decode("utf-8","replace")
    assert 'Duration: 00:00:%02d.00'%seconds in s
    assert '30 fps' in s and shape in s
    assert 'Pencil Skirt by vinish.dev' in s and 'CC BY 4.0' in s
    assert 'black_start:' not in s
    assert int(re.search(r'frame=\s*(\d+)',s)[1])==30*seconds
    p=file.read_bytes()
    assert p.index(b'moov')<p.index(b'mdat')
    r=dict(name=file.name,seconds=seconds,frames=seconds*30,size=shape,fps=30,codec="H.264",bytes=file.stat().st_size,sha256=hashlib.sha256(p).hexdigest(),audio=audio)
    if audio:
        assert '48000 Hz, stereo' in s and 'Audio: aac' in s
        loud=float(re.findall(r'I:\s+([-\d.]+) LUFS',s)[-1]);peak=float(re.findall(r'Peak:\s+([-\d.]+) dBFS',s)[-1])
        assert -15.5<=loud<=-12.5 and peak<=-1
        r.update(lufs=loud,peak_db=peak,audio_sha256=run('-v','error','-i',file,'-map','0:a','-c','copy','-f','hash','-hash','SHA256','-').stdout.decode().strip())
    else:
        assert 'Audio: ' not in s
    print(name,shape,seconds,r.get('audio_sha256','silent'))
    return r
def main():
    vids=[probe(*a) for a in [('breeze.mp4','1080x1440',8),('bloom-zh.mp4','1920x1080',39),('bloom-en.mp4','1920x1080',39),('bloom-vertical.mp4','1080x1920',39)]]
    assert len(set(r['audio_sha256'] for r in vids[1:]))==1
    stills=[]
    for i in range(1,6):
        f=media/f'look0{i}.png'
        b=f.read_bytes()
        assert b[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack_from(">II",b,16)==(1536,1024)
        run('-v','error','-i',f,'-f','null','-')
        stills.append(dict(name=f.name,bytes=len(b),sha256=hashlib.sha256(b).hexdigest()))
    for lang in ['zh','en','vertical']:
        f=media/f'cover-{lang}.jpg'
        assert (b'1080x1920' if lang=='vertical' else b'1920x1080') in run('-i',f,'-f','null','-').stderr
    if '--record' in sys.argv:
        (here/'delivery.json').write_text(json.dumps(dict(films=vids,stills=stills),indent=2,ensure_ascii=False)+'\n',encoding='utf8',newline='\n')
    expected=json.loads((here/'delivery.json').read_text(encoding='utf8'))
    for kind,found in [('films',vids),('stills',stills)]:
        hashes={row['name']:row['sha256'] for row in expected[kind]}
        assert hashes=={row['name']:row['sha256'] for row in found},kind
    print('Media hashes match delivery.json.')
    print('Five triptychs and three matching covers decoded.')
if __name__=='__main__':main()
