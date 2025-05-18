import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import CommonModule
import * as faceapi from '@vladmandic/face-api';

@Component({
  selector: 'app-webcam',
  templateUrl: './webcam.component.html',
  styleUrls: ['./webcam.component.scss'],
  imports: [CommonModule] // Ensure CommonModule is imported
})
export class WebcamComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement', { static: true }) videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: true }) canvasElement!: ElementRef<HTMLCanvasElement>;
  isStreaming = false;
  detectedFaces: { age: number; gender: string; genderProbability: number }[] = [];

  async ngOnInit(): Promise<void> {
    await this.loadModels();
    this.startWebcam();
  }

  async loadModels(): Promise<void> {
    try {
      const modelPath = '/assets/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
      await faceapi.nets.ageGenderNet.loadFromUri(modelPath);
      await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
      console.log('FaceAPI models loaded');
    } catch (error) {
      console.error('Error loading FaceAPI models:', error);
    }
  }

  startWebcam(): void {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        const video = this.videoElement.nativeElement;
        video.srcObject = stream;
        video.play();
        this.isStreaming = true;

        // Ensure the video element is visible
        video.style.display = 'block';

        // Start face detection once the video is ready
        video.onloadedmetadata = () => {
          this.detectFaces();
        };
      })
      .catch((err) => console.error('Error accessing webcam:', err));
  }

  async detectFaces(): Promise<void> {
    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;

    if (!video.videoWidth || !video.videoHeight) {
      console.warn('Video dimensions not available yet.');
      return;
    }

    // Set canvas dimensions to match video dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(canvas, displaySize);

    while (this.isStreaming) {
      try {
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withAgeAndGender();

        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        const context = canvas.getContext('2d');
        context?.clearRect(0, 0, canvas.width, canvas.height);

        resizedDetections.forEach(detection => {
          const box = detection.detection.box;

          // Draw bounding box
          context?.beginPath();
          context?.rect(box.x, box.y, box.width, box.height);
          context!.lineWidth = 2;
          context!.strokeStyle = 'red';
          context?.stroke();

          // Draw age and gender information
          context!.font = '16px Arial';
          context!.fillStyle = 'red';
          const genderText = `${detection.gender} (${(detection.genderProbability * 100).toFixed(1)}%)`;
          const ageText = `Age: ${Math.round(detection.age)}`;
          context?.fillText(`${genderText}, ${ageText}`, box.x, box.y - 10);
        });

        // Update detected face information
        this.detectedFaces = resizedDetections.map(detection => ({
          age: detection.age,
          gender: detection.gender,
          genderProbability: detection.genderProbability
        }));
      } catch (error) {
        console.error('Error detecting faces:', error); // Log the error
        this.detectedFaces = []; // Clear detected faces on error
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  stopWebcam(): void {
    const video = this.videoElement.nativeElement;
    const stream = video.srcObject as MediaStream;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      video.srcObject = null;
    }
    this.isStreaming = false;
    this.detectedFaces = []; // Clear detected faces
    const canvas = this.canvasElement.nativeElement as HTMLCanvasElement;
    const context = canvas.getContext('2d');
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height); // Clear face border
    }
  }

  ngOnDestroy(): void {
    this.stopWebcam();
  }
}
