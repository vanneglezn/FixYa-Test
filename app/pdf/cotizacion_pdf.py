import os
from decimal import Decimal

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def money(value):
    amount = Decimal(value or 0)
    return f"${amount:,.0f}".replace(",", ".")


def safe(value, fallback="No informado"):
    return str(value) if value not in (None, "") else fallback


def format_date(value):
    if not value:
        return "Sin fecha"
    return value.strftime("%d-%m-%Y %H:%M") if hasattr(value, "strftime") else str(value)


def generar_pdf_cotizacion(cotizacion, solicitud, cliente=None, tecnico_usuario=None, tecnico=None, servicio=None, comuna=None):
    os.makedirs("uploads/cotizaciones", exist_ok=True)

    file_name = f"cotizacion_{cotizacion.id_cotizacion}.pdf"
    file_path = os.path.join("uploads", "cotizaciones", file_name)
    public_url = f"/uploads/cotizaciones/{file_name}"

    doc = SimpleDocTemplate(
        file_path,
        pagesize=letter,
        rightMargin=42,
        leftMargin=42,
        topMargin=36,
        bottomMargin=36,
        title=f"FixYa Cotización {cotizacion.id_cotizacion}",
    )

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name="FixTitle", fontName="Helvetica-Bold", fontSize=22, leading=26, textColor=colors.HexColor("#0b2f57")))
    styles.add(ParagraphStyle(name="FixSubtitle", fontName="Helvetica", fontSize=9, leading=12, textColor=colors.HexColor("#475569")))
    styles.add(ParagraphStyle(name="Section", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=colors.HexColor("#165fb4"), spaceBefore=12, spaceAfter=6))
    styles.add(ParagraphStyle(name="BodySmall", fontName="Helvetica", fontSize=9, leading=13, textColor=colors.HexColor("#1e293b")))
    styles.add(ParagraphStyle(name="Legal", fontName="Helvetica", fontSize=8, leading=11, textColor=colors.HexColor("#64748b")))

    story = []
    quote_number = f"COT-{cotizacion.id_cotizacion:04d}"
    status = safe(cotizacion.estado_cotizacion, "ENVIADA")

    header = Table([
        [Paragraph("<b>Fix<span color='#f6bd16'>Ya</span></b>", styles["FixTitle"]), Paragraph(f"<b>COTIZACIÓN</b><br/>N° {quote_number}<br/>Fecha: {format_date(cotizacion.fecha_cotizacion)}", styles["BodySmall"])],
        [Paragraph("Directorio y marketplace de técnicos para el hogar", styles["FixSubtitle"]), Paragraph(f"Estado: <b>{status}</b>", styles["BodySmall"])],
    ], colWidths=[3.6 * inch, 2.4 * inch])
    header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LINEBELOW", (0, 1), (-1, 1), 1, colors.HexColor("#dbeafe")),
    ]))
    story.extend([header, Spacer(1, 12)])

    technician_name = safe(getattr(tecnico_usuario, "nombre_completo", None), cotizacion.tecnico_usuario_rut)
    client_name = safe(getattr(cliente, "nombre_completo", None), solicitud.usuario_rut)
    service_name = safe(getattr(servicio, "nombre_servicio", None), solicitud.tipo_problema)
    commune_name = safe(getattr(comuna, "nombre_comuna", None), "Comuna no informada")

    people_table = Table([
        [Paragraph("DATOS DEL TÉCNICO", styles["Section"]), Paragraph("DATOS DEL CLIENTE", styles["Section"])],
        [
            Paragraph(
                f"<b>{technician_name}</b><br/>RUT: {cotizacion.tecnico_usuario_rut}<br/>Nivel: {safe(getattr(tecnico, 'nivel_tecnico', None))}<br/>Experiencia: {safe(getattr(tecnico, 'experiencia_años', None))} años<br/>Estado: Técnico pendiente/verificado por FixYa",
                styles["BodySmall"],
            ),
            Paragraph(
                f"<b>{client_name}</b><br/>RUT: {solicitud.usuario_rut}<br/>Correo: {safe(getattr(cliente, 'correo', None))}<br/>Teléfono: {safe(getattr(cliente, 'telefono', None))}<br/>Dirección: {safe(solicitud.direccion)}<br/>Comuna: {commune_name}",
                styles["BodySmall"],
            ),
        ],
    ], colWidths=[3 * inch, 3 * inch])
    people_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eff6ff")),
        ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#dbeafe")),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 8),
    ]))
    story.extend([people_table, Spacer(1, 12)])

    story.append(Paragraph("DESCRIPCIÓN DEL TRABAJO SOLICITADO", styles["Section"]))
    story.append(Paragraph(
        f"<b>Servicio:</b> {service_name}<br/><b>Urgencia:</b> {safe(solicitud.urgencia)}<br/><b>Ubicación del problema:</b> {safe(solicitud.ubicacion_problema_referencia)}<br/><br/>{safe(solicitud.descripcion_problema)}",
        styles["BodySmall"],
    ))
    story.append(Spacer(1, 12))

    detail_data = [
        ["Item", "Descripción", "Incluye materiales", "Precio"],
        ["1", safe(cotizacion.mensaje_cotizacion, "Servicio técnico según diagnóstico y alcance descrito."), "A convenir", money(cotizacion.monto_estimado)],
        ["", "TOTAL ESTIMADO", "", money(cotizacion.monto_estimado)],
    ]
    detail_table = Table(detail_data, colWidths=[0.45 * inch, 3.5 * inch, 1.15 * inch, 0.9 * inch])
    detail_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0b2f57")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("BACKGROUND", (0, 2), (-1, 2), colors.HexColor("#fff7d6")),
        ("FONTNAME", (1, 2), (-1, 2), "Helvetica-Bold"),
        ("ALIGN", (3, 1), (3, -1), "RIGHT"),
        ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#cbd5e1")),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e2e8f0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 7),
    ]))
    story.extend([Paragraph("DETALLE DE LA COTIZACIÓN", styles["Section"]), detail_table, Spacer(1, 12)])

    story.append(Paragraph("CONDICIONES DEL SERVICIO", styles["Section"]))
    story.append(Paragraph(
        f"- Vigencia de la cotización: hasta {format_date(cotizacion.fecha_vigencia)}.<br/>"
        "- El monto es estimado y puede cambiar si se detectan trabajos adicionales; cualquier cambio debe ser informado al cliente antes de proceder.<br/>"
        "- La garantía, forma de pago y tiempos finales se acuerdan entre cliente y técnico dentro del marco de la plataforma.<br/>"
        "- La cotización queda formalmente aceptada cuando el cliente la aprueba desde FixYa.",
        styles["BodySmall"],
    ))
    story.append(Spacer(1, 22))

    signatures = Table([
        ["Acepto la cotización", "Emitida por el técnico"],
        ["\n\n______________________________", "\n\n______________________________"],
        [f"{client_name}\nRUT: {solicitud.usuario_rut}", f"{technician_name}\nRUT: {cotizacion.tecnico_usuario_rut}"],
        ["Firma digital verificada por FixYa", "Técnico registrado en FixYa"],
    ], colWidths=[3 * inch, 3 * inch])
    signatures.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("TEXTCOLOR", (0, 3), (-1, 3), colors.HexColor("#64748b")),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    story.extend([signatures, Spacer(1, 14)])

    story.append(Paragraph(
        f"Este documento fue generado automáticamente por la plataforma FixYa. N° {quote_number}. FixYa recomienda mantener la comunicación, aceptación y seguimiento del servicio dentro de la plataforma.",
        styles["Legal"],
    ))

    doc.build(story)
    return public_url
