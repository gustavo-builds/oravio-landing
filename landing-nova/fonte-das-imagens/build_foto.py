# Uma camada só: moça recortada com a tela verde vazada (a tela do app fica atrás).
import numpy as np
from PIL import Image
SRC='/mnt/project-files/oravio/hero-humano/fotos-cruas/B-reta-distante.webp'
MASK='maskB.png'   # rembg birefnet-portrait (seg.py)
OUT='/mnt/project-files/oravio/hero-humano/img/foto.webp'
X0,Y0,X1,Y1=590,70,1410,1120
a=np.asarray(Image.open(SRC).convert('RGB')).astype(float)
r,g,b=a[...,0],a[...,1],a[...,2]
pm=np.asarray(Image.open(MASK).convert('L')).astype(float)/255
H,W=r.shape
mx=np.maximum(r,b)
phone=np.zeros((H,W),bool); phone[400:1010,780:1100]=True
key=np.clip((g-mx-30)/70,0,1)*phone
near=phone&(g>mx)
a[...,1]=np.where(near,mx+(g-mx)*0.15,g)          # tira o reflexo verde da borda
alpha=(pm*(1-key)*255).clip(0,255).astype('uint8')
im=Image.fromarray(a.clip(0,255).astype('uint8')); im.putalpha(Image.fromarray(alpha))
im.crop((X0,Y0,X1,Y1)).save(OUT,quality=90,method=6)
print('ok', X1-X0, Y1-Y0)
