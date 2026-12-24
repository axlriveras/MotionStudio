from PIL import Image
import numpy as np
a=np.zeros((512,910,4),dtype='uint8')
a[:,:,:3]=[19,9,5]
a[:,:,3]=(196*np.clip((np.arange(512)-300)/145,0,1)**1.4)[:,None]
Image.fromarray(a).save('shade.png')
s="""[Script Info]
PlayResX: 910
PlayResY: 512
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Title,Playfair Display,64,&H00E8F7FF,&HFFFFFF,&H90100A05,&H90080402,0,-1,0,0,100,100,0,0,1,0.6,2,5,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
for i,j,w in [(1,5,'En familia'),(7,11,'Amor'),(13,17,'Paz'),(20,24,'¡Feliz Navidad!')]:
 for y,t in [(420,w),(466,r'{\fnDejaVu Sans\i0\fs18\1c&H89CEFA&}─────   ✦   ─────')]:
  s+=f'Dialogue: 0,0:00:{i:02}.00,0:00:{j:02}.00,Title,,0,0,0,,{{\\fad(400,400)\\move(455,{y+12},455,{y},0,450)}}{t}\n'
open('titles.ass','w').write(s)
import subprocess
subprocess.run(['bash','-ec',r"""
ffmpeg -v error -y -i 1224.mp4 -i shade.png -filter_complex "
[0:v]split[x][y];
[x]trim=end_frame=754,eq=gamma=1.055:saturation=1.035, tpad=stop_mode=clone:stop=14,fps=30,format=yuv444p[l];
[y]fps=30,trim=start_frame=768,setpts=PTS-STARTPTS,tpad=start_mode=clone:start=18,setpts=N,fps=30,format=yuv444p[r];
[l][r]xfade=duration=0.6:offset=25,format=yuv420p[v];
[1:v]format=rgba,loop=loop=749:size=1,setpts=N/30/TB,fade=in:st=0.55:d=0.45:alpha=1,fade=out:st=24:d=0.5:alpha=1[sh];
[v][sh]overlay=eof_action=pass,ass=titles.ass,fade=in:n=7,fade=out:s=1035:n=15[out]" -map '[out]' -map 0:a -af 'volume=-1.9dB,afade=t=out:st=34.5:d=0.5' -c:a aac -b:a 224k -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -colorspace bt709 -movflags +faststart Navidad-Tisnado.mp4
"""],check=True)
