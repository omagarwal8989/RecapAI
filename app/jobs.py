# # import os
# # os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
# # os.environ["TOKENIZERS_PARALLELISM"] = "false"


# # import traceback
# # from sqlalchemy.orm import Session

# # from app.database import SessionLocal
# # from app import models
# # from utils.audio_processor import process_input
# # from core.transcriber import transcribe_all
# # from core.summarizer import summarize, generate_title
# # from core.extractor import extract_action_items, extract_key_decisions, extract_questions
# # from core.rag_engine import build_rag_chain


# # def process_meeting_job(meeting_id: str):
# #     """
# #     Runs the full AI pipeline for one meeting and writes results to Postgres.
# #     IMPORTANT: this runs in a background thread, so it can't reuse the
# #     request's DB session — it opens its own.
# #     """
# #     db: Session = SessionLocal()
# #     meeting = None
# #     try:
# #         meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
# #         if not meeting:
# #             return

# #         meeting.status = models.MeetingStatus.processing
# #         db.commit()

# #         chunks = process_input(meeting.source)
# #         transcript = transcribe_all(chunks, meeting.language)

# #         title = generate_title(transcript)
# #         summary = summarize(transcript)
# #         action_items = extract_action_items(transcript)
# #         decisions = extract_key_decisions(transcript)
# #         questions = extract_questions(transcript)

# #         collection_name = f"meeting_{meeting.id}"
# #         build_rag_chain(transcript, collection_name)  # writes vectors once, here

# #         meeting.title = title
# #         meeting.summary = summary
# #         meeting.transcript = transcript
# #         meeting.action_items = action_items
# #         meeting.key_decisions = decisions
# #         meeting.open_questions = questions
# #         meeting.vector_collection = collection_name
# #         meeting.status = models.MeetingStatus.done
# #         db.commit()

# #     except Exception as e:
# #         db.rollback()
# #         if meeting:
# #             meeting.status = models.MeetingStatus.failed
# #             meeting.error_message = str(e)
# #             db.commit()
# #         print("Job failed:\n", traceback.format_exc())
# #     finally:
# #         db.close()






# import os
# os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
# os.environ["TOKENIZERS_PARALLELISM"] = "false"

# import traceback
# import glob
# from sqlalchemy.orm import Session

# from app.database import SessionLocal
# from app import models
# from utils.audio_processor import process_input
# from core.transcriber import transcribe_all
# from core.summarizer import summarize, generate_title
# from core.extractor import extract_action_items, extract_key_decisions, extract_questions
# from core.rag_engine import build_rag_chain


# def _cleanup_chunks(chunks: list):
#     for chunk_path in chunks:
#         try:
#             if os.path.exists(chunk_path):
#                 os.remove(chunk_path)
#         except Exception as e:
#             print(f"Cleanup warning: could not remove {chunk_path}: {e}")


# def process_meeting_job(meeting_id: str):
#     db: Session = SessionLocal()
#     meeting = None
#     chunks = []
#     try:
#         meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
#         if not meeting:
#             return

#         meeting.status = models.MeetingStatus.processing
#         db.commit()

#         chunks = process_input(meeting.source)
#         transcript = transcribe_all(chunks, meeting.language)

#         title = generate_title(transcript)
#         summary = summarize(transcript)
#         action_items = extract_action_items(transcript)
#         decisions = extract_key_decisions(transcript)
#         questions = extract_questions(transcript)

#         collection_name = f"meeting_{meeting.id}"
#         build_rag_chain(transcript, collection_name)

#         meeting.title = title
#         meeting.summary = summary
#         meeting.transcript = transcript
#         meeting.action_items = action_items
#         meeting.key_decisions = decisions
#         meeting.open_questions = questions
#         meeting.vector_collection = collection_name
#         meeting.status = models.MeetingStatus.done
#         db.commit()

#     except Exception as e:
#         db.rollback()
#         if meeting:
#             meeting.status = models.MeetingStatus.failed
#             meeting.error_message = str(e)
#             db.commit()
#         print("Job failed:\n", traceback.format_exc())
#     finally:
#         _cleanup_chunks(chunks)
#         db.close()










