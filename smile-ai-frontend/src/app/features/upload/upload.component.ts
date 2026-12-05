import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { SmileAnalysis, UploadService } from '../../core/services/upload.service';
import { ToastrService } from '../../shared/services/toastr.service';

type ImageSource = 'upload' | 'selfie';

@Component({
  selector: 'app-upload',
  standalone: false,
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.scss'
})
export class UploadComponent implements OnDestroy {
  @ViewChild('videoPreview') private videoPreview?: ElementRef<HTMLVideoElement>;

  private uploadService = inject(UploadService);
  private toastr = inject(ToastrService);
  private mediaStream: MediaStream | null = null;

  imageSource: ImageSource = 'upload';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  result: SmileAnalysis | null = null;
  loading = false;
  cameraActive = false;
  cameraStarting = false;

  readonly ringCircumference = 2 * Math.PI * 52;

  get scoreOffset(): number {
    const score = Math.min(Math.max(this.result?.score ?? 0, 0), 10);
    return this.ringCircumference * (1 - score / 10);
  }

  /** View-only: mint = high happiness, lavender = moderate, peach = low */
  get scoreTone(): 'high' | 'mid' | 'low' {
    const score = this.result?.score ?? 0;
    return score >= 7 ? 'high' : score >= 4 ? 'mid' : 'low';
  }

  get scoreToneLabel(): string {
    return { high: 'High happiness', mid: 'Moderate happiness', low: 'Low happiness' }[this.scoreTone];
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }

  setImageSource(source: ImageSource): void {
    this.imageSource = source;

    if (source === 'upload') {
      this.stopCamera();
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.selectedFile = null;
      this.previewUrl = null;
      input.value = '';
      this.toastr.error('Please select a valid image file.', 'Invalid file');
      return;
    }

    this.selectedFile = file;
    this.result = null;

    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);

    this.uploadImage();
  }

  async startCamera(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.toastr.error('Camera access is not available in this browser.', 'Camera unavailable');
      return;
    }

    this.cameraStarting = true;

    try {
      this.stopCamera();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user'
        },
        audio: false
      });

      this.cameraActive = true;
      this.selectedFile = null;
      this.previewUrl = null;
      this.result = null;
      this.attachStreamToVideo();
    } catch (error) {
      this.cameraActive = false;
      this.mediaStream = null;

      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        this.toastr.error('Camera permission was denied. Please allow camera access to take a selfie.', 'Permission denied');
        return;
      }

      this.toastr.error('Unable to start the camera. Please check your device and try again.', 'Camera unavailable');
    } finally {
      this.cameraStarting = false;
    }
  }

  async capturePhoto(): Promise<void> {
    const video = this.videoPreview?.nativeElement;

    if (!video || !this.mediaStream || !this.cameraActive) {
      this.toastr.error('Start the camera before capturing a photo.', 'Camera inactive');
      return;
    }

    const width = video.videoWidth;
    const height = video.videoHeight;

    if (!width || !height) {
      this.toastr.error('Camera preview is not ready yet. Please try again.', 'Capture failed');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');

    if (!context) {
      this.toastr.error('Unable to capture the photo. Please try again.', 'Capture failed');
      return;
    }

    context.drawImage(video, 0, 0, width, height);

    try {
      const blob = await this.canvasToBlob(canvas);
      const file = new File([blob], `smile-selfie-${Date.now()}.jpg`, { type: 'image/jpeg' });

      this.selectedFile = file;
      this.previewUrl = canvas.toDataURL('image/jpeg', 0.92);
      this.result = null;
      this.uploadImage();
    } catch {
      this.toastr.error('Unable to prepare the captured photo. Please try again.', 'Capture failed');
    }
  }

  retakePhoto(): void {
    this.selectedFile = null;
    this.previewUrl = null;
    this.result = null;

    if (!this.cameraActive) {
      this.startCamera();
    }
  }

  stopCamera(): void {
    this.mediaStream?.getTracks().forEach((track) => track.stop());
    this.mediaStream = null;
    this.cameraActive = false;

    if (this.videoPreview?.nativeElement) {
      this.videoPreview.nativeElement.srcObject = null;
    }
  }

  uploadImage(): void {
    if (!this.selectedFile) {
      this.toastr.error('Please select an image before uploading.', 'No image selected');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.loading = true;

    this.uploadService.uploadImage(formData).pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response) => {
        this.result = response.data;
        this.toastr.success('Smile analysis completed.');
      },
      error: () => {
        this.toastr.error('Unable to analyze the image. Please try again.', 'Upload failed');
      }
    });
  }

  private attachStreamToVideo(): void {
    setTimeout(() => {
      if (!this.videoPreview?.nativeElement || !this.mediaStream) {
        return;
      }

      this.videoPreview.nativeElement.srcObject = this.mediaStream;
      this.videoPreview.nativeElement.play();
    });
  }

  private canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
          return;
        }

        reject(new Error('Canvas did not produce an image.'));
      }, 'image/jpeg', 0.92);
    });
  }
}
