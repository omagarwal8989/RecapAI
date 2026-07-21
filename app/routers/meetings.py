import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

import os
from fastapi import UploadFile, File, Form

from app.database import get_db
from app.deps import get_current_user
from app import models, schemas
from app.jobs import process_meeting_job

from fastapi.responses import StreamingResponse
from app.pdf_export import generate_meeting_pdf


router = APIRouter(prefix="/meetings", tags=["meetings"])


@router.post("", response_model=schemas.MeetingOut, status_code=201)
def create_meeting(
    payload: schemas.MeetingCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    meeting = models.Meeting(
        owner_id=current_user.id,
        source=payload.source,
        language=payload.language,
        status=models.MeetingStatus.pending,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    background_tasks.add_task(process_meeting_job, str(meeting.id))
    return meeting





UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=schemas.MeetingOut, status_code=201)
async def create_meeting_from_upload(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    language: str = Form("english"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename)[1]
    saved_name = f"{uuid.uuid4()}{ext}"
    saved_path = os.path.join(UPLOAD_DIR, saved_name)

    with open(saved_path, "wb") as f:
        f.write(await file.read())

    meeting = models.Meeting(
        owner_id=current_user.id,
        source=saved_path,
        language=language,
        status=models.MeetingStatus.pending,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    background_tasks.add_task(process_meeting_job, str(meeting.id))
    return meeting




@router.get("", response_model=List[schemas.MeetingOut])
def list_meetings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Meeting)
        .filter(models.Meeting.owner_id == current_user.id)
        .order_by(models.Meeting.created_at.desc())
        .all()
    )


@router.get("/{meeting_id}", response_model=schemas.MeetingOut)
def get_meeting(
    meeting_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return _get_owned_meeting(db, meeting_id, current_user)



@router.delete("/{meeting_id}", status_code=204)
def delete_meeting(
    meeting_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    meeting = _get_owned_meeting(db, meeting_id, current_user)

    # Best-effort cleanup of the meeting's vector store collection —
    # don't let a Chroma failure block deleting the DB record.
    if meeting.vector_collection:
        try:
            from core.vector_store import get_embeddings
            from langchain_chroma import Chroma
            Chroma(
                collection_name=meeting.vector_collection,
                embedding_function=get_embeddings(),
                persist_directory="vector_db",
            ).delete_collection()
        except Exception as e:
            print(f"Warning: could not delete vector collection {meeting.vector_collection}: {e}")

    db.delete(meeting)
    db.commit()
    return None




@router.post("/{meeting_id}/chat", response_model=schemas.ChatResponse)
def chat_with_meeting(
    meeting_id: uuid.UUID,
    payload: schemas.ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    
    from core.rag_engine import load_rag_chain, ask_question

    meeting = _get_owned_meeting(db, meeting_id, current_user)

    if meeting.status != models.MeetingStatus.done:
        raise HTTPException(status_code=400, detail=f"Meeting not ready yet (status: {meeting.status})")

    rag_chain = load_rag_chain(meeting.vector_collection)
    answer = ask_question(rag_chain, payload.question)
    return schemas.ChatResponse(answer=answer)





@router.get("/{meeting_id}/pdf")
def download_meeting_pdf(
    meeting_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    meeting = _get_owned_meeting(db, meeting_id, current_user)

    if meeting.status != models.MeetingStatus.done:
        raise HTTPException(status_code=400, detail="Meeting not ready yet")

    pdf_buffer = generate_meeting_pdf(meeting)
    safe_title = "".join(c for c in (meeting.title or "meeting") if c.isalnum() or c in " -_")[:60]

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_title}.pdf"'},
    )





def _get_owned_meeting(db: Session, meeting_id: uuid.UUID, current_user: models.User) -> models.Meeting:
    meeting = (
        db.query(models.Meeting)
        .filter(models.Meeting.id == meeting_id, models.Meeting.owner_id == current_user.id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting