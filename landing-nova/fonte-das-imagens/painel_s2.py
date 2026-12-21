# Seção 2: a segunda tela (o painel que fica por cima do computador), na composição do Gustavo
# de 21/12: o cartão do faturamento com o gráfico e, embaixo, a ação do dia. Sai recortado da
# captura do computador, que já traz os dois em 2x. Uso: python painel_s2.py (na landing-nova).
from PIL import Image

im = Image.open("img/s2/tela-inicio-desktop.webp").convert("RGB")
painel = im.crop((327, 138, 1065, 954))
painel.save("img/s2/painel-faturamento.webp", quality=90, method=6)
print(painel.size)
