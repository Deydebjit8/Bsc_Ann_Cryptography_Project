from __future__ import annotations

import datetime as dt

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class HistoryEntry(Base):
    """One encrypt or decrypt call, logged for the project's history log / viva demo.

    Academic-demo note: plaintext and key are stored in the clear so the
    history view can show a full round trip. A real system would never log
    secrets like this — it would hash or omit them.
    """

    __tablename__ = "history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    operation: Mapped[str] = mapped_column(String(10), nullable=False)  # "encrypt" | "decrypt"
    plaintext: Mapped[str | None] = mapped_column(Text, nullable=True)
    key_hex: Mapped[str | None] = mapped_column(String(64), nullable=True)
    token: Mapped[str | None] = mapped_column(Text, nullable=True)
    success: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    error_message: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[dt.datetime] = mapped_column(
        DateTime, nullable=False, default=lambda: dt.datetime.now(dt.timezone.utc)
    )
