"""Avisa si alguna obra, edición o página apunta a una imagen de /img que no existe.

Lo corre la GitHub Action antes de armar el sitio. No frena la publicación:
deja un aviso amarillo en la corrida ("Annotations") con el archivo y la ruta rota.
Pasa cuando se mueve, renombra o borra una foto desde la biblioteca de medios del CMS,
porque el CMS no actualiza las obras que la usaban.
"""
import sys
from pathlib import Path

import yaml

RAIZ = Path(__file__).resolve().parent.parent
CARPETAS = ["_proyectos", "_ediciones", "_registro"]


def rutas(o):
    if isinstance(o, dict):
        for v in o.values():
            yield from rutas(v)
    elif isinstance(o, list):
        for v in o:
            yield from rutas(v)
    elif isinstance(o, str) and o.startswith("/img/"):
        yield o


def leer(f: Path):
    texto = f.read_text(encoding="utf-8")
    if f.suffix == ".md":
        partes = texto.split("---", 2)
        texto = partes[1] if len(partes) > 2 else ""
    return yaml.safe_load(texto) or {}


def main() -> int:
    archivos = [f for c in CARPETAS for f in sorted((RAIZ / c).glob("*.md"))]
    archivos += sorted((RAIZ / "_data").glob("*.yml"))
    rotas = 0
    for f in archivos:
        for r in sorted(set(rutas(leer(f)))):
            p = RAIZ / r.lstrip("/")
            pedidos = [p]
            if p.suffix == ".webp" and not p.stem.endswith("-m"):
                pedidos.append(p.with_name(p.stem + "-m.webp"))
            for q in pedidos:
                if not q.exists():
                    rotas += 1
                    rel = f.relative_to(RAIZ).as_posix()
                    print(f"::warning file={rel}::Imagen que no existe: {q.relative_to(RAIZ).as_posix()}")
    print(f"Imágenes revisadas. Rotas: {rotas}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
