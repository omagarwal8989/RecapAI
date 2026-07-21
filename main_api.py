from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from app.routers import auth, meetings, google_auth


app = FastAPI(title="RecapAI API")



from fastapi.middleware.cors import CORSMiddleware




import os

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5174").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://localhost:5174"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )



app.include_router(auth.router)
app.include_router(meetings.router)
app.include_router(google_auth.router)


@app.get("/")
def root():
    return {"status": "ok"}