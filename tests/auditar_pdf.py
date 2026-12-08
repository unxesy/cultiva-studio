"""Confere texto selecionável e dimensões dos PDFs. Executar na raiz studio/."""
import json
import re
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader

evidencias = Path(sys.argv[1] if len(sys.argv) > 1 else "test-results/evidencias")


def compacto(texto):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", texto)).casefold()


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
    return {"arquivo": arquivo.name, "navegador": navegador, "paginas": len(paginas),
            "verificacoes": verificacoes}


if __name__ == "__main__":
    resultados = [auditar(pdf) for pdf in sorted(evidencias.glob("*.pdf"))]
    (evidencias / "verificacao-pdf.json").write_text(
        json.dumps(resultados, indent=2, ensure_ascii=False), encoding="utf-8")
    erros = [(r["arquivo"], k) for r in resultados for k, v in r["verificacoes"].items() if not v]
    print(f"{len(resultados)} PDFs, {sum(r['paginas'] for r in resultados)} páginas. Falhas: {erros}")
    raise SystemExit(int(len(resultados) != 12 or bool(erros)))

