from fastapi import FastAPI, UploadFile, File
from deepface import DeepFace
from image_service import analyze_smile

app = FastAPI()

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    return await analyze_smile(file)