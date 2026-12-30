#!/usr/bin/env python3
"""
Renders:
  1. public/assets/images/og-preview.jpg (1200x630, < 300 KB)
  2. public/assets/images/video-portrait-poster.jpg (1080x1920)
  3. public/assets/videos/royal-bengali-wedding-landscape.mp4 (1920x1080, 30fps, 37s, H.264 + AAC)
  4. public/assets/videos/royal-bengali-wedding-portrait.mp4 (1080x1920, 30fps, 37s, H.264 + AAC)

Uses native libpangocairo + HarfBuzz via ctypes for accurate Bengali conjunct
shaping (no broken matras or conjuncts), ImageMagick for layered Rajbari artwork,
and FFmpeg for smooth 30fps H.264 MP4 encoding with Sacred Ghazal audio.
"""
import ctypes
import os
import shutil
import subprocess
import tempfile

# ---------------------------------------------------------------------------
# PangoCairo ctypes bindings for flawless HarfBuzz Bengali conjunct shaping
# ---------------------------------------------------------------------------
_libcairo = ctypes.CDLL("/usr/lib/x86_64-linux-gnu/libcairo.so.2")
_libpango = ctypes.CDLL("/usr/lib/x86_64-linux-gnu/libpango-1.0.so.0")
_libpangocairo = ctypes.CDLL("/usr/lib/x86_64-linux-gnu/libpangocairo-1.0.so.0")
_libgobject = ctypes.CDLL("/usr/lib/x86_64-linux-gnu/libgobject-2.0.so.0")

CAIRO_FORMAT_ARGB32 = 0
PANGO_ALIGN_CENTER = 1
PANGO_WRAP_WORD = 0

_libcairo.cairo_image_surface_create.restype = ctypes.c_void_p
_libcairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
_libcairo.cairo_create.restype = ctypes.c_void_p
_libcairo.cairo_create.argtypes = [ctypes.c_void_p]
_libcairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
_libcairo.cairo_destroy.argtypes = [ctypes.c_void_p]
_libcairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
_libcairo.cairo_move_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]

_libpangocairo.pango_cairo_create_layout.restype = ctypes.c_void_p
_libpangocairo.pango_cairo_create_layout.argtypes = [ctypes.c_void_p]
_libpangocairo.pango_cairo_show_layout.argtypes = [ctypes.c_void_p, ctypes.c_void_p]

_libpango.pango_layout_set_markup.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
_libpango.pango_layout_set_width.argtypes = [ctypes.c_void_p, ctypes.c_int]
_libpango.pango_layout_set_alignment.argtypes = [ctypes.c_void_p, ctypes.c_int]
_libpango.pango_layout_set_wrap.argtypes = [ctypes.c_void_p, ctypes.c_int]
_libpango.pango_layout_set_spacing.argtypes = [ctypes.c_void_p, ctypes.c_int]
_libpango.pango_layout_get_pixel_size.argtypes = [
    ctypes.c_void_p,
    ctypes.POINTER(ctypes.c_int),
    ctypes.POINTER(ctypes.c_int),
]
_libgobject.g_object_unref.argtypes = [ctypes.c_void_p]


