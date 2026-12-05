import os
import cv2
import numpy as np
import tempfile

from fastapi import UploadFile
from deepface import DeepFace

def err_response(message: str):
    return {
        "success": False,
        "message": message
    }

def success_response(score: float, happy_percentage: float):
    return {
        "success": True,
        "score": score,
        "happy_percentage": happy_percentage
    }

def validate_image(img):

    if img is None:
        return "Invalid image file."
    
    brightness = np.mean(img)

    if brightness < 10:
        return "Image is too dark. Please upload a clear photo."
    
    if brightness > 245:
        return "Image appears blank."
    
    return None

def detect_faces(image_path: str):

    faces = DeepFace.extract_faces(
        img_path=image_path,
        detector_backend="opencv",
        enforce_detection=False
    )

    return faces

def calculate_score(happy_percentage: float):

    score = round(happy_percentage / 10, 1)

    return min(score, 10)

async def analyze_smile(file: UploadFile):
    temp_path = None

    try:

        contents = await file.read()

        extension = os.path.splitext(
            file.filename or ""
        )[1] or ".jpg"

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension,
        ) as temp:
            
            temp.write(contents)
            temp_path = temp.name

        img = cv2.imread(temp_path)

        validation_error = validate_image(img)

        if validation_error:
            return err_response(validation_error)
        
        faces = detect_faces(temp_path)

        if len(faces) == 0:
            return err_response(
                "No face detected."
            )
        
        if len(faces) > 1:
            return err_response(
                "Please upload image containing only one face."
            )
        
        result = DeepFace.analyze(
            img_path=temp_path,
            actions=["emotion"],
            detector_backend="opencv",
            enforce_detection=False
        )

        emotions = result[0]["emotion"]

        happy_percentage = float(
            emotions.get("happy", 0)
        )

        score = calculate_score(
            happy_percentage
        )

        return success_response(
            score,
            round(happy_percentage, 2)
        )
    
    except Exception:

        return err_response(
            "Unable to process image."
        )
    
    finally:

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)