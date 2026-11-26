from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.schemas import (
    DecryptRequest,
    DecryptResponse,
    EncryptRequest,
    EncryptResponse,
    HistoryItem,
)
from app.core.crypto_system import decrypt, encrypt, key_from_hex, render
from app.db.database import get_db
from app.db.models import HistoryEntry

router = APIRouter(prefix="/api")

NODE_LABELS = ("node1", "node2", "node3", "node4", "node5", "node6", "node7", "node8")


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/encrypt", response_model=EncryptResponse)
def encrypt_route(body: EncryptRequest, db: Session = Depends(get_db)) -> EncryptResponse:
    try:
        result = encrypt(body.plaintext)
    except ValueError as exc:
        db.add(
            HistoryEntry(
                operation="encrypt",
                plaintext=body.plaintext,
                success=False,
                error_message=str(exc),
            )
        )
        db.commit()
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    nodes = {
        name: [{"value": v, "index": i} for v, i in result["nodes"][name]] for name in NODE_LABELS
    }

    db.add(
        HistoryEntry(
            operation="encrypt",
            plaintext=body.plaintext,
            key_hex=result["key_hex"],
            token=result["token"],
            success=True,
        )
    )
    db.commit()

    return EncryptResponse(
        key_hex=result["key_hex"],
        key_chars=render(map(ord, result["key"])),
        intermediate_ciphertext=render(result["intermediate_values"]),
        final_ciphertext=render(result["cipher_values"]),
        token=result["token"],
        nodes=nodes,
    )


@router.post("/decrypt", response_model=DecryptResponse)
def decrypt_route(body: DecryptRequest, db: Session = Depends(get_db)) -> DecryptResponse:
    try:
        key = key_from_hex(body.key_hex)
        plaintext = decrypt(body.token, key)
    except ValueError as exc:
        db.add(
            HistoryEntry(
                operation="decrypt",
                key_hex=body.key_hex,
                token=body.token,
                success=False,
                error_message=str(exc),
            )
        )
        db.commit()
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    db.add(
        HistoryEntry(
            operation="decrypt",
            plaintext=plaintext,
            key_hex=body.key_hex,
            token=body.token,
            success=True,
        )
    )
    db.commit()

    return DecryptResponse(plaintext=plaintext)


@router.get("/history", response_model=list[HistoryItem])
def history_route(
    limit: int = Query(default=50, ge=1, le=200), db: Session = Depends(get_db)
) -> list[HistoryEntry]:
    stmt = select(HistoryEntry).order_by(HistoryEntry.id.desc()).limit(limit)
    return list(db.scalars(stmt).all())


@router.delete("/history", status_code=204)
def clear_history_route(db: Session = Depends(get_db)) -> None:
    db.query(HistoryEntry).delete()
    db.commit()
