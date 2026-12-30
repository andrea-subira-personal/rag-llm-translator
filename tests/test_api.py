import json
import time
from threading import Event

import pytest
from fastapi.testclient import TestClient

from backend import app as app_module
from backend.core import config
from backend.core.models import Consistency, TermUsage, Translation, Variant, VocabularyEntry
from backend.export_openapi import SCHEMA_PATH, current_schema


class FakeVocabulary:
    def __init__(self, llm):
        pass

    def build(self, segments, general, on_progress, known):
        return [VocabularyEntry("点検", "てんけん", "inspección", 1, ["línea 1"], True)]


class FakeTranslation:
    started, release = Event(), Event()
    fails_at, calls = None, []

    def __init__(self, llm):
        pass

    def translate(self, segments, resources, embedder, on_progress, results):
        assert resources.memory == []
        FakeTranslation.terms = [(t.ja, t.es) for t in resources.document_terms]
        for segment in segments[len(results) :]:
            if segment.text == FakeTranslation.fails_at:
                raise ConnectionError
            self.started.set()
            self.release.wait(5)
            FakeTranslation.calls.append(segment.text)
            results.append(Translation(segment, "<b>Sí</b>"))
            on_progress(len(results), len(segments))


class FakeConsistency:
    fails = False

    def __init__(self, llm, vocabulary):
        pass

    def analyse(self, translations, enforced, on_progress):
        if FakeConsistency.fails:
            raise ConnectionError
        return Consistency(1, [TermUsage("軸", [Variant("eje", [0]), Variant("árbol", [1])])])


class FakeEmbedding:
    def __init__(self, path):
        pass

    def embed(self, texts):
        pass


@pytest.fixture
def start(tmp_path, monkeypatch):
    FakeTranslation.started.clear()
    FakeTranslation.fails_at, FakeTranslation.calls = None, []
    FakeTranslation.release.set()
    monkeypatch.setattr(config, "DOCUMENTS_DIR", tmp_path)
    monkeypatch.setattr(app_module, "VocabularyService", FakeVocabulary)
    monkeypatch.setattr(app_module, "TranslationService", FakeTranslation)
    monkeypatch.setattr(app_module, "ConsistencyService", FakeConsistency)
    monkeypatch.setattr(FakeConsistency, "fails", False)
    monkeypatch.setattr("backend.services.processing_service.EmbeddingService", FakeEmbedding)
    monkeypatch.setattr(config, "INTERNAL_API_KEY", "secret")

    return lambda: TestClient(
        app_module.app, base_url="http://localhost", headers={"X-Internal-Key": "secret"}
    )


def upload(client, name="../../メモ.txt", content="点検する\n終了", review="false"):
    return client.post(
        "/documents",
        files={"file": (name, content.encode())},
        data={"review_terms": review},
    )


def wait(client, document_id):
    for _ in range(200):
        document = client.get(f"/documents/{document_id}").json()
        if document["status"] in ("done", "error", "review"):
            return document
        time.sleep(0.02)
    raise AssertionError("the document did not finish")


def test_each_document_has_its_own_space(start, tmp_path):
    with start() as client:
        first, second = upload(client).json(), upload(client, "b.txt", "はい").json()
        document = wait(client, first["id"])
        wait(client, second["id"])
        assert document["filename"] == "メモ.txt"
        assert document["glossary"][0]["reading"] == "てんけん"
        assert [t["segment"]["text"] for t in document["translations"]] == ["点検する", "終了"]

        listed = client.get("/documents").json()
        assert [(d["filename"], d["segments"], d["words"]) for d in listed] == [
            ("b.txt", 1, 1),
            ("メモ.txt", 2, 1),
        ]

    with start() as client:  # documents survive a restart
        assert len(client.get("/documents").json()) == 2


def test_download_and_print(start):
    with start() as client:
        base = f"/documents/{upload(client).json()['id']}"
        wait(client, base.split("/")[-1])
        assert client.get(f"{base}/files/word").content.startswith(b"PK")
        assert client.get(f"{base}/files/review").content.startswith(b"PK")
        assert client.get(f"{base}/files/other").status_code == 404
        assert "&lt;b&gt;Sí&lt;/b&gt;" in client.get(f"{base}/print").text


def test_delete_removes_everything(start, tmp_path):
    with start() as client:
        document_id = upload(client).json()["id"]
        wait(client, document_id)
        assert client.delete(f"/documents/{document_id}").status_code == 204
        assert client.get(f"/documents/{document_id}").status_code == 404
        assert list(tmp_path.iterdir()) == []