def render_pango_png(markup: str, box_w: int, box_h: int, out_png: str, line_spacing_pt: float = 6.0):
    """Render Pango markup centered inside a transparent ARGB32 PNG of size (box_w, box_h)."""
    surface = _libcairo.cairo_image_surface_create(CAIRO_FORMAT_ARGB32, box_w, box_h)
    cr = _libcairo.cairo_create(surface)
    layout = _libpangocairo.pango_cairo_create_layout(cr)

    _libpango.pango_layout_set_width(layout, int(box_w * 1024))
    _libpango.pango_layout_set_wrap(layout, PANGO_WRAP_WORD)
    _libpango.pango_layout_set_alignment(layout, PANGO_ALIGN_CENTER)
    _libpango.pango_layout_set_spacing(layout, int(line_spacing_pt * 1024))

    raw = markup.encode("utf-8")
    _libpango.pango_layout_set_markup(layout, raw, len(raw))

    pw = ctypes.c_int(0)
    ph = ctypes.c_int(0)
    _libpango.pango_layout_get_pixel_size(layout, ctypes.byref(pw), ctypes.byref(ph))

    y_off = max(0.0, (box_h - ph.value) / 2.0)
    _libcairo.cairo_move_to(cr, 0.0, y_off)
    _libpangocairo.pango_cairo_show_layout(cr, layout)

    _libcairo.cairo_surface_write_to_png(surface, out_png.encode("utf-8"))
    _libgobject.g_object_unref(layout)
    _libcairo.cairo_destroy(cr)
    _libcairo.cairo_surface_destroy(surface)


# ---------------------------------------------------------------------------
# Palette & Constants
# ---------------------------------------------------------------------------
BURGUNDY = "#641D2B"
BURGUNDY_DEEP = "#3E0F19"
BURGUNDY_SHADOW = "#2B0910"
SINDOOR = "#A52B32"
GOLD = "#B88945"
CHAMPAGNE = "#D8C29A"
IVORY = "#F2E8D8"
PEARL = "#FFF9EF"

AUDIO_SRC = "public/assets/aistudio/Sacred_Ghazal_d0923517.mp3"
IMG_DIR = "public/assets/images"
VID_DIR = "public/assets/videos"

os.makedirs(IMG_DIR, exist_ok=True)
os.makedirs(VID_DIR, exist_ok=True)


def run(cmd):
    subprocess.check_call(cmd)


