# import re
# from io import BytesIO
# from reportlab.lib.pagesizes import letter
# from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
# from reportlab.lib.units import inch
# from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
# from reportlab.lib import colors


# def _markdown_lite_to_html(text: str) -> str:
#     """Very small markdown->reportlab-html converter: bold + line breaks only.
#     ReportLab's Paragraph supports a limited HTML-like subset natively."""
#     if not text:
#         return ""
#     text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
#     text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
#     text = text.replace("\n", "<br/>")
#     return text


# def generate_meeting_pdf(meeting) -> BytesIO:
#     buffer = BytesIO()
#     doc = SimpleDocTemplate(
#         buffer, pagesize=letter,
#         topMargin=0.75 * inch, bottomMargin=0.75 * inch,
#         leftMargin=0.75 * inch, rightMargin=0.75 * inch,
#     )
#     styles = getSampleStyleSheet()
#     title_style = ParagraphStyle("TitleCustom", parent=styles["Title"], fontSize=20, spaceAfter=6)
#     heading_style = ParagraphStyle("HeadingCustom", parent=styles["Heading2"], spaceBefore=16, spaceAfter=8, textColor=colors.HexColor("#1F6F65"))
#     meta_style = ParagraphStyle("Meta", parent=styles["Normal"], textColor=colors.grey, fontSize=9, spaceAfter=16)
#     body_style = ParagraphStyle("Body", parent=styles["Normal"], fontSize=10.5, leading=15)

#     story = []
#     story.append(Paragraph(meeting.title or meeting.source, title_style))
#     story.append(Paragraph(f"Source: {meeting.source} &nbsp;&nbsp;|&nbsp;&nbsp; Language: {meeting.language}", meta_style))
#     story.append(HRFlowable(width="100%", color=colors.HexColor("#e1dacb")))

#     sections = [
#         ("Summary", meeting.summary),
#         ("Action Items", meeting.action_items),
#         ("Key Decisions", meeting.key_decisions),
#         ("Open Questions", meeting.open_questions),
#     ]
#     for heading, content in sections:
#         story.append(Paragraph(heading, heading_style))
#         story.append(Paragraph(_markdown_lite_to_html(content or "N/A"), body_style))

#     story.append(Paragraph("Full Transcript", heading_style))
#     transcript_style = ParagraphStyle("Transcript", parent=body_style, fontName="Courier", fontSize=8.5, leading=12, textColor=colors.HexColor("#333333"))
#     story.append(Paragraph(_markdown_lite_to_html(meeting.transcript or ""), transcript_style))

#     doc.build(story)
#     buffer.seek(0)
#     return buffer










import re
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, ListFlowable, ListItem
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT


def _inline_md_to_html(text: str) -> str:
    """Convert inline markdown (bold, italic) to ReportLab's limited HTML subset."""
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"<i>\1</i>", text)
    return text


def _markdown_to_flowables(text: str, styles: dict) -> list:
    """
    Minimal line-based markdown parser: turns #/##/### headings, -/*/numbered
    lists, and **bold**/*italic* into real ReportLab flowables instead of
    passing the raw markdown symbols through as plain text.
    """
    if not text:
        return [Paragraph("N/A", styles["body"])]

    flowables = []
    bullet_buffer = []

    def flush_bullets():
        if bullet_buffer:
            items = [ListItem(Paragraph(_inline_md_to_html(b), styles["body"])) for b in bullet_buffer]
            flowables.append(ListFlowable(items, bulletType="bullet", leftIndent=16, bulletFontSize=8))
            bullet_buffer.clear()

    for raw_line in text.split("\n"):
        line = raw_line.strip()
        if not line:
            flush_bullets()
            continue

        heading_match = re.match(r"^(#{1,4})\s+(.*)", line)
        bullet_match = re.match(r"^[-*]\s+(.*)", line)
        numbered_match = re.match(r"^\d+[\.\)]\s+(.*)", line)

        if heading_match:
            flush_bullets()
            level = len(heading_match.group(1))
            content = _inline_md_to_html(heading_match.group(2))
            style_key = "sub_heading" if level >= 3 else "mid_heading"
            flowables.append(Paragraph(content, styles[style_key]))
        elif bullet_match:
            bullet_buffer.append(bullet_match.group(1))
        elif numbered_match:
            bullet_buffer.append(numbered_match.group(1))
        else:
            flush_bullets()
            flowables.append(Paragraph(_inline_md_to_html(line), styles["body"]))

    flush_bullets()
    return flowables


def generate_meeting_pdf(meeting) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        topMargin=0.75 * inch, bottomMargin=0.75 * inch,
        leftMargin=0.75 * inch, rightMargin=0.75 * inch,
    )
    base = getSampleStyleSheet()

    styles = {
        "title": ParagraphStyle("TitleCustom", parent=base["Title"], fontSize=20, spaceAfter=6),
        "meta": ParagraphStyle("Meta", parent=base["Normal"], textColor=colors.grey, fontSize=9, spaceAfter=16),
        "section_heading": ParagraphStyle("SectionHeading", parent=base["Heading2"], spaceBefore=16, spaceAfter=8, textColor=colors.HexColor("#1F6F65")),
        "mid_heading": ParagraphStyle("MidHeading", parent=base["Heading3"], fontSize=12, spaceBefore=10, spaceAfter=4, textColor=colors.HexColor("#21242B")),
        "sub_heading": ParagraphStyle("SubHeading", parent=base["Heading4"], fontSize=10.5, spaceBefore=8, spaceAfter=3, textColor=colors.HexColor("#5B5F6B")),
        "body": ParagraphStyle("Body", parent=base["Normal"], fontSize=10.5, leading=15, alignment=TA_LEFT, spaceAfter=4),
    }

    story = []
    story.append(Paragraph(meeting.title or meeting.source, styles["title"]))
    story.append(Paragraph(f"Source: {meeting.source} &nbsp;&nbsp;|&nbsp;&nbsp; Language: {meeting.language}", styles["meta"]))
    story.append(HRFlowable(width="100%", color=colors.HexColor("#e1dacb")))

    sections = [
        ("Summary", meeting.summary),
        ("Action Items", meeting.action_items),
        ("Key Decisions", meeting.key_decisions),
        ("Open Questions", meeting.open_questions),
    ]
    for heading, content in sections:
        story.append(Paragraph(heading, styles["section_heading"]))
        story.extend(_markdown_to_flowables(content, styles))

    story.append(Paragraph("Full Transcript", styles["section_heading"]))
    transcript_style = ParagraphStyle("Transcript", parent=styles["body"], fontName="Courier", fontSize=8.5, leading=12, textColor=colors.HexColor("#333333"))
    # Transcript is plain speech text, not markdown — render as-is, just escaped.
    transcript_html = (meeting.transcript or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br/>")
    story.append(Paragraph(transcript_html, transcript_style))

    doc.build(story)
    buffer.seek(0)
    return buffer