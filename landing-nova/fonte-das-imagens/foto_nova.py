# A moça nova (foto de 21/12/2026, celular de frente com a tela em verde puro; a versão final
# tem fundo branco e blusa verde-sálvia, para o recorte separar bem cabelo e blusa).
#  1. Recorta o fundo liso (a cor é medida no alto da foto): o fundo é o que toca a borda e tem a cor
#     dele (distância de cor Lab); a borda fina, fio por fio no cabelo, sai de matting
#     (pymatting: closed-form + foreground estimado, que tira o cinza misturado nos fios).
# Precisa de numpy, scipy e pymatting (rodei num venv à parte).
#  2. A tela verde vira transparente (a captura do app entra por trás, no HTML), com o
#     verde que respinga no aro neutralizado.
#  3. Corta em volta dela e mede os 4 cantos da tela e o pé do celular para o FOTO do script.
# Uso: python -I fonte-das-imagens/foto_nova.py <foto-original> [saida.webp]
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src = sys.argv[1]
saida = sys.argv[2] if len(sys.argv) > 2 else "img/foto.webp"
bruta = Image.open(src)
im = bruta.convert("RGB")
a = np.asarray(im).astype(np.float32)
H, W, _ = a.shape
# a foto pode já vir recortada (PNG com fundo transparente, feito pelo dono): aí o passo 1 não
# roda, e só se arredonda a opacidade (o PNG de 21/12 vinha com 253 de 255 no corpo inteiro,
# 1% de transparência que deixaria o fundo aparecer de leve através dela)
ja_recortada = bruta.mode in ("RGBA", "LA") and (np.asarray(bruta.convert("RGBA"))[..., 3] == 0).mean() > 0.2


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


if ja_recortada:
    alpha = np.asarray(bruta.convert("RGBA"))[..., 3].astype(np.float32) / 255
    alpha[alpha >= 245 / 255] = 1.0
    alpha[alpha < 0.04] = 0
    # fio solto encostado no topo do arquivo: as 10 primeiras linhas somem aos poucos
    alpha[:10] *= (np.arange(10, dtype=np.float32) / 10)[:, None]
    print("foto já recortada: usei a transparência dela")
else:
    L = lab(a)
    # a cor do fundo vem da própria foto: a mediana da faixa de cima (ela não toca o topo)
    cor_fundo = np.median(a[:30].reshape(-1, 3), axis=0)
    print("fundo:", cor_fundo)
    fundo = lab(cor_fundo[None, None, :])[0, 0]
    d = np.linalg.norm(L - fundo, axis=-1)          # distância de cada pixel ao cinza do fundo

    # --- 1. fundo = parecido com o cinza E ligado à borda da foto
    PERTO = 3.0                                       # ΔE abaixo disso é fundo
    cand = d < PERTO
    rot, n = ndimage.label(cand)
    borda = set(np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))) - {0}
    eh_fundo = np.isin(rot, list(borda))
    dentro = ndimage.binary_fill_holes(~eh_fundo)
    # alpha fino por matting (o cabelo): trimap = certeza de dentro / certeza de fora / faixa de
    # dúvida em volta do contorno, mais larga no cabelo (acima do celular), onde há fios soltos
    from pymatting import estimate_alpha_cf, estimate_foreground_ml
    yy, xx = np.nonzero(dentro)
    m = 40
    cy0, cy1, cx0, cx1 = max(0, yy.min() - m), H, max(0, xx.min() - m), min(W, xx.max() + m)
    sub = (a[cy0:cy1, cx0:cx1] / 255.0).astype(np.float64)
    dsub = dentro[cy0:cy1, cx0:cx1]
    cabelo = np.zeros_like(dsub); cabelo[: max(0, 425 - cy0), :] = True   # acima do topo da tela verde
    certo_dentro = ndimage.binary_erosion(dsub, iterations=4)
    fora_perto = ndimage.binary_dilation(dsub, iterations=4)
    fora_cabelo = ndimage.binary_dilation(dsub, iterations=16)
    fora = ~np.where(cabelo, fora_cabelo, fora_perto)
    certo_dentro &= ~(cabelo & ~ndimage.binary_erosion(dsub, iterations=10))
    trimap = np.full(dsub.shape, 0.5); trimap[certo_dentro] = 1.0; trimap[fora] = 0.0
    alpha_sub = estimate_alpha_cf(sub, trimap)
    cor_sub = estimate_foreground_ml(sub, alpha_sub)               # tira o cinza misturado nos fios
    alpha = np.zeros((H, W), np.float32); alpha[cy0:cy1, cx0:cx1] = alpha_sub
    a = a.copy(); a[cy0:cy1, cx0:cx1] = np.clip(cor_sub * 255, 0, 255)
    alpha[alpha < 0.04] = 0

# --- 2. a tela verde (medida na foto ORIGINAL: o foreground estimado mexe nas bordas)
orig = np.asarray(im).astype(np.float32)
verdice = orig[..., 1] - np.maximum(orig[..., 0], orig[..., 2])
r, g, b = a[..., 0], a[..., 1], a[..., 2]
tela = verdice > 90
tela = ndimage.binary_opening(tela, iterations=1)
rotv, nv = ndimage.label(tela)
maior = np.argmax(np.bincount(rotv.ravel())[1:]) + 1
tela = rotv == maior
tela_suave = np.clip((verdice - 25) / 65, 0, 1) * ndimage.binary_dilation(tela, iterations=3)

