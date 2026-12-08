"""Confere texto selecionável e dimensões dos PDFs. Executar na raiz studio/."""
import json
import re
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader

evidencias = Path(sys.argv[1] if len(sys.argv) > 1 else "test-results/evidencias")


def compacto(texto):
    return re.sub(r"[\s\u00ad]+", "", unicodedata.normalize("NFKC", texto)).casefold()


def auditar(arquivo):
    modalidade, navegador = arquivo.stem.split("-")
    fonte = (Path("testes/fixtures/fixture-estresse-tipografia.cultiva.json")
             if modalidade == "estresse" else Path(f"demos/demo-{modalidade}.cultiva.json"))
    projeto = json.loads(fonte.read_text(encoding="utf-8"))
    paginas = PdfReader(arquivo).pages
    textos = [compacto(p.extract_text() or "") for p in paginas]
    texto = "".join(textos)
    verificacoes = {
        "A4": all(abs(float(p.mediabox.width) - 595.28) < 2 and
                  abs(float(p.mediabox.height) - 841.89) < 2 for p in paginas),
        "texto_em_todas_as_paginas": all(textos),
        "titulo": compacto(projeto["meta"]["title"]) in texto,
        "todos_os_itens_visiveis": all(compacto(i["title"]) in texto
                                       for i in projeto["items"] if not i["hidden"]),
        "ocultos_ausentes": all(compacto(i["title"]) not in texto
                                for i in projeto["items"] if i["hidden"]),
        "selo_conforme_documento": (compacto("Exemplo · demonstração") in texto)
                                    == projeto.get("isDemo", False),
        "controles_ausentes": all(compacto(t) not in texto for t in
                                   ["Salvo neste navegador", "Importar projeto", "Começar em branco"]),
        "colofao": compacto("Composto no CULTIVA Studio") in texto,
    }
    ativos = [i for i in projeto["items"] if not i["hidden"]]
    if modalidade in ("catalogo", "portfolio", "estresse"):
        verificacoes["inicio_das_descricoes_com_titulo"] = all(
            any(compacto(i["title"]) in p and compacto(" ".join(i["description"].split()[:7])) in p
                for p in textos) for i in ativos if i.get("description", "").strip()
        )
    if modalidade == "programacao":
        verificacoes["agenda_em_ate_tres_paginas"] = len(paginas) <= 3
        verificacoes["primeira_atividade_na_abertura"] = compacto(ativos[0]["title"]) in textos[0]
        verificacoes["fechamento_com_atividade"] = any(
            compacto(i["title"]) in textos[-1] for i in ativos
        )
    return {"arquivo": arquivo.name, "navegador": navegador, "paginas": len(paginas),
            "verificacoes": verificacoes}


if __name__ == "__main__":
    resultados = [auditar(pdf) for pdf in sorted(evidencias.glob("*.pdf"))]
    (evidencias / "verificacao-pdf.json").write_text(
        json.dumps(resultados, indent=2, ensure_ascii=False), encoding="utf-8")
    erros = [(r["arquivo"], k) for r in resultados for k, v in r["verificacoes"].items() if not v]
    print(f"{len(resultados)} PDFs, {sum(r['paginas'] for r in resultados)} páginas. Falhas: {erros}")
    raise SystemExit(int(len(resultados) != 12 or bool(erros)))

