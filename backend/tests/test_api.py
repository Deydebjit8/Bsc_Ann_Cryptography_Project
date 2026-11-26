from __future__ import annotations

from fastapi.testclient import TestClient


def test_health(client: TestClient):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_encrypt_returns_key_token_and_nodes(client: TestClient):
    resp = client.post("/api/encrypt", json={"plaintext": "Namaste India!"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["key_hex"] == "2e130c0c12010f45"
    assert body["intermediate_ciphertext"] == "`ramaujeg}hes "
    assert body["final_ciphertext"] == "rmuehs}aajge` "
    assert "token" in body and body["token"]
    assert set(body["nodes"]) == {
        "node1", "node2", "node3", "node4", "node5", "node6", "node7", "node8",
    }
    assert body["nodes"]["node1"][0] == {"value": ord("r"), "index": 1}


def test_encrypt_rejects_empty_plaintext(client: TestClient):
    resp = client.post("/api/encrypt", json={"plaintext": ""})
    assert resp.status_code == 422  # pydantic min_length catches it before the route


def test_encrypt_then_decrypt_round_trip(client: TestClient):
    text = "Can you please look into it? It's very urgent!"
    enc = client.post("/api/encrypt", json={"plaintext": text}).json()

    dec = client.post("/api/decrypt", json={"token": enc["token"], "key_hex": enc["key_hex"]})
    assert dec.status_code == 200
    assert dec.json() == {"plaintext": text}


def test_decrypt_rejects_bad_key_hex(client: TestClient):
    enc = client.post("/api/encrypt", json={"plaintext": "Namaste India!"}).json()
    resp = client.post("/api/decrypt", json={"token": enc["token"], "key_hex": "zz"})
    assert resp.status_code == 400
    assert "hexadecimal" in resp.json()["detail"]


def test_decrypt_rejects_malformed_token(client: TestClient):
    resp = client.post("/api/decrypt", json={"token": "not-a-token", "key_hex": "2e130c"})
    assert resp.status_code == 400


def test_history_logs_both_operations_newest_first(client: TestClient):
    client.post("/api/encrypt", json={"plaintext": "first message"})
    enc2 = client.post("/api/encrypt", json={"plaintext": "second message"}).json()
    client.post("/api/decrypt", json={"token": enc2["token"], "key_hex": enc2["key_hex"]})

    resp = client.get("/api/history")
    assert resp.status_code == 200
    items = resp.json()
    assert len(items) == 3
    assert [item["operation"] for item in items] == ["decrypt", "encrypt", "encrypt"]
    assert items[0]["success"] is True
    assert items[0]["plaintext"] == "second message"


def test_history_logs_failed_attempts_too(client: TestClient):
    client.post("/api/decrypt", json={"token": "garbage", "key_hex": "2e130c"})
    items = client.get("/api/history").json()
    assert items[0]["success"] is False
    assert items[0]["error_message"]


def test_history_limit_param(client: TestClient):
    for i in range(5):
        client.post("/api/encrypt", json={"plaintext": f"message {i}"})
    items = client.get("/api/history", params={"limit": 2}).json()
    assert len(items) == 2


def test_clear_history(client: TestClient):
    client.post("/api/encrypt", json={"plaintext": "to be cleared"})
    assert len(client.get("/api/history").json()) == 1

    resp = client.delete("/api/history")
    assert resp.status_code == 204
    assert client.get("/api/history").json() == []


def test_unicode_and_control_characters_round_trip(client: TestClient):
    text = "বাংলা 😀 NUL\x00 here"
    enc = client.post("/api/encrypt", json={"plaintext": text}).json()
    dec = client.post("/api/decrypt", json={"token": enc["token"], "key_hex": enc["key_hex"]})
    assert dec.json()["plaintext"] == text
