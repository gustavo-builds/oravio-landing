# Monta a tela do celular a partir da captura: barra de status em cima, conteúdo, e o rodapé de abas
# da própria captura assentado no pé, acima da curva do canto. Saída 600x1210 (2x de 300x605).
from PIL import Image, ImageDraw, ImageFont
SRC='/mnt/project-files/oravio/capturas-landing/atualizadas-2112/10-inicio-celular.png'
OUT='/mnt/project-files/oravio/hero-humano/img/tela-inicio.webp'
W,H=600,1210; STATUS=92; SEGURO=26
cap=Image.open(SRC).convert('RGB'); cap=cap.crop((0,0,cap.width-16,cap.height)); s=W/cap.width
fundo=cap.getpixel((5,5))
t=Image.new('RGB',(W,H),fundo)
barra=cap.crop((0,1840,cap.width,cap.height)); barra=barra.resize((W,round(barra.height*s)),Image.LANCZOS)
yb=H-SEGURO-barra.height
conteudo=cap.crop((0,0,cap.width,round((yb+barra.height*0.5-STATUS)/s)))
conteudo=conteudo.resize((W,round(conteudo.height*s)),Image.LANCZOS)
t.paste(conteudo,(0,STATUS))
# esmaecido acima do rodapé, como no app
ov=Image.new('RGBA',(W,70)); od=ImageDraw.Draw(ov)
for i in range(70): od.line((0,i,W,i),fill=fundo+(int(235*i/69),))
tt=t.convert('RGBA'); tt.alpha_composite(ov,(0,yb-60)); t=tt.convert('RGB')
t.paste(barra,(0,yb))
d=ImageDraw.Draw(t)
# barra de status alinhada ao centro do furo da câmera (y≈30 em 2x), tamanho de iPhone
f=ImageFont.truetype('/home/user/hero/jakarta.ttf',25); f.set_variation_by_axes([600])
cy=30; ink=(20,32,27)
d.text((66,cy+1),'9:41',font=f,fill=ink,anchor='lm')
x=W-62                                              # bateria
d.rounded_rectangle((x-36,cy-9,x,cy+9),5,outline=ink,width=2); d.rounded_rectangle((x-33,cy-6,x-9,cy+6),3,fill=ink); d.rounded_rectangle((x+2,cy-3,x+4,cy+3),1,fill=ink)
wx=x-58                                             # wi-fi: três arcos e um ponto
for r in (15,10,5): d.arc((wx-r,cy+6-r,wx+r,cy+6+r),228,312,fill=ink,width=3)
d.ellipse((wx-2,cy+5,wx+2,cy+9),fill=ink)
sx=wx-50                                            # sinal: quatro barras
for i,h in enumerate([6,9,13,17]): d.rounded_rectangle((sx+i*7,cy+8-h,sx+i*7+4,cy+8),1.5,fill=ink)
t.save(OUT,quality=92,method=6); t.resize((300,605)).save('/home/user/hero/tela-prev.png')
print(yb, conteudo.size)
