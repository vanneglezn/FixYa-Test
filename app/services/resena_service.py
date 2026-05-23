from datetime import datetime
import re
import unicodedata

PALABRAS_OFENSIVAS = [
    "idiota",
    "estupido",
    "imbecil",
    "mierda",
    "weon",
    "weon",
    "ctm",
    "basura",
    "inutil",
    "maldito",
]


def normalizar_texto(texto: str) -> str:
    texto = texto or ""
    texto = unicodedata.normalize("NFD", texto.lower())
    texto = "".join(char for char in texto if unicodedata.category(char) != "Mn")
    return texto


def detectar_lenguaje_ofensivo(comentario: str):
    if not comentario:
        return False, None

    comentario_normalizado = normalizar_texto(comentario)
    for palabra in PALABRAS_OFENSIVAS:
        patron = rf"\b{re.escape(normalizar_texto(palabra))}\b"
        if re.search(patron, comentario_normalizado):
            return True, palabra

    return False, None


def preparar_estado_resena(comentario: str):
    ofensiva, palabra = detectar_lenguaje_ofensivo(comentario)

    if ofensiva:
        return {
            "resena_activa": "N",
            "resena_reportada": "S",
            "motivo_reporte": f"Lenguaje inapropiado detectado automáticamente: palabra '{palabra}'.",
            "fecha_reporte": datetime.utcnow(),
            "reporte_resuelto": "N"
        }

    return {
        "resena_activa": "S",
        "resena_reportada": "N",
        "motivo_reporte": None,
        "fecha_reporte": None,
        "reporte_resuelto": None
    }