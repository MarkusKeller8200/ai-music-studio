import json
from services import capabilities as c


def test_machine_now_answers_without_waiting_and_uses_the_saved_result(tmp_path, monkeypatch):
    monkeypatch.setenv("AMS_HOME", str(tmp_path))
    monkeypatch.setattr(c, "_machine", None)
    monkeypatch.setattr(c, "_machine_started", True)          # no background thread in this test
    (tmp_path / "machine.json").write_text(json.dumps({
        "gpus": [{"name": "AMD X", "vendor": "amd", "vram_gb": 4, "cuda": False}], "cpu_name": "x", "cpu_threads": 12,
        "ram_gb": 11.9, "disk_free_gb": 5, "cuda": False, "directml": False, "system": "Windows"}))
    m = c.machine_now()
    assert m.gpus[0].name == "AMD X" and m.ram_gb == 11.9


def test_quick_check_does_not_import_torch(monkeypatch):
    import sys
    monkeypatch.setattr(c, "_machine", None)
    monkeypatch.setattr(c, "_machine_started", True)
    monkeypatch.setenv("AMS_HOME", "/nonexistent-ams-home")
    sys.modules.pop("torch", None)
    m = c.machine_now()
    assert m.system and "torch" not in sys.modules
