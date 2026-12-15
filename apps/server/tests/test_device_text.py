"""The device line of a job: the fast engines (acestep.cpp) must not say "CPU only" when they use the graphics card."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from api.routes import music_gen  # noqa: E402
from services import capabilities  # noqa: E402


def _report(gpus):
    return lambda: {"machine": {"gpus": gpus, "cpu": "Test CPU", "threads": 8}}


def test_fast_engine_names_the_graphics_card(monkeypatch):
    monkeypatch.setattr(capabilities, "get_report", _report([{"vendor": "amd", "name": "AMD Radeon RX 9070 XT", "cuda": False}]))
    text = music_gen._device_text(cpp=True)
    assert "AMD Radeon RX 9070 XT" in text and "CPU only" not in text


def test_fast_engine_without_a_card_does_not_claim_pytorch(monkeypatch):
    monkeypatch.setattr(capabilities, "get_report", _report([]))
    text = music_gen._device_text(cpp=True)
    assert "PyTorch" not in text and "CPU only" not in text
