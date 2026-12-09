"""Recorta a folha A4 das capturas do visualizador de PDF do Chrome.

Uso: python docs/apresentacao/fonte/recortar.py <pasta-das-capturas>
Grava pdf-*-folha.png ao lado de cada pdf-*-pN.png. Requer Pillow.
"""
import sys
from pathlib import Path

from PIL import Image


def maior_trecho(valores):
    """Início e fim (exclusivo) do maior trecho contínuo de verdadeiros."""
    melhor, ini = (0, 0), None
    for i, v in enumerate(list(valores) + [False]):
        if v and ini is None:
            ini = i
        elif not v and ini is not None:
            if i - ini > melhor[1] - melhor[0]:
                melhor = (ini, i)
            ini = None
    return melhor


def folha(caminho: Path) -> Image.Image:
    """O fundo do visualizador é cinza-escuro uniforme; a folha é clara."""
    im = Image.open(caminho).convert("RGB")
    cinza = im.convert("L")
    w, h = cinza.size
    px = cinza.load()
    fundo = lambda x, y: px[x, y] < 60
    passo = 6
    coluna_de_folha = [
        sum(not fundo(x, y) for y in range(0, h, passo)) > h / passo / 2
        for x in range(w)
    ]
    esq, dir_ = maior_trecho(coluna_de_folha)
    # As margens laterais da folha são brancas de cima a baixo.
    linha_de_folha = [
        not fundo(esq + 5, y) and not fundo(dir_ - 6, y) for y in range(h)
    ]
    topo, base = maior_trecho(linha_de_folha)
    # A4: altura = largura x 1,4142. O visualizador pode cortar o pé da folha.
    base = min(base, topo + round((dir_ - esq) * 1.4142))
    return im.crop((esq, topo, dir_, base))


pasta = Path(sys.argv[1])
for p in sorted(p for p in pasta.glob("pdf-*-p*.png") if not p.stem.endswith("-folha")):
    folha(p).save(p.with_name(p.stem + "-folha.png"))
    print(p.name)