# import os
# os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
# os.environ["TOKENIZERS_PARALLELISM"] = "false"

# import traceback
# from sqlalchemy.orm import Session

# from app.database import SessionLocal
# from app import models
# from utils.audio_processor import process_input
# from core.transcriber import transcribe_all
# from core.summarizer import summarize, generate_title
# from core.extractor import extract_all
# from core.rag_engine import build_rag_chain


# def _cleanup_chunks(chunks: list):
#     for chunk_path in chunks:
#         try:
#             if os.path.exists(chunk_path):
#                 os.remove(chunk_path)
#         except Exception as e:
#             print(f"Cleanup warning: could not remove {chunk_path}: {e}")


# def process_meeting_job(meeting_id: str):
#     db: Session = SessionLocal()
#     meeting = None
#     chunks = []
#     try:
#         meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
#         if not meeting:
#             return

#         meeting.status = models.MeetingStatus.processing

#         meeting.current_step = "Downloading and preparing audio"
#         db.commit()
#         chunks = process_input(meeting.source)

#         meeting.current_step = "Transcribing audio"
#         db.commit()
#         transcript = transcribe_all(chunks, meeting.language)

#         meeting.current_step = "Generating title and summary"
#         db.commit()
#         title = generate_title(transcript)
#         summary = summarize(transcript)

#         meeting.current_step = "Extracting action items and decisions"
#         db.commit()
#         extraction = extract_all(transcript)

#         meeting.current_step = "Building searchable index"
#         db.commit()
#         collection_name = f"meeting_{meeting.id}"
#         build_rag_chain(transcript, collection_name)

#         meeting.title = title
#         meeting.summary = summary
#         meeting.transcript = transcript
#         meeting.action_items = extraction["action_items"]
#         meeting.key_decisions = extraction["key_decisions"]
#         meeting.open_questions = extraction["open_questions"]
#         meeting.vector_collection = collection_name
#         meeting.status = models.MeetingStatus.done
#         meeting.current_step = None
#         db.commit()

#     except Exception as e:
#         db.rollback()
#         if meeting:
#             meeting.status = models.MeetingStatus.failed
#             meeting.error_message = str(e)
#             meeting.current_step = None
#             db.commit()
#         print("Job failed:\n", traceback.format_exc())
#     finally:
#         _cleanup_chunks(chunks)
#         db.close()









import os
os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
os.environ["TOKENIZERS_PARALLELISM"] = "false"

import traceback
import time
from concurrent.futures import ThreadPoolExecutor
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app import models


def _cleanup_chunks(chunks: list):
    for chunk_path in chunks:
        try:
            if os.path.exists(chunk_path):
                os.remove(chunk_path)
        except Exception as e:
            print(f"Cleanup warning: could not remove {chunk_path}: {e}")


def _cleanup_files(paths: list):
    for path in paths:
        try:
            if path and os.path.exists(path):
                os.remove(path)
        except Exception as e:
            print(f"Cleanup warning: could not remove {path}: {e}")


# def process_meeting_job(meeting_id: str):
#     db: Session = SessionLocal()
#     meeting = None
#     chunks = []
#     try:
#         meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
#         if not meeting:
#             return

#         meeting.status = models.MeetingStatus.processing

#         meeting.current_step = "Downloading and preparing audio"
#         db.commit()
#         chunks = process_input(meeting.source)

#         meeting.current_step = "Transcribing audio"
#         db.commit()
#         transcript = transcribe_all(chunks, meeting.language)

#         meeting.current_step = "Generating title, summary, and extracting insights"
#         db.commit()

#         # These three are all independent, read-only calls on the same transcript —
#         # running them concurrently overlaps their network latency instead of stacking it.
#         with ThreadPoolExecutor(max_workers=3) as executor:
#             title_future = executor.submit(generate_title, transcript)
#             summary_future = executor.submit(summarize, transcript)
#             extraction_future = executor.submit(extract_all, transcript)

#             title = title_future.result()
#             summary = summary_future.result()
#             extraction = extraction_future.result()

