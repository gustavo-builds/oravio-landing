# O celular da seção 2: a moldura real do mockup-android.png (raiz do repositório), com
#  - a linha preta entre a tela e o aro IGUAL nos 4 lados (no original: 11 px dos lados,
#    16 em cima e 25 embaixo; o dono percebe essa diferença);
#  - o corpo encurtado num trecho reto do meio (sem botões), para a tela ter a proporção
#    das capturas do app (600 x 1230) e nada ser cortado;
#  - a câmera furada mantida;
#  - a borda preta da mesma cor nos 4 lados (em cima ela era cinza do reflexo).
# Rodar da pasta landing-nova:  python -I fonte-das-imagens/aparelho_s2.py
# Sai img/s2/aparelho.webp e imprime a posição da tela em % (vai para o CSS de .celular).
from PIL import Image, ImageDraw

SS = 4  # supersample para as bordas arredondadas saírem lisas
src = Image.open("../mockup-android.png").convert("RGBA")
W, H = src.size

# borda interna do aro (onde o preto começa), medida no original
ARO = dict(esq=66, dir=797, topo=34, base=1786)
PRETO = 11                                   # a linha preta, igual nos 4 lados
tela = (ARO["esq"] + PRETO, ARO["topo"] + PRETO, ARO["dir"] - PRETO, ARO["base"] - PRETO)


def raio_da_tela():
    # o canto do recorte original: distância na diagonal do canto até a tela = R(√2-1)
    px = src.load()
    x0, y0 = 77, 50
    d = 0
    while px[x0 + d, y0 + d][3] > 128:
        d += 1
    return round(d / (2 ** 0.5 - 1))


R = raio_da_tela()


def mascara(ret, r):
    m = Image.new("L", (W * SS, H * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle([v * SS for v in ret], r * SS, fill=255)
    return m.resize((W, H), Image.LANCZOS)


m_tela = mascara(tela, R)
m_preto = mascara((ARO["esq"], ARO["topo"], ARO["dir"], ARO["base"]), R + PRETO)

# a câmera: os pixels opacos no alto da tela original
px = src.load()
cam = [(x, y) for y in range(58, 160) for x in range(370, 490) if px[x, y][3] > 128]  # abaixo da borda
cx = sum(x for x, _ in cam) / len(cam); cy = sum(y for _, y in cam) / len(cam)
rc = max(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 for x, y in cam) + 1.5

out = src.copy(); po = out.load(); mt = m_tela.load(); mp = m_preto.load()
for y in range(ARO["topo"], ARO["base"] + 1):
    for x in range(ARO["esq"], ARO["dir"] + 1):
        if (x - cx) ** 2 + (y - cy) ** 2 <= rc ** 2:
            continue                                   # a câmera fica como está
        cobre_tela = mt[x, y] / 255
        dentro_do_preto = mp[x, y] / 255
        r, g, b, a = po[x, y]
        if dentro_do_preto > 0 and a < 250:            # o buraco original vira preto...
            r, g, b = 0, 0, 0
            a = round(255 * dentro_do_preto + a * (1 - dentro_do_preto))
        elif dentro_do_preto > 0:
            # ...e a borda inteira fica do mesmo preto: em cima ela era cinza-escuro (reflexo do
            # vidro na pose de frente) e parecia mais fina que as laterais
            k = dentro_do_preto
            r, g, b = (round(c * (1 - k) + 6 * k) for c in (r, g, b))
        po[x, y] = (r, g, b, round(a * (1 - cobre_tela)))  # ...e a tela nova é recortada

# encurtar num trecho reto (os botões laterais acabam antes de y=850)
tw, th = tela[2] - tela[0], tela[3] - tela[1]
alvo = round(tw * 1230 / 600)
corte = th - alvo
a, b = 900, 900 + corte
curto = Image.new("RGBA", (W, H - corte))
curto.paste(out.crop((0, 0, W, a)), (0, 0))
curto.paste(out.crop((0, b, W, H)), (0, a))
tela_curta = (tela[0], tela[1], tela[2], tela[3] - corte)

# só o aparelho (sem a sobra transparente em volta) e numa largura que basta para 2x
bbox = curto.getbbox()
curto = curto.crop(bbox)
L = 560
k = L / curto.width
final = curto.resize((L, round(curto.height * k)), Image.LANCZOS)
final.save("img/s2/aparelho.webp", quality=90, method=6)

x0, y0 = tela_curta[0] - bbox[0], tela_curta[1] - bbox[1]
fw, fh = curto.width, curto.height
print(f"aparelho {final.size}  raio da tela {R}px  preto {PRETO}px  corte {corte}px")
print(f"tela: left {x0 / fw * 100:.3f}%  top {y0 / fh * 100:.3f}%  width {tw / fw * 100:.3f}%  height {alvo / fh * 100:.3f}%")
print(f"raio da tela em % da largura da tela: {R / tw * 100:.3f}%  (border-radius: {R / tw * 100:.2f}% / {R / alvo * 100:.2f}%)")
print(f"proporção do aparelho: {fw} / {fh}")
