"""Calculo de versao SemVer e geracao de notas da release para o projeto Portifolio.

Politica de versionamento:
- Versao atual = maior tag vX.Y.Z do repositorio (pre-releases e tags fora do padrao sao ignoradas).
- Sem tag anterior, a primeira release e 0.1.0 (v0.1.0).
- Incremento definido pelo rotulo do PR (versao:major > versao:minor > versao:patch); sem rotulo, pelo titulo
  no padrao Conventional Commits ("tipo!:" ou "BREAKING CHANGE" = major, "feat:" = minor; padrao = patch).
- Rotulo versao:pular: o merge nao gera tag/release SemVer.
- Rotulo deploy:pular: o merge nao dispara o deploy para o GitHub Pages.
- Disparo manual (workflow_dispatch): aceita versao explicita X.Y.Z (precisa ser maior que a atual) ou --apenas-deploy.

Titulo e rotulos do PR sao lidos diretamente do JSON da API do GitHub (--pr-json), nunca interpolados no shell.
"""

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

PADRAO_VERSAO = re.compile(r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)\Z")
PRIMEIRA_VERSAO = (0, 1, 0)
ROTULO_PULAR = "versao:pular"
ROTULO_DEPLOY_PULAR = "deploy:pular"
ROTULOS_TIPO = {"versao:major": "major", "versao:minor": "minor", "versao:patch": "patch"}
ORDEM_TIPO = {"patch": 0, "minor": 1, "major": 2}
TITULO_CONVENCIONAL = re.compile(r"^\s*(?P<tipo>[A-Za-z]+)(?:\([^)]*\))?(?P<quebra>!)?:\s")


class ErroVersao(ValueError):
    """Versao invalida, duplicada ou menor que a atual."""


def analisar_versao(texto):
    """Converte uma string MAJOR.MINOR.PATCH em tupla de inteiros."""
    correspondencia = PADRAO_VERSAO.match((texto or "").strip())
    if not correspondencia:
        raise ErroVersao(f"Versao fora do padrao MAJOR.MINOR.PATCH: {texto!r}")
    return tuple(int(parte) for parte in correspondencia.groups())


def formatar(versao):
    """Formata uma tupla (major, minor, patch) como texto."""
    return ".".join(str(parte) for parte in versao)


def versoes_das_tags(tags):
    """Extrai e ordena versoes SemVer das tags vX.Y.Z; outros formatos sao ignorados."""
    versoes = set()
    for tag in tags:
        nome = (tag or "").strip()
        if nome.startswith("v") and PADRAO_VERSAO.match(nome[1:]):
            versoes.add(analisar_versao(nome[1:]))
    return sorted(versoes)


def tipo_do_incremento(rotulos, titulo):
    """Determina (tipo, motivo) do incremento: rotulo > titulo Conventional Commits > patch."""
    tipos = [ROTULOS_TIPO[r] for r in rotulos if r in ROTULOS_TIPO]
    if tipos:
        tipo = max(tipos, key=ORDEM_TIPO.__getitem__)
        return tipo, f"rotulo versao:{tipo} do PR"
    titulo = titulo or ""
    if "BREAKING CHANGE" in titulo:
        return "major", "titulo do PR com BREAKING CHANGE"
    correspondencia = TITULO_CONVENCIONAL.match(titulo)
    if correspondencia:
        if correspondencia.group("quebra"):
            return "major", "titulo do PR com '!' (quebra de compatibilidade)"
        if correspondencia.group("tipo").lower() == "feat":
            return "minor", "titulo do PR 'feat:' (funcionalidade nova)"
    return "patch", "padrao (sem rotulo de versao nem titulo feat/quebra)"


def incrementar(versao, tipo):
    """Incrementa uma tupla SemVer conforme o tipo informado."""
    major, minor, patch = versao
    if tipo == "major":
        return (major + 1, 0, 0)
    if tipo == "minor":
        return (major, minor + 1, 0)
    if tipo == "patch":
        return (major, minor, patch + 1)
    raise ErroVersao(f"Tipo de incremento desconhecido: {tipo!r}")


def calcular(tags, rotulos=(), titulo="", explicita="", apenas_deploy=False):
    """Decide se publica release, se faz deploy no Pages e qual e a proxima versao SemVer."""
    rotulos = [str(r).strip() for r in rotulos or () if str(r).strip()]
    existentes = versoes_das_tags(tags)
    atual = existentes[-1] if existentes else None
    anterior = f"v{formatar(atual)}" if atual else ""
    explicita = (explicita or "").strip()

    if apenas_deploy:
        return {
            "anterior": anterior,
            "publicar": False,
            "deploy_pages": True,
            "versao": "",
            "tag": "",
            "tipo": "",
            "motivo": "disparo manual apenas deploy",
        }

    deploy_pages = ROTULO_DEPLOY_PULAR not in rotulos

    if not explicita and ROTULO_PULAR in rotulos:
        return {
            "anterior": anterior,
            "publicar": False,
            "deploy_pages": deploy_pages,
            "versao": "",
            "tag": "",
            "tipo": "",
            "motivo": "rotulo versao:pular",
        }

    if explicita:
        nova = analisar_versao(explicita)
        if nova in existentes:
            raise ErroVersao(f"A tag v{explicita} ja existe: escolha outra versao.")
        if atual and nova <= atual:
            raise ErroVersao(f"A versao {explicita} nao e maior que a atual {formatar(atual)}.")
        tipo, motivo = "explicita", "versao informada no disparo manual"
    elif atual is None:
        nova, tipo, motivo = PRIMEIRA_VERSAO, "inicial", "primeira release (nenhuma tag vX.Y.Z anterior)"
    else:
        tipo, motivo = tipo_do_incremento(rotulos, titulo)
        nova = incrementar(atual, tipo)

    if nova in existentes:
        raise ErroVersao(f"A tag v{formatar(nova)} ja existe.")

    return {
        "anterior": anterior,
        "publicar": True,
        "deploy_pages": deploy_pages,
        "versao": formatar(nova),
        "tag": f"v{formatar(nova)}",
        "tipo": tipo,
        "motivo": motivo,
    }


