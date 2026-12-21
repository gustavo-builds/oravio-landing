# As duas telas curtas do celular da seção 2 viram telas inteiras (600 x 1230), para o pé
# do celular não ficar vazio.
#  - cel-aceito-cliente-tela: a página do link rolada até o fim. A parte de baixo do
#    cel-link fica em cima e o aceite embaixo; a emenda é o botão "Copiar código PIX",
#    que aparece nas duas (centro em y=1195 no cel-link e y=60 no aceito-cliente).
#  - cel-pronto-tela: a folha "orçamento pronto" centralizada sobre o fundo do app,
#    como a janela aparece no app.
# Rodar da pasta landing-nova:  python -I fonte-das-imagens/telas_curtas.py
from PIL import Image

W, H = 600, 1230
s2 = "img/s2/"

link = Image.open(s2 + "cel-link.webp").convert("RGB")
aceito = Image.open(s2 + "cel-aceito-cliente.webp").convert("RGB")
topo = H - aceito.height                     # onde o aceite começa na tela
de = 1195 - 60                               # linha do cel-link que encosta no topo do aceite
tela = Image.new("RGB", (W, H))
tela.paste(link.crop((0, de - topo, W, de)), (0, 0))
tela.paste(aceito, (0, topo))
tela.save(s2 + "cel-aceito-cliente-tela.webp", quality=82, method=6)

pronto = Image.open(s2 + "cel-pronto.webp").convert("RGB")
fundo = pronto.getpixel((4, pronto.height // 2))  # o fundo do app, na borda da folha
tela = Image.new("RGB", (W, H), fundo)
tela.paste(pronto, (0, round((H - pronto.height) * 0.42)))  # um pouco acima do meio, como janela
tela.save(s2 + "cel-pronto-tela.webp", quality=82, method=6)
print("ok", fundo)
