from backend.services.quality_service import check_translation


def test_checks_detect_wrong_numbers_and_japanese():
    assert check_translation("1,000個", "1.000 unidades", []) == []
    assert len(check_translation("25個", "52 unidades", [])) == 2
    assert check_translation("部品", "部品", []) == ["Queda texto en japonés"]


def test_months_and_kanji_numbers_are_not_false_alarms():
    assert check_translation("1月15日まで", "a más tardar el 15 de enero", []) == []
    assert check_translation("三か月ごと", "cada 3 meses", []) == []


def test_inclusive_limits():
    assert len(check_translation("80°C以上", "si supera los 80 °C", [])) == 1
    assert check_translation("80°C以上", "80 °C o más", []) == []
    assert len(check_translation("5mm以下", "menos de 5 mm", [])) == 1
    assert len(check_translation("1月15日まで", "antes del 15 de enero", [])) == 1
    assert check_translation("5°C未満", "inferior a 5 °C", []) == []