def make_rajbari_backdrop(w, h, out_path, warm_center=False, with_columns=True):
    """Rajbari lime-plaster wall with fluted pilasters, double antique-gold frame, keystone lotus, and oxide border."""
    inner_m = int(min(w, h) * 0.045)
    inner_m2 = inner_m + int(min(w, h) * 0.014)

    draw = []
    if with_columns:
        col_w = int(w * 0.075)
        for sx in [0, w - col_w]:
            draw += [
                "-fill", "#340C15",
                "-stroke", "none",
                "-draw", f"rectangle {sx},0 {sx + col_w},{h}",
            ]
            step = max(14, col_w // 5)
            for fx in range(sx + 10, sx + col_w - 6, step):
                draw += [
                    "-stroke", "rgba(184,137,69,0.34)",
                    "-strokewidth", "2",
                    "-draw", f"line {fx},0 {fx},{h}",
                ]
        draw += [
            "-stroke", GOLD,
            "-strokewidth", "2",
            "-draw", f"line {col_w},0 {col_w},{h}",
            "-draw", f"line {w - col_w},0 {w - col_w},{h}",
            "-stroke", "none",
        ]

    # Double antique gold architectural frame
    draw += [
        "-fill", "none",
        "-stroke", GOLD,
        "-strokewidth", "3",
        "-draw", f"rectangle {inner_m},{inner_m} {w - inner_m},{h - inner_m}",
        "-stroke", CHAMPAGNE,
        "-strokewidth", "1.4",
        "-draw", f"rectangle {inner_m2},{inner_m2} {w - inner_m2},{h - inner_m2}",
    ]

    # Top lotus keystone diamond
    cx = w // 2
    ky = inner_m2
    draw += [
        "-fill", CHAMPAGNE,
        "-stroke", "none",
        "-draw", f"polygon {cx},{ky-13} {cx+11},{ky} {cx},{ky+13} {cx-11},{ky}",
    ]

    # Subtle bottom red-oxide threshold band
    bh = int(h * 0.04)
    draw += [
        "-fill", "#3B0E17",
        "-draw", f"rectangle 0,{h - bh} {w},{h}",
        "-stroke", GOLD,
        "-strokewidth", "2",
        "-draw", f"line 0,{h - bh} {w},{h - bh}",
    ]

    grad = (
        "radial-gradient:#FFF1CA-#C58336"
        if warm_center
        else f"radial-gradient:#7A2636-{BURGUNDY_SHADOW}"
    )
    run(["convert", "-size", f"{w}x{h}", grad] + draw + [out_path])


def add_lanterns(base_path, w, h, out_path):
    """Symmetrical hanging brass Rajbari lanterns with warm candle glow."""
    lx_left = int(w * 0.145)
    lx_right = int(w * 0.855)
    chain_len = int(h * 0.12)
    body_h = int(min(w, h) * 0.11)
    body_w = int(body_h * 0.56)

    draw = []
    for lx in [lx_left, lx_right]:
        top_y = chain_len
        mid_y = top_y + body_h // 2
        draw += [
            "-fill", "rgba(255,214,112,0.18)",
            "-stroke", "none",
            "-draw", f"circle {lx},{mid_y} {lx + int(body_h * 0.92)},{mid_y}",
            "-fill", "rgba(255,235,175,0.24)",
            "-draw", f"circle {lx},{mid_y} {lx + int(body_h * 0.52)},{mid_y}",
            "-stroke", CHAMPAGNE,
            "-strokewidth", "2.4",
            "-draw", f"line {lx},0 {lx},{top_y}",
            "-fill", "#7A5621",
            "-stroke", CHAMPAGNE,
            "-strokewidth", "2",
            "-draw", f"polygon {lx},{top_y - 12} {lx + body_w//2 + 8},{top_y + 16} {lx - body_w//2 - 8},{top_y + 16}",
            "-fill", "rgba(255,240,196,0.48)",
            "-draw", f"rectangle {lx - body_w//2},{top_y + 16} {lx + body_w//2},{top_y + body_h}",
            "-fill", "#FFD470",
            "-stroke", "none",
            "-draw", f"ellipse {lx},{mid_y + 8} {body_w//5},{body_h//5} 0,360",
            "-fill", "#FFFDF2",
            "-draw", f"ellipse {lx},{mid_y + 10} {body_w//9},{body_h//9} 0,360",
            "-fill", "#7A5621",
            "-stroke", CHAMPAGNE,
            "-strokewidth", "1.5",
            "-draw", f"polygon {lx - body_w//2},{top_y + body_h} {lx + body_w//2},{top_y + body_h} {lx},{top_y + body_h + 18}",
        ]
    run(["convert", base_path] + draw + [out_path])


def make_doors_frame(base_warm_path, w, h, out_path, open_amount=0.0):
    """Draw symmetrical carved double doors; open_amount in [0, 1] reveals golden interior."""
    dw = int(w * (0.54 if w > h else 0.72))
    dh = int(h * 0.76)
    dx = (w - dw) // 2
    dy = (h - dh) // 2
    half = dw // 2
    cx, cy = w // 2, h // 2

    cmd = [
        "convert", base_warm_path,
        "-fill", "rgba(255,249,224,0.88)",
        "-stroke", "none",
        "-draw", f"ellipse {cx},{cy} {int(dw * 0.44)},{int(dh * 0.44)} 0,360",
        "-fill", "none",
        "-stroke", GOLD,
        "-strokewidth", "7",
        "-draw", f"rectangle {dx - 6},{dy - 6} {dx + dw + 6},{dy + dh + 6}",
    ]

    gap = int(half * open_amount * 1.04)

    # Left carved leaf
    lx1, lx2 = dx, dx + half - gap
    if lx2 > lx1 + 6:
        cmd += [
            "-fill", "#4A141F",
            "-stroke", GOLD,
            "-strokewidth", "4",
            "-draw", f"rectangle {lx1},{dy} {lx2},{dy + dh}",
        ]
        pw = lx2 - lx1
        if pw > 56:
            pad = int(min(26, pw * 0.14))
            cmd += [
                "-fill", "#380D16",
                "-stroke", CHAMPAGNE,
                "-strokewidth", "2",
                "-draw", f"rectangle {lx1 + pad},{dy + pad + 10} {lx2 - pad},{dy + int(dh * 0.43)}",
                "-draw", f"rectangle {lx1 + pad},{dy + int(dh * 0.54)} {lx2 - pad},{dy + dh - pad - 10}",
                "-fill", GOLD,
                "-stroke", CHAMPAGNE,
                "-strokewidth", "2",
                "-draw", f"circle {lx2 - pad - 16},{dy + int(dh * 0.485)} {lx2 - pad + 2},{dy + int(dh * 0.485)}",
            ]

    # Right carved leaf
    rx1, rx2 = dx + half + gap, dx + dw
    if rx2 > rx1 + 6:
        cmd += [
            "-fill", "#4A141F",
            "-stroke", GOLD,
            "-strokewidth", "4",
            "-draw", f"rectangle {rx1},{dy} {rx2},{dy + dh}",
        ]
        pw = rx2 - rx1
        if pw > 56:
            pad = int(min(26, pw * 0.14))
            cmd += [
                "-fill", "#380D16",
                "-stroke", CHAMPAGNE,
                "-strokewidth", "2",
                "-draw", f"rectangle {rx1 + pad},{dy + pad + 10} {rx2 - pad},{dy + int(dh * 0.43)}",
                "-draw", f"rectangle {rx1 + pad},{dy + int(dh * 0.54)} {rx2 - pad},{dy + dh - pad - 10}",
                "-fill", GOLD,
                "-stroke", CHAMPAGNE,
                "-strokewidth", "2",
                "-draw", f"circle {rx1 + pad + 16},{dy + int(dh * 0.485)} {rx1 + pad + 34},{dy + int(dh * 0.485)}",
            ]

    run(cmd + [out_path])


def make_og_preview(tmpdir):
    """1200x630 Open Graph preview image under 300 KB."""
    w, h = 1200, 630
    base = os.path.join(tmpdir, "og_base.png")
    make_rajbari_backdrop(w, h, base, warm_center=False, with_columns=True)
    with_l = os.path.join(tmpdir, "og_lanterns.png")
    add_lanterns(base, w, h, with_l)

    txt = os.path.join(tmpdir, "og_text.png")
    markup = (
        f'<span font="Noto Serif Bengali Bold 22" foreground="{CHAMPAGNE}">॥ শুভ বিবাহ ॥</span>\n'
        f'<span font="Liberation Serif Bold 48" foreground="{PEARL}">Sreejonee &amp; Rohit</span>\n'
        f'<span font="Noto Serif Bengali 26" foreground="{CHAMPAGNE}">সৃজনী বিশ্বাস ও রোহিত মিত্র</span>\n\n'
        f'<span font="Liberation Sans 18" foreground="{IVORY}">Sunday, 20th February, 2028  ·  7:00 pm onwards</span>\n'
        f'<span font="Liberation Sans 15" foreground="{CHAMPAGNE}">PARKSTONE, Behala Thakurpukur, Kolkata 700063</span>'
    )
    render_pango_png(markup, 820, 360, txt, line_spacing_pt=8)

    out_jpg = os.path.join(IMG_DIR, "og-preview.jpg")
    run([
        "convert", with_l,
        "-fill", "rgba(43,9,16,0.78)",
        "-stroke", GOLD,
        "-strokewidth", "2",
        "-draw", "rectangle 175,112 1025,518",
        txt, "-gravity", "center", "-composite",
        "-quality", "86",
        "-strip",
        out_jpg,
    ])
    print(f"OG preview created: {out_jpg} ({os.path.getsize(out_jpg)//1024} KB)")


def compose_video(w, h, tmpdir, label):
    is_land = w > h
    sdir = os.path.join(tmpdir, label)
    os.makedirs(sdir, exist_ok=True)

    # Reusable warm interior backdrop for doors
    warm_bg = os.path.join(sdir, "warm_bg.png")
    make_rajbari_backdrop(w, h, warm_bg, warm_center=True, with_columns=True)

    # Scene 1: Rajbari exterior (5s)
    s1_bg = os.path.join(sdir, "s1_bg.png")
    make_rajbari_backdrop(w, h, s1_bg, warm_center=False, with_columns=True)
    s1_l = os.path.join(sdir, "s1_l.png")
    add_lanterns(s1_bg, w, h, s1_l)
    s1_txt = os.path.join(sdir, "s1_txt.png")
    render_pango_png(
        f'<span font="Noto Serif Bengali Bold {30 if is_land else 26}" foreground="{CHAMPAGNE}">॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥</span>\n\n'
        f'<span font="Liberation Serif Bold {54 if is_land else 42}" foreground="{PEARL}">The Royal Bengali Wedding</span>\n'
        f'<span font="Liberation Sans {20 if is_land else 18}" foreground="{CHAMPAGNE}">Kolkata  ·  20th February, 2028</span>',
        int(w * 0.78), int(h * 0.45), s1_txt, line_spacing_pt=10,
    )
    s1 = os.path.join(sdir, "s1.png")
    run(["convert", s1_l, s1_txt, "-gravity", "center", "-composite", s1])

    # Scene 2: Closed carved doors (4s)
    s2 = os.path.join(sdir, "s2.png")
    make_doors_frame(warm_bg, w, h, s2, open_amount=0.0)
    add_lanterns(s2, w, h, s2)

    # Scene 3: Monogram (4s)
    s3_med = os.path.join(sdir, "s3_med.png")
    rad = int(min(w, h) * 0.2)
    cx, cy = w // 2, h // 2
    run([
        "convert", s2,
        "-fill", "rgba(43,9,16,0.94)",
        "-stroke", CHAMPAGNE,
        "-strokewidth", "4",
        "-draw", f"circle {cx},{cy} {cx + rad},{cy}",
        "-fill", "none",
        "-stroke", GOLD,
        "-strokewidth", "2",
        "-draw", f"circle {cx},{cy} {cx + rad - 18},{cy}",
        s3_med,
    ])
    s3_txt = os.path.join(sdir, "s3_txt.png")
    render_pango_png(
        f'<span font="Liberation Serif Bold {82 if is_land else 78}" foreground="{PEARL}">RS</span>\n'
        f'<span font="Liberation Sans {18 if is_land else 16}" foreground="{CHAMPAGNE}">Sreejonee &amp; Rohit</span>',
        int(rad * 1.9), int(rad * 1.6), s3_txt, line_spacing_pt=4,
    )
    s3 = os.path.join(sdir, "s3.png")
    run(["convert", s3_med, s3_txt, "-gravity", "center", "-composite", s3])

    # Scene 5: Golden light and move inside (6s)
    s5_bg = os.path.join(sdir, "s5_bg.png")
    make_rajbari_backdrop(w, h, s5_bg, warm_center=True, with_columns=False)
    s5_txt = os.path.join(sdir, "s5_txt.png")
    render_pango_png(
        f'<span font="Liberation Serif Bold {44 if is_land else 36}" foreground="{BURGUNDY}">With the Blessings of the Elders</span>\n\n'
        f'<span font="Noto Serif Bengali Bold {28 if is_land else 24}" foreground="{BURGUNDY_DEEP}">॥ যদিদং হৃদয়ং মম, ত্বদিদং হৃদয়ং তব ॥</span>\n\n'
        f'<span font="Liberation Sans {20 if is_land else 18}" foreground="{BURGUNDY}">The Bride’s Family Warmly Invites You</span>',
        int(w * 0.78), int(h * 0.48), s5_txt, line_spacing_pt=12,
    )
    s5 = os.path.join(sdir, "s5.png")
    run(["convert", s5_bg, s5_txt, "-gravity", "center", "-composite", s5])

    # Scene 6: Large, readable Invitation Card (8s)
    s6_bg = os.path.join(sdir, "s6_bg.png")
    make_rajbari_backdrop(w, h, s6_bg, warm_center=False, with_columns=True)
    mx = int(w * (0.11 if is_land else 0.08))
    my = int(h * (0.09 if is_land else 0.14))
    card_bg = os.path.join(sdir, "s6_card.png")
    run([
        "convert", s6_bg,
        "-fill", IVORY,
        "-stroke", GOLD,
        "-strokewidth", "5",
        "-draw", f"rectangle {mx},{my} {w - mx},{h - my}",
        "-fill", "none",
        "-stroke", GOLD,
        "-strokewidth", "2",
        "-draw", f"rectangle {mx + 18},{my + 18} {w - mx - 18},{h - my - 18}",
        card_bg,
    ])
    s6_txt = os.path.join(sdir, "s6_txt.png")
    cw = w - 2 * mx - 80
    ch = h - 2 * my - 60
    render_pango_png(
        f'<span font="Liberation Sans Bold {16 if is_land else 15}" foreground="{SINDOOR}">THE WEDDING CELEBRATION OF</span>\n\n'
        f'<span font="Liberation Serif Bold {58 if is_land else 44}" foreground="{BURGUNDY}">Sreejonee Biswas</span>\n'
        f'<span font="Liberation Serif Italic {34 if is_land else 30}" foreground="{SINDOOR}">&amp;</span>\n'
        f'<span font="Liberation Serif Bold {58 if is_land else 44}" foreground="{BURGUNDY}">Rohit Mitra</span>\n'
        f'<span font="Noto Serif Bengali Bold {32 if is_land else 26}" foreground="{BURGUNDY_DEEP}">সৃজনী বিশ্বাস ও রোহিত মিত্র</span>\n\n'
        f'<span font="Liberation Serif Bold {28 if is_land else 24}" foreground="{BURGUNDY}">Sunday, 20th February, 2028</span>\n'
        f'<span font="Noto Serif Bengali {22 if is_land else 20}" foreground="{BURGUNDY}">৭ই ফাল্গুন, ১৪৩৪ বঙ্গাব্দ</span>\n'
        f'<span font="Liberation Sans Bold {20 if is_land else 18}" foreground="{SINDOOR}">7:00 pm onwards (19:00 IST)</span>\n\n'
        f'<span font="Liberation Serif Bold {28 if is_land else 24}" foreground="{BURGUNDY}">PARKSTONE</span>\n'
        f'<span font="Liberation Sans {19 if is_land else 17}" foreground="{BURGUNDY_DEEP}">150A, Diamond Harbour Rd, Pora Aswathatola,\nBehala Thakurpukur, Kolkata 700063</span>',
        cw, ch, s6_txt, line_spacing_pt=8,
    )
    s6 = os.path.join(sdir, "s6.png")
    run(["convert", card_bg, s6_txt, "-gravity", "center", "-composite", s6])

    # Save portrait poster as optimized JPEG
    if not is_land:
        run([
            "convert", s6, "-quality", "82", "-strip",
            os.path.join(IMG_DIR, "video-portrait-poster.jpg"),
        ])

    # Scene 7: শুভ বিবাহ finale (4s)
    s7_bg = os.path.join(sdir, "s7_bg.png")
    make_rajbari_backdrop(w, h, s7_bg, warm_center=False, with_columns=True)
    add_lanterns(s7_bg, w, h, s7_bg)
    s7_txt = os.path.join(sdir, "s7_txt.png")
    render_pango_png(
        f'<span font="Noto Serif Bengali Bold {78 if is_land else 62}" foreground="{PEARL}">শুভ বিবাহ</span>\n\n'
        f'<span font="Liberation Serif {34 if is_land else 28}" foreground="{CHAMPAGNE}">Sreejonee &amp; Rohit</span>\n'
        f'<span font="Liberation Sans {20 if is_land else 18}" foreground="{IVORY}">20th February, 2028  ·  Kolkata</span>',
        int(w * 0.8), int(h * 0.45), s7_txt, line_spacing_pt=12,
    )
    s7 = os.path.join(sdir, "s7.png")
    run(["convert", s7_bg, s7_txt, "-gravity", "center", "-composite", s7])

    # Scene 4: Smoothly animated carved doors opening (6s)
    frames_dir = os.path.join(sdir, "door_frames")
    os.makedirs(frames_dir, exist_ok=True)
    n_frames = 36
    for i in range(n_frames):
        t = i / (n_frames - 1)
        eased = 1 - pow(1 - t, 3)
        fp = os.path.join(frames_dir, f"f_{i:03d}.png")
        make_doors_frame(warm_bg, w, h, fp, open_amount=eased * 0.96)
    seg4 = os.path.join(sdir, "seg_s4.mp4")
    run([
        "ffmpeg", "-y", "-v", "error",
        "-framerate", "6",
        "-i", os.path.join(frames_dir, "f_%03d.png"),
        "-vf", "fade=t=in:st=0:d=0.4,fade=t=out:st=5.5:d=0.5",
        "-r", "30",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "veryfast",
        "-t", "6",
        seg4,
    ])

    def make_still_seg(img_path, dur, out_mp4, zoom=False):
        if zoom:
            vf = (
                f"zoompan=z='min(zoom+0.0008,1.07)':d={dur*30}:"
                f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={w}x{h}:fps=30,"
                f"fade=t=in:st=0:d=0.6,fade=t=out:st={dur-0.6}:d=0.6"
            )
        else:
            vf = f"scale={w}:{h},fps=30,fade=t=in:st=0:d=0.5,fade=t=out:st={dur-0.5}:d=0.5"
        run([
            "ffmpeg", "-y", "-v", "error",
            "-loop", "1", "-t", str(dur), "-i", img_path,
            "-vf", vf,
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "veryfast",
            "-t", str(dur),
            out_mp4,
        ])

    seg_files = []
    for idx, (img, dur, z) in enumerate([(s1, 5, True), (s2, 4, False), (s3, 4, False)]):
        out_s = os.path.join(sdir, f"seg_{idx}.mp4")
        make_still_seg(img, dur, out_s, zoom=z)
        seg_files.append(out_s)
    seg_files.append(seg4)
    for idx, (img, dur, z) in enumerate([(s5, 6, True), (s6, 8, False), (s7, 4, False)], start=4):
        out_s = os.path.join(sdir, f"seg_{idx}.mp4")
        make_still_seg(img, dur, out_s, zoom=z)
        seg_files.append(out_s)

    concat_txt = os.path.join(sdir, "concat.txt")
    with open(concat_txt, "w") as f:
        for sf in seg_files:
            f.write(f"file '{sf}'\n")

    final_mp4 = os.path.join(VID_DIR, f"royal-bengali-wedding-{label}.mp4")
    run([
        "ffmpeg", "-y", "-v", "error",
        "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-i", AUDIO_SRC,
        "-map", "0:v:0", "-map", "1:a:0",
        "-af", "afade=t=in:st=0:d=1.2,afade=t=out:st=34.5:d=2.5",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "medium",
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        "-t", "37",
        final_mp4,
    ])
    print(f"Video rendered: {final_mp4} ({os.path.getsize(final_mp4)//1024} KB)")


def main():
    import sys
    target = sys.argv[1] if len(sys.argv) > 1 else "all"
    tmpdir = tempfile.mkdtemp(prefix="rajbari_render_")
    try:
        if target in ("all", "og"):
            make_og_preview(tmpdir)
        if target in ("all", "landscape"):
            compose_video(1920, 1080, tmpdir, "landscape")
        if target in ("all", "portrait"):
            compose_video(1080, 1920, tmpdir, "portrait")
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    main()