#         meeting.current_step = "Building searchable index"
#         db.commit()
#         collection_name = f"meeting_{meeting.id}"
#         build_rag_chain(transcript, collection_name)

#         meeting.title = title
#         meeting.summary = summary
#         meeting.transcript = transcript
#         meeting.action_items = extraction["action_items"]
#         meeting.key_decisions = extraction["key_decisions"]
#         meeting.open_questions = extraction["open_questions"]
#         meeting.vector_collection = collection_name
#         meeting.status = models.MeetingStatus.done
#         meeting.current_step = None
#         db.commit()

#     except Exception as e:
#         db.rollback()
#         if meeting:
#             meeting.status = models.MeetingStatus.failed
#             meeting.error_message = str(e)
#             meeting.current_step = None
#             db.commit()
#         print("Job failed:\n", traceback.format_exc())
#     finally:
#         _cleanup_chunks(chunks)
#         db.close()



def process_meeting_job(meeting_id: str):
    # Lazy imports — these pull in torch/whisper/chromadb, which are heavy.
    # Importing them here (not at module load) keeps app startup fast and
    # light, so the web server can bind its port quickly on limited-RAM hosts.
    from utils.audio_processor import process_input
    from core.transcriber import transcribe_all
    from core.summarizer import summarize, generate_title
    from core.extractor import extract_all
    from core.rag_engine import build_rag_chain

    db: Session = SessionLocal()
    meeting = None
    chunks = []
    intermediate_wav = None
    job_start = time.time()
    try:
        meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
        if not meeting:
            return

        meeting.status = models.MeetingStatus.processing

        meeting.current_step = "Downloading and preparing audio"
        db.commit()
        t0 = time.time()
        chunks, intermediate_wav = process_input(meeting.source)
        print(f"[TIMING] Download+chunk: {time.time() - t0:.1f}s")

        meeting.current_step = "Transcribing audio"
        db.commit()
        t0 = time.time()
        transcript = transcribe_all(chunks, meeting.language)
        print(f"[TIMING] Transcription: {time.time() - t0:.1f}s")

        meeting.current_step = "Generating title, summary, and extracting insights"
        db.commit()
        t0 = time.time()
        with ThreadPoolExecutor(max_workers=3) as executor:
            title_future = executor.submit(generate_title, transcript)
            summary_future = executor.submit(summarize, transcript)
            extraction_future = executor.submit(extract_all, transcript)

            title = title_future.result()
            summary = summary_future.result()
            extraction = extraction_future.result()
        print(f"[TIMING] Title+Summary+Extraction (parallel): {time.time() - t0:.1f}s")

        meeting.current_step = "Building searchable index"
        db.commit()
        t0 = time.time()
        collection_name = f"meeting_{meeting.id}"
        build_rag_chain(transcript, collection_name)
        print(f"[TIMING] Vector store: {time.time() - t0:.1f}s")

        meeting.title = title
        meeting.summary = summary
        meeting.transcript = transcript
        meeting.action_items = extraction["action_items"]
        meeting.key_decisions = extraction["key_decisions"]
        meeting.open_questions = extraction["open_questions"]
        meeting.vector_collection = collection_name
        meeting.status = models.MeetingStatus.done
        meeting.current_step = None
        db.commit()

        print(f"[TIMING] TOTAL: {time.time() - job_start:.1f}s")

    except Exception as e:
        db.rollback()
        if meeting:
            meeting.status = models.MeetingStatus.failed
            meeting.error_message = str(e)
            meeting.current_step = None
            db.commit()
        print("Job failed:\n", traceback.format_exc())
    finally:
        # Clean up chunk files, the intermediate download/conversion, and —
        # for locally uploaded files — the original upload itself.
        cleanup_paths = list(chunks)
        if intermediate_wav:
            cleanup_paths.append(intermediate_wav)
        if meeting and meeting.source and meeting.source.startswith("uploads" + os.sep):
            cleanup_paths.append(meeting.source)
        _cleanup_files(cleanup_paths)
        db.close()