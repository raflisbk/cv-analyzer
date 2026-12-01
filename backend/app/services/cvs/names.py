import unicodedata
from pathlib import PurePath

MAX_NAME_LENGTH = 120
FORBIDDEN_CHARS = ("/", "\\")


def clean_file_name(raw: str) -> str:
    name = raw.strip()
    if not 1 <= len(name) <= MAX_NAME_LENGTH:
        raise ValueError(f"fileName must be 1 to {MAX_NAME_LENGTH} characters")
    if any(char in name for char in FORBIDDEN_CHARS):
        raise ValueError("fileName must not contain slashes")
    if any(unicodedata.category(char) == "Cc" for char in name):
        raise ValueError("fileName must not contain control characters")
    return name


def with_original_extension(new_name: str, current_name: str) -> str:
    if PurePath(new_name).suffix:
        return new_name
    return new_name + PurePath(current_name).suffix
