# Telas de celular da seção 2 (claras), 600px de largura, cortadas pelo alto até a proporção do aparelho.
from PIL import Image
C='/mnt/project-files/oravio/capturas-landing/atualizadas-2112/'; O='/mnt/project-files/oravio/hero-humano/img/s2/'
for f,n in [('14-orcamento-pronto-celular.png','cel-pronto'),('15-link-do-cliente-celular.png','cel-link'),
            ('16-aceito-pelo-cliente-celular.png','cel-aceito-cliente'),('17-aceito-no-app-celular.png','cel-aceito-app'),
            ('10-inicio-celular.png','cel-inicio')]:
    im=Image.open(C+f).convert('RGB'); im=im.resize((600,round(im.height*600/im.width)),Image.LANCZOS)
    im=im.crop((0,0,600,min(im.height,1230))); im.save(O+n+'.webp',quality=82,method=6); print(n,im.size, im.getpixel((5,im.height-5)))
