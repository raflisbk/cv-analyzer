import pytest

from app.services.cvs.names import clean_file_name, with_original_extension


def test_name_is_trimmed():
    assert clean_file_name("  My CV.pdf  ") == "My CV.pdf"


@pytest.mark.parametrize(
    "raw", ["", "   ", "a" * 121, "a/b", "a\\b", "bad\x00name", "tab\tname", "x\ny"]
)
def test_invalid_names_are_rejected(raw):
    with pytest.raises(ValueError, match="fileName"):
        clean_file_name(raw)


def test_limit_length_is_accepted():
    assert clean_file_name("a" * 120) == "a" * 120


def test_original_extension_is_kept_when_missing():
    assert with_original_extension("Senior CV", "resume.pdf") == "Senior CV.pdf"


def test_new_extension_is_not_overridden():
    assert with_original_extension("Senior CV.docx", "resume.pdf") == "Senior CV.docx"


def test_no_extension_anywhere_stays_bare():
    assert with_original_extension("Senior CV", "resume") == "Senior CV"
