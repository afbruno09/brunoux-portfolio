"""Generate 1200x630 share images (og:image) into public/og/.

Run from the repo root:  python -I scripts/make-og.py
Cards follow the v5 palette: bg #f7f8fa, ink #0d1117, accent #2f5bff.
"""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG, INK, INK2, INK3, LINE, ACC = "#f7f8fa", "#0d1117", "#4b5563", "#6b7280", "#dfe3ea", "#2f5bff"
F = "C:/Windows/Fonts/"
SEMI, BOLD, REG, MONO = "seguisb.ttf", "segoeuib.ttf", "segoeui.ttf", "consola.ttf"
CASES = "public/images/cases/"
OUT = "public/og/"


def font(name, size):
    return ImageFont.truetype(F + name, size)


def wrap(draw, text, fnt, width):
    lines, line = [], ""
    for word in text.split():
        test = (line + " " + word).strip()
        if draw.textlength(test, font=fnt) <= width:
            line = test
        else:
            lines.append(line)
            line = word
    return lines + [line]


def card(out, kicker, title, sub=None, board=None, crop=None):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    pad = 64
    text_w = 880  # narrower measure keeps text-only titles balanced
    if board:
        # the case's own board on the right, rounded, with a hairline border
        b = Image.open(board).convert("RGB")
        if crop:
            b = b.crop(crop)
        bw, bh = 470, H - 2 * 48
        scale = max(bw / b.width, bh / b.height)
        b = b.resize((round(b.width * scale), round(b.height * scale)), Image.LANCZOS)
        b = b.crop((0, 0, bw, bh))
        mask = Image.new("L", (bw, bh), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, bw - 1, bh - 1), 18, fill=255)
        x, y = W - 48 - bw, 48
        im.paste(b, (x, y), mask)
        d.rounded_rectangle((x, y, x + bw - 1, y + bh - 1), 18, outline=LINE, width=2)
        text_w = x - pad - 40

    d.ellipse((pad, pad + 9, pad + 14, pad + 23), fill=ACC)
    d.text((pad + 26, pad), "Bruno Amorim", font=font(SEMI, 28), fill=INK)

    y = pad + 92
    d.text((pad, y), kicker.upper(), font=font(MONO, 20), fill=INK3)
    y += 44

    # title: the largest size that fits in 4 lines
    for size in (60, 56, 52, 48, 44, 40):
        tf = font(BOLD, size)
        lines = wrap(d, title, tf, text_w)
        if len(lines) <= 4:
            break
    for ln in lines:
        d.text((pad, y), ln, font=tf, fill=INK)
        y += round(size * 1.18)

    if sub:
        y += 22
        sf = font(REG, 26)
        for ln in wrap(d, sub, sf, text_w)[:3]:
            d.text((pad, y), ln, font=sf, fill=INK2)
            y += 36

    d.text((pad, H - pad - 26), "brunoux.com", font=font(SEMI, 24), fill=INK3)
    im.save(out, "JPEG", quality=88, optimize=True, progressive=True)
    print(out)


os.makedirs(OUT, exist_ok=True)
card(OUT + "home-en.jpg", "Senior Product Designer",
     "Product designer who leads with research",
     "AI products, conversational and agent UX, complex and regulated systems. 10 years, since 2016.")
card(OUT + "home-pt.jpg", "Product Designer Sênior",
     "Product designer que lidera com pesquisa",
     "Produtos com IA, UX conversacional e de agentes, sistemas complexos e regulados. 10 anos, desde 2016.")
card(OUT + "ai-assistant-en.jpg", "Case study · AI behaviour design",
     "Designing a portfolio AI assistant: scope, voice, trust and failure",
     "A third-person persona, structured answers with confidence, refusals and a human handoff.")
card(OUT + "ai-assistant-pt.jpg", "Case · Design de comportamento de IA",
     "Desenhando um assistente de IA: escopo, voz, confiança e falhas",
     "Persona em terceira pessoa, respostas com nível de confiança, recusas e repasse para um humano.")
card(OUT + "world-bank-en.jpg", "Case study · World Bank",
     "One front door for Brazil's public employment services",
     board=CASES + "world-bank/01-home-decision-layer.webp", crop=(80, 280, 1000, 1000))
card(OUT + "world-bank-pt.jpg", "Case · Banco Mundial",
     "Uma porta de entrada única para os serviços públicos de emprego",
     board=CASES + "world-bank/pt/01-home-decision-layer.webp", crop=(80, 280, 1000, 1000))
card(OUT + "comgas-en.jpg", "Case study · Comgás",
     "Replacing paper safety forms with a field app and an office portal",
     board=CASES + "comgas/05-conditional-flow.webp", crop=(80, 296, 700, 950))
card(OUT + "comgas-pt.jpg", "Case · Comgás",
     "Trocando formulários de segurança em papel por um app de campo e um portal",
     board=CASES + "comgas/pt/05-conditional-flow.webp", crop=(80, 296, 700, 950))
