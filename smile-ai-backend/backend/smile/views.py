from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes
import requests

from .models import SmileRecord

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_image(request):

    image = request.FILES.get('file')

    if not image:
        return Response({
            "success": False,
            "message": "No image provided."
        }, status=400)
    
    try:

        response = requests.post(
            "http://127.0.0.1:8001/predict",
            files={
                "file": image
            },
            timeout=30
        )

        response.raise_for_status()

        data = response.json()

    except Exception as e:

        return Response({
            "success": False,
            "message": str(e)
        }, status=500)
    
    if not data.get('success'):

        return Response({
            "success": False,
            "message": data.get('message')
        }, status=400)
    
    record = SmileRecord.objects.create(
        user=request.user,
        image=image,
        score=data.get('score'),
        happy_percentage=data.get('happy_percentage')
    )

    return Response({
        "success": True,
        "message": "Image analyzed successfully.",
        "data":{
            "id": record.id,
            "score": record.score,
            "happy_percentage": record.happy_percentage,
            "image": record.image.url,
            "created_at": record.created_at
        }
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def history(request):
    records = SmileRecord.objects.filter(
        user=request.user
    ).order_by('-created_at')

    data = []

    for record in records:

        data.append({
            "id": record.id,
            "score": record.score,
            "happy_percentage": record.happy_percentage,
            "image": request.build_absolute_uri(
                record.image.url
            ),
            "created_at": record.created_at
        })

    return Response({
        "success": True,
        "data": data
    })