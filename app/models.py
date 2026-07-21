import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Text, Enum, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import enum
from app.database import Base


class MeetingStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    done = "done"
    failed = "failed"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    # hashed_password = Column(String, nullable=False)
    hashed_password = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    is_active = Column(Boolean, default=True)

    is_verified = Column(Boolean, default=False, nullable=False)

    verification_code = Column(String, nullable=True)
    verification_code_expires_at = Column(DateTime, nullable=True)

    last_code_sent_at = Column(DateTime, nullable=True)

    reset_code = Column(String, nullable=True)
    reset_code_expires_at = Column(DateTime, nullable=True)


    reset_code_last_sent_at = Column(DateTime, nullable=True)


    meetings = relationship("Meeting", back_populates="owner", cascade="all, delete-orphan")


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    source = Column(String, nullable=False)          # YouTube URL or filename
    language = Column(String, default="english")
    status = Column(Enum(MeetingStatus), default=MeetingStatus.pending)
    error_message = Column(Text, nullable=True)

    title = Column(String, nullable=True)
    summary = Column(Text, nullable=True)
    transcript = Column(Text, nullable=True)
    action_items = Column(Text, nullable=True)
    key_decisions = Column(Text, nullable=True)
    open_questions = Column(Text, nullable=True)

    vector_collection = Column(String, nullable=True)  # unique per-meeting Chroma collection

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    owner = relationship("User", back_populates="meetings")

    current_step = Column(String, nullable=True)