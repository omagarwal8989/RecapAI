import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: uuid.UUID
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class MeetingCreate(BaseModel):
    source: str
    language: str = "english"


class MeetingOut(BaseModel):
    id: uuid.UUID
    source: str
    language: str
    status: str
    error_message: Optional[str] = None
    title: Optional[str] = None
    summary: Optional[str] = None
    transcript: Optional[str] = None
    action_items: Optional[str] = None
    key_decisions: Optional[str] = None
    open_questions: Optional[str] = None
    created_at: datetime
    current_step: Optional[str] = None

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str






class GoogleTokenIn(BaseModel):
    id_token: str




class VerifyCodeIn(BaseModel):
    email: EmailStr
    code: str

class ResendCodeIn(BaseModel):
    email: EmailStr




class ForgotPasswordIn(BaseModel):
    email: EmailStr

class ResetPasswordIn(BaseModel):
    email: EmailStr
    code: str
    new_password: str