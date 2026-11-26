from __future__ import annotations

import datetime as dt

from pydantic import BaseModel, Field


class EncryptRequest(BaseModel):
    plaintext: str = Field(min_length=1, max_length=10_000)


class NodeEntry(BaseModel):
    value: int
    index: int


class EncryptResponse(BaseModel):
    key_hex: str
    key_chars: str
    intermediate_ciphertext: str
    final_ciphertext: str
    token: str
    nodes: dict[str, list[NodeEntry]]


class DecryptRequest(BaseModel):
    token: str = Field(min_length=1)
    key_hex: str = Field(min_length=1)


class DecryptResponse(BaseModel):
    plaintext: str


class ErrorResponse(BaseModel):
    detail: str


class HistoryItem(BaseModel):
    id: int
    operation: str
    plaintext: str | None
    key_hex: str | None
    token: str | None
    success: bool
    error_message: str | None
    created_at: dt.datetime

    model_config = {"from_attributes": True}
