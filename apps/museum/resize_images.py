
from pathlib import Path
from PIL import Image

INPUT_DIR = Path(
    r"D:\digital-museum-ban-nang-cap\digital-museum-ban-nang-cap\apps\museum\public\artifacts"
)

OUTPUT_DIR = Path(
    r"D:\digital-museum-ban-nang-cap\digital-museum-ban-nang-cap\apps\museum\public\artifactsresize"
)

TARGET_SIZE = 1024

SUPPORTED_FORMATS = {
    ".jpg", ".jpeg", ".png", ".webp", ".bmp"
}


def resize_image(image_path: Path):
    try:
        with Image.open(image_path) as img:
            img.load()

            img = img.convert("RGB")

            width, height = img.size

            # Phóng ảnh nhỏ lên tối thiểu 1024 px
            scale = max(
                TARGET_SIZE / width,
                TARGET_SIZE / height,
                1
            )

            new_width = round(width * scale)
            new_height = round(height * scale)

            img = img.resize(
                (new_width, new_height),
                Image.Resampling.LANCZOS
            )

            output_path = OUTPUT_DIR / f"{image_path.stem}.jpg"

            img.save(
                output_path,
                "JPEG",
                quality=95,
                optimize=True
            )

            print(
                f"[OK] {image_path.name}: "
                f"{width}x{height} -> "
                f"{new_width}x{new_height}"
            )

    except Exception as e:
        print(f"[ERROR] {image_path.name}: {e}")


def main():
    if not INPUT_DIR.exists():
        print(f"Không tìm thấy thư mục: {INPUT_DIR}")
        return

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    files = [
        file for file in INPUT_DIR.iterdir()
        if file.is_file()
        and file.suffix.lower() in SUPPORTED_FORMATS
    ]

    print(f"Tìm thấy {len(files)} ảnh.")

    for file in files:
        resize_image(file)

    print(f"\nHoàn thành! Ảnh mới nằm tại:\n{OUTPUT_DIR}")


if __name__ == "__main__":
    main()
