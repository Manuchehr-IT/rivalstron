import io

from PIL import Image

_MAX_SIDE = 1440  # px — downscale only, never upscale
_WEBP_QUALITY = 85


def process_image(content: bytes) -> bytes:
	"""Приводит изображение к единому формату для хранения: учитывает EXIF-поворот,
	уменьшает до _MAX_SIDE по длинной стороне (если больше) и конвертирует в WebP."""
	img = Image.open(io.BytesIO(content))
	try:
		from PIL.ImageOps import exif_transpose
		img = exif_transpose(img)
	except Exception:
		pass

	if img.mode not in ("RGB", "RGBA"):
		img = img.convert("RGBA" if img.mode == "P" and "transparency" in img.info else "RGB")

	w, h = img.size
	if max(w, h) > _MAX_SIDE:
		ratio = _MAX_SIDE / max(w, h)
		img = img.resize((int(w * ratio), int(h * ratio)), Image.Resampling.LANCZOS) # pyright: ignore[reportUnknownMemberType] — Pillow's `size` union includes an unresolved NumpyArray alias (numpy not installed)
		# flatten alpha for WebP with lossy
		if img.mode == "RGBA":
			bg = Image.new("RGB", img.size, (0, 0, 0))
			bg.paste(img, mask=img.split()[3])
			img = bg

	buf = io.BytesIO()
	img.save(buf, format="WEBP", quality=_WEBP_QUALITY, method=4)
	return buf.getvalue()