def tags_do_remoto(remoto="origin"):
    """Consulta as tags do repositorio remoto via git ls-remote."""
    saida = subprocess.run(
        ["git", "ls-remote", "--tags", "--refs", remoto], check=True, capture_output=True, text=True
    ).stdout
    return [linha.split("refs/tags/", 1)[1] for linha in saida.splitlines() if "refs/tags/" in linha]


def dados_do_pr(caminho):
    """Extrai (numero, titulo, rotulos) do JSON retornado pela API do GitHub."""
    with open(caminho, encoding="utf-8") as arquivo:
        dados = json.load(arquivo)
    if not isinstance(dados, dict):
        raise ErroVersao("JSON do PR invalido.")
    rotulos = [str(r.get("name", "")) for r in dados.get("labels") or () if isinstance(r, dict)]
    numero = str(dados.get("number") or "").strip()
    titulo = " ".join(str(dados.get("title") or "").split())
    return numero, titulo, rotulos


def montar_notas(versao, tipo, motivo, anterior, commit, pr_numero="", pr_titulo=""):
    """Monta o cabecalho Markdown das notas da release."""
    linhas = [f"## Portifolio {versao}", ""]
    if pr_numero:
        linhas.append(f"* **Origem:** PR #{pr_numero} - {pr_titulo or '(sem titulo)'}")
    linhas.append(f"* **Versão anterior:** {anterior or 'nenhuma (primeira release)'}")
    linhas.append(f"* **Incremento SemVer:** {tipo} ({motivo})")
    linhas.append(f"* **Commit:** `{commit}`")
    linhas.append("")
    return "\n".join(linhas)


def _gravar_saida_github(resultado):
    caminho = os.environ.get("GITHUB_OUTPUT")
    if not caminho:
        return
    with open(caminho, "a", encoding="utf-8") as arquivo:
        for chave, valor in resultado.items():
            texto = str(valor).lower() if isinstance(valor, bool) else str(valor)
            arquivo.write(f"{chave}={texto.replace(chr(10), ' ')}\n")


def main(argv=None):
    """Ponto de entrada CLI para calculo de versao e geracao de notas."""
    parser = argparse.ArgumentParser(description="Calcula versao SemVer e gera notas de release.")
    sub = parser.add_subparsers(dest="comando", required=True)

    calc = sub.add_parser("calcular", help="Calcula a proxima versao SemVer e flags de publicacao.")
    calc.add_argument("--pr-json", help="Caminho para o JSON do PR (API do GitHub).")
    calc.add_argument("--versao", default="", help="Versao explicita X.Y.Z (disparo manual).")
    calc.add_argument("--apenas-deploy", action="store_true", help="Reexecuta apenas deploy no GitHub Pages.")
    calc.add_argument("--tags", nargs="*", help="Lista de tags para simulacao/teste local.")

    notas = sub.add_parser("notas", help="Gera o arquivo Markdown de cabecalho da release.")
    notas.add_argument("--versao", required=True)
    notas.add_argument("--tipo", required=True)
    notas.add_argument("--motivo", required=True)
    notas.add_argument("--anterior", default="")
    notas.add_argument("--commit", required=True)
    notas.add_argument("--pr-json", help="Caminho opcional para o JSON do PR.")
    notas.add_argument("--saida", required=True, help="Arquivo de saida Markdown.")

    args = parser.parse_args(argv)

    try:
        if args.comando == "calcular":
            titulo, rotulos = "", []
            if args.pr_json:
                _, titulo, rotulos = dados_do_pr(args.pr_json)
            tags = args.tags if args.tags is not None else tags_do_remoto()
            resultado = calcular(
                tags,
                rotulos=rotulos,
                titulo=titulo,
                explicita=args.versao,
                apenas_deploy=args.apenas_deploy,
            )
            _gravar_saida_github(resultado)
            print(json.dumps(resultado, ensure_ascii=True))
            return 0

        pr_numero, pr_titulo = "", ""
        if args.pr_json and Path(args.pr_json).is_file():
            pr_numero, pr_titulo, _ = dados_do_pr(args.pr_json)
        conteudo = montar_notas(
            versao=args.versao,
            tipo=args.tipo,
            motivo=args.motivo,
            anterior=args.anterior,
            commit=args.commit,
            pr_numero=pr_numero,
            pr_titulo=pr_titulo,
        )
        Path(args.saida).write_text(conteudo, encoding="utf-8")
        return 0
    except (ErroVersao, subprocess.CalledProcessError, json.JSONDecodeError, OSError) as erro:
        print(f"ERRO: {erro}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
