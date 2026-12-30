import pytest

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


@pytest.mark.parametrize(
    ("source", "translation", "warning"),
    [
        ("圧力は1.5 MPaです。", "La presión es de 15 MPa.", "Faltan números"),
        ("長さは2.50 mmです。", "La longitud es de 250 mm.", "Faltan números"),
        ("1.500 mm", "1.500 mm", "Cifra que se lee de otra forma"),
        ("1,500個", "1,500 unidades", "Cifra que se lee de otra forma"),
        ("圧力は1.5 MPaです。", "La presión es de 1,5 kPa.", "Unidad distinta"),
        ("30分間", "durante 30 horas", "Unidad distinta"),
        ("5 mm", "cinco piezas", "Faltan números"),
        ("10 kgを5 mm動かす", "mover 5 kg 10 mm", "Unidad distinta"),
        ("80°C以上", "más de 80 °C", "significa esa cifra o más"),
        ("0.8 MPa以上", "hasta 0,8 MPa", "significa esa cifra o más"),
        ("80°C以下", "más de 80 °C", "significa esa cifra o menos"),
        ("80°C未満", "80 °C o menos", "significa menos de esa cifra"),
        ("80°Cを超える場合", "si alcanza los 80 °C", "significa más de esa cifra"),
        ("80°Cを超えないこと", "que supere los 80 °C", "significa esa cifra o menos"),
        ("3個以上", "menos de 3 unidades", "significa esa cifra o más"),
    ],
)
def test_detects_wrong_quantities(source, translation, warning):
    assert any(warning in found for found in check_translation(source, translation, []))


@pytest.mark.parametrize(
    ("source", "translation"),
    [
        ("1.5 mm", "1.5 mm"),
        ("1.5 mm", "1,50 mm"),
        ("0.125 mm", "0.125 mm"),
        ("1,000時間", "1 000 horas"),
        ("1,234.5 kg", "1.234,5 kg"),
        ("図1,2を参照", "véanse las figuras 1 y 2"),
        ("3.2.1 点検", "3.2.1 Inspección"),
        ("型番 AC-1.234", "Modelo AC-1.234"),
        ("強度区分8.8", "clase de resistencia 8.8"),
        ("80℃", "80 ºC"),
        ("80度", "80 grados"),
        ("25 N・m", "25 N·m"),
        ("10 mmと20 mm", "10 y 20 mm"),
        ("8時30分", "a las 8:30"),
        ("6か月ごと", "cada 6 meses"),
        ("5 mm/s", "5 mm/s"),
        ("0.8 MPa以上になった場合", "si alcanza o supera los 0,8 MPa"),
        ("80°C以上", "a partir de 80 °C"),
        ("80°C以上", "una temperatura igual o superior a 80 °C"),
        ("5 kPa以下", "inferior o igual a 5 kPa"),
        ("80°C以下", "no debe superar los 80 °C"),
        ("80°Cを超える場合は使用しないで", "no lo use si supera los 80 °C"),
        ("80°Cを超えないこと", "que no supere los 80 °C"),
        ("80°C以上にしないでください", "mantenga la temperatura por debajo de 80 °C"),
        ("10以上20未満", "entre 10 y 20"),
        ("5日以下", "un máximo de 5 días"),
        ("3年以上", "tres años o más"),
        ("1分間に120回", "120 veces por minuto"),
        ("10万回", "100.000 ciclos"),
        ("100万円", "1 millón de yenes"),
    ],
)
def test_accepts_correct_quantities(source, translation):
    assert check_translation(source, translation, []) == []