# a linha preta entre a tela e o aro com a MESMA espessura nos 4 lados (regra das artes com
# aparelho). Na foto de 21/12 ela variava de 3 a 9 px. O contorno de fora da linha (onde o preto
# encontra o metal) é o formato do aparelho; a tela nova é esse contorno recuado BORDA px, e o
# que ficar entre os dois vira preto. A gota da câmera, no meio do topo, continua na foto.
BORDA = 6
escuro = orig.sum(2) < 200
fora = tela | (escuro & ndimage.binary_dilation(tela, iterations=14))
rot4, _ = ndimage.label(fora)
fora = ndimage.binary_fill_holes(rot4 == np.bincount(rot4[tela]).argmax())
dist = ndimage.distance_transform_edt(fora)
abre = np.clip(dist - BORDA, 0, 1)                      # 0 na linha preta, 1 dentro (com 1 px de suavização)
ys0 = np.nonzero(tela)[0].min(); xc = np.nonzero(tela)[1].mean()
miolo, nm = ndimage.label((dist > BORDA) & ~tela & escuro)
for i in range(1, nm + 1):
    yy_, xx_ = np.nonzero(miolo == i)
    if abs(xx_.mean() - xc) < 25 and yy_.mean() - ys0 < 40 and len(yy_) > 30:
        abre = abre * (1 - ndimage.binary_dilation(miolo == i, iterations=1))   # a gota fica
pinta = fora & (abre < 1) & (ndimage.binary_dilation(tela, iterations=2) | (verdice > 25))
a = a.copy(); a[pinta] = 6                               # o verde que sobrou na linha vira preto
tela_suave = np.maximum(abre, 0)
alpha = np.maximum(alpha * (1 - tela_suave), np.where(pinta, 1 - abre, 0))
tela = abre >= 0.5
# o respingo verde no aro: o verde não passa o maior dos outros dois canais
perto_tela = ndimage.binary_dilation(tela, iterations=8)
g2 = np.where(perto_tela, np.minimum(g, np.maximum(r, b) + 4), g)
rgb = np.stack([r, g2, b], -1)

ys, xs = np.nonzero(tela)
print("tela verde (foto inteira): x", xs.min(), xs.max(), " y", ys.min(), ys.max())
# cantos da tela: uma reta ajustada em cada lado (longe dos cantos arredondados e da gota da
# câmera) e os cantos no cruzamento delas. Pegar os pontos extremos da diagonal cai em cima
# da curva do canto e dá a proporção errada (0,468 em vez de 0,486).
def reta(us, vs):
    A = np.vstack([us, np.ones_like(us)]).T
    return np.linalg.lstsq(A, vs, rcond=None)[0]
lin = np.arange(ys.min() + 60, ys.max() - 60)
col = np.arange(xs.min() + 60, xs.max() - 60)
col_topo = col[np.abs(col - (xs.min() + xs.max()) / 2) > 30]
r_esq = reta(lin, np.array([np.nonzero(tela[y])[0].min() for y in lin]))
r_dir = reta(lin, np.array([np.nonzero(tela[y])[0].max() + 1 for y in lin]))
r_topo = reta(col_topo, np.array([np.nonzero(tela[:, c])[0].min() for c in col_topo]))
r_base = reta(col, np.array([np.nonzero(tela[:, c])[0].max() + 1 for c in col]))
def cruza(v, h):
    y = (h[0] * v[1] + h[1]) / (1 - h[0] * v[0]); return v[0] * y + v[1], y
cantos = [cruza(r_esq, r_topo), cruza(r_dir, r_topo), cruza(r_dir, r_base), cruza(r_esq, r_base)]

# --- 3. cortar em volta dela (com folga) e salvar
A = (alpha * 255).astype(np.uint8)
yy, xx = np.nonzero(A > 8)
x0, x1 = max(0, xx.min() - 12), min(W, xx.max() + 12)
y0, y1 = max(0, yy.min() - 12), H
out = np.dstack([rgb, A])[y0:y1, x0:x1].astype(np.uint8)
foto = Image.fromarray(out, "RGBA")
foto.save(saida, quality=88, method=6, exact=False)
w, h = foto.size
print("saída", saida, foto.size)
print("FOTO.tamanho:", [w, h])
print("FOTO.tela:", [[round(float(x - x0), 1), round(float(y - y0), 1)] for x, y in cantos])
wt = (cantos[1][0] - cantos[0][0] + cantos[2][0] - cantos[3][0]) / 2
ht = (cantos[3][1] - cantos[0][1] + cantos[2][1] - cantos[1][1]) / 2
print("tela: proporção %.4f (as capturas do app: 600/1210 = 0,4959)" % (wt / ht))
print("FOTO.cabeca:", int(yy.min() - y0), " FOTO.centroCelular:", round(float(sum(c[0] for c in cantos) / 4 - x0), 1))
# pé do celular: a base da tela mais a borda do aparelho. Na foto de fundo cinza a borda mediu
# 10 px para 271 de tela (3,8%); procurar o fim do aro pela cor falha com a blusa verde-sálvia,
# que é tão escura quanto o metal.
base = (cantos[2][1] + cantos[3][1]) / 2 + 0.038 * wt
print("FOTO.base:", round(float(base - y0)))
print("corte na foto original: x", x0, "y", y0)
