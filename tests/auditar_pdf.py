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


def quadros_da_agenda(ativos, textos):
    """Delimita cada atividade pelo título seguinte na mesma página."""
    titulos = {item["id"]: compacto(item["title"]) for item in ativos}
    resultados = {}
    for item in ativos:
        titulo = titulos[item["id"]]
        encontrados = [(n, p.index(titulo)) for n, p in enumerate(textos) if titulo in p]
        if len(encontrados) != 1:
            resultados[item["id"]] = {"pagina": None, "quadro": False, "descricao": False}
            continue
        n, inicio = encontrados[0]
        pagina = textos[n]
        fim_titulo = inicio + len(titulo)
        proximos = [pagina.find(t, fim_titulo) for t in titulos.values()]
        fim = min((p for p in proximos if p >= 0), default=len(pagina))
        trecho = pagina[fim_titulo:fim]
        hora = item.get("startTime") or "Horário a confirmar"
        if item.get("startTime") and item.get("endTime"):
            hora += " até " + item["endTime"]
            if item["endTime"] < item["startTime"]:
                hora += " (dia seguinte)"
        local = " · ".join(item[k] for k in ("venue", "category") if item.get(k))
        condicoes = {"Entrada": item.get("admission"), "Classificação": item.get("ageRating"),
                     "Acessibilidade": " · ".join(item.get("accessibility") or [])}
        descricao = item.get("description") or ""
        prefixo = compacto(" ".join(descricao.split()[:7]))
        antes_da_descricao = trecho.partition(prefixo)[0] if prefixo else trecho
        quadro = (pagina[:inicio].endswith(compacto(hora))
                  and (not local or compacto(local) in trecho)
                  and all(compacto(rotulo + valor) in antes_da_descricao if valor
                          else compacto(rotulo) not in antes_da_descricao
                          for rotulo, valor in condicoes.items()))
        resultados[item["id"]] = {"pagina": n + 1, "quadro": quadro,
                                  "descricao": compacto(descricao) in trecho}
    return resultados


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
    detalhes = {}
    if modalidade == "programacao":
        detalhes["atividades"] = quadros_da_agenda(ativos, textos)
        verificacoes["demo_agenda_em_duas_paginas"] = len(paginas) == 2
        verificacoes["condicoes_associadas_ao_titulo"] = all(
            a["quadro"] for a in detalhes["atividades"].values()
        )
        verificacoes["descricoes_da_demo_na_pagina_do_titulo"] = all(
            a["descricao"] for a in detalhes["atividades"].values()
        )
        verificacoes["primeira_atividade_na_abertura"] = compacto(ativos[0]["title"]) in textos[0]
        verificacoes["fechamento_com_atividade"] = any(
            compacto(i["title"]) in textos[-1] for i in ativos
        )
    return {"arquivo": arquivo.name, "navegador": navegador, "paginas": len(paginas),
            "verificacoes": verificacoes, **detalhes}


if __name__ == "__main__":
    resultados = [auditar(pdf) for pdf in sorted(evidencias.glob("*.pdf"))]
    (evidencias / "verificacao-pdf.json").write_text(
        json.dumps(resultados, indent=2, ensure_ascii=False), encoding="utf-8")
    erros = [(r["arquivo"], k) for r in resultados for k, v in r["verificacoes"].items() if not v]
    print(f"{len(resultados)} PDFs, {sum(r['paginas'] for r in resultados)} páginas. Falhas: {erros}")
    raise SystemExit(int(len(resultados) != 12 or bool(erros)))

