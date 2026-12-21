# Telas do carrossel da seção 2: todas na proporção da janela (2000x1244), cortadas pelo alto.
from PIL import Image
C='/mnt/project-files/oravio/capturas-landing/'; O='/mnt/project-files/oravio/hero-humano/img/s2/'
for f,n in [('pdf/pdf-previa-1440-claro.png','tela-pdf'),('os/os-detalhe-1440-claro.png','tela-os'),
            ('clientes/cliente-caderno-1440-claro.png','tela-caderno'),('atualizadas-2112/01-inicio-desktop.png','tela-inicio-desktop')]:
    im=Image.open(C+f).convert('RGB'); im=im.resize((2000,round(im.height*2000/im.width)),Image.LANCZOS).crop((0,0,2000,1244))
    im.save(O+n+'.webp',quality=82,method=6); print(n,im.size)