def test_delete_while_processing_leaves_nothing_and_continues(start, tmp_path):
    FakeTranslation.release.clear()
    with start() as client:
        deleted = upload(client).json()["id"]
        assert FakeTranslation.started.wait(5)
        assert client.get(f"/documents/{deleted}/print").status_code == 409
        client.delete(f"/documents/{deleted}")
        FakeTranslation.release.set()
        other = upload(client, "b.txt", "はい").json()["id"]
        assert wait(client, other)["status"] == "done"
        assert [p.name for p in tmp_path.iterdir()] == [other]


def test_failed_document_continues_where_it_stopped(start):
    FakeTranslation.fails_at = "終了"
    with start() as client:
        base = f"/documents/{upload(client).json()['id']}"
        failed = wait(client, base.split("/")[-1])
        assert (failed["status"], failed["segments"]) == ("error", 1)
        assert "Ollama" in failed["error"] and "translations" not in failed

        FakeTranslation.fails_at = None
        assert client.post(f"{base}/resume").status_code == 202
        assert len(wait(client, base.split("/")[-1])["translations"]) == 2
        assert FakeTranslation.calls == ["点検する", "終了"]  # nothing is translated twice
        assert client.post(f"{base}/resume").status_code == 409


def test_unfinished_document_continues_after_restart(start, tmp_path):
    with start() as client:
        document_id = upload(client).json()["id"]
        wait(client, document_id)
    path = tmp_path / document_id / "document.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data.update(status="running", translations=data["translations"][:1])
    path.write_text(json.dumps(data), "utf-8")
    with start() as client:
        assert len(wait(client, document_id)["translations"]) == 2
        assert FakeTranslation.calls == ["点検する", "終了", "終了"]


def test_terms_are_reviewed_before_translating(start):
    with start() as client:
        document_id = upload(client, review="true").json()["id"]
        url = f"/documents/{document_id}/terms"
        waiting = wait(client, document_id)
        assert waiting["status"] == "review" and "translations" not in waiting

        def send(terms, start):
            return client.put(url, json={"terms": terms, "start": start}).status_code

        assert send({"otra": "x"}, True) == 422
        assert send({"点検": " "}, True) == 422
        assert send({"点検": "revisión"}, False) == 200

    with start() as client:  # the draft survives a restart and nothing starts by itself
        saved = client.get(f"/documents/{document_id}").json()
        assert (saved["status"], saved["glossary"][0]["meaning"]) == ("review", "revisión")
        assert send({"点検": "revisión"}, True) == 200
        document = wait(client, document_id)
        assert document["status"] == "done" and document["glossary"][0]["fixed"]
        assert FakeTranslation.terms == [("点検", "revisión")]
        assert send({}, True) == 409


def test_report_survives_a_failed_analysis_and_can_be_completed(start):
    FakeConsistency.fails = True
    with start() as client:
        document_id = upload(client).json()["id"]
        base = f"/documents/{document_id}"
        assert wait(client, document_id)["status"] == "done"  # the translation is available
        assert client.get(f"{base}/report").json()["consistency"] is None
        FakeConsistency.fails = False
        assert client.post(f"{base}/resume").status_code == 202
        wait(client, document_id)

    with start() as client:  # it is saved with the document
        report = client.get(f"{base}/report").json()
        assert report["consistency"]["terms"][0]["variants"][1] == {
            "text": "árbol",
            "segments": [1],
        }
        assert FakeTranslation.calls == ["点検する", "終了"]
        assert client.post(f"{base}/resume").status_code == 409


def test_a_text_in_another_language_is_cancelled(start):
    with start() as client:
        base = f"/documents/{upload(client, 'a.txt', 'Revise el eje.').json()['id']}"
        document = wait(client, base.split("/")[-1])
        assert document["status"] == "error" and "no está en japonés" in document["error"]
        assert (document["words"], document["segments"]) == (0, 0)
        assert FakeTranslation.calls == []
        assert not document["can_resume"]
        assert client.post(f"{base}/resume").status_code == 409


def test_bad_files_are_reported(start):
    with start() as client:
        assert upload(client, "a.exe").status_code == 415
        empty = upload(client, "a.txt", "").json()["id"]
        assert "no contiene texto" in wait(client, empty)["error"]
        broken = upload(client, "a.docx", "x").json()["id"]
        assert wait(client, broken)["status"] == "error"


def test_only_the_bff_can_call_the_api(start):
    with start() as client:
        assert client.get("/documents", headers={"X-Internal-Key": "wrong"}).status_code == 401


def test_other_hosts_are_refused(start):
    with start() as client:
        assert client.get("/documents", headers={"host": "evil.example"}).status_code == 400


def test_typescript_types_are_generated_from_the_current_api():
    """If it fails, run: npm run types"""
    assert SCHEMA_PATH.read_text(encoding="utf-8") == current_schema()


def test_docs_can_send_the_internal_key():
    schema = app_module.app.openapi()
    assert schema["components"]["securitySchemes"]["InternalKey"]["name"] == "X-Internal-Key"
    assert all("security" in route for path in schema["paths"].values() for route in path.values())
