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
  isStarting = false;
  errorMessage = '';
  detectedFaces: { age: number; gender: string; genderProbability: number }[] = [];

  private modelsLoaded = false;
  // Incremented on every start/stop so that async work from an earlier session can tell it is stale
  private session = 0;

  async ngOnInit(): Promise<void> {
    await this.startWebcam();
  }

  private async loadModels(): Promise<void> {
    if (this.modelsLoaded) {
      return;
    }
    const modelPath = '/assets/models';
    await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
    await faceapi.nets.ageGenderNet.loadFromUri(modelPath);
    await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
    this.modelsLoaded = true;
    console.log('FaceAPI models loaded');
  }

  async startWebcam(): Promise<void> {
    if (this.isStarting || this.isStreaming) {
      return;
    }
    const session = ++this.session;
    this.isStarting = true;
    this.errorMessage = '';

    try {
      await this.loadModels();
    } catch (error) {
      console.error('Error loading FaceAPI models:', error);
      this.failStart(session, 'Could not load the face detection models. Please try again.');
      return;
    }
    if (session !== this.session) {
      return;
    }

    let stream: MediaStream | undefined;
    try {
      // mediaDevices is undefined when the page is not served from HTTPS or localhost
      if (!navigator.mediaDevices) {
        throw new Error('Camera access requires HTTPS or localhost.');
      }
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (session !== this.session) {
        // Stopped or destroyed while waiting for the camera: release it
        this.stopTracks(stream);
        return;
      }

      const video = this.videoElement.nativeElement;
      video.srcObject = stream;
      await video.play(); // Resolves once frames, and so the video dimensions, are available
      if (session !== this.session) {
        return; // stopWebcam() has already released the stream
      }
    } catch (error) {
      if (session !== this.session) {
        return;
      }
      console.error('Error accessing webcam:', error);
      if (stream) {
        this.stopTracks(stream);
        this.videoElement.nativeElement.srcObject = null;
      }
      this.failStart(session, this.describeCameraError(error));
      return;
    }

    this.isStarting = false;
    this.isStreaming = true;
    void this.detectFaces(session);
  }

  private async detectFaces(session: number): Promise<void> {
    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const context = canvas.getContext('2d')!;

    while (session === this.session) {
      try {
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withAgeAndGender();

        if (session !== this.session) {
          return; // Stopped while detecting: do not draw stale results
        }

        // Re-check the size each time, as it changes when a phone is rotated
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        if (canvas.width !== displaySize.width || canvas.height !== displaySize.height) {
          faceapi.matchDimensions(canvas, displaySize);
        }
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        context.clearRect(0, 0, canvas.width, canvas.height);
        context.lineWidth = 2;
        context.strokeStyle = 'red';
        context.fillStyle = 'red';
        context.font = '16px Arial';

        resizedDetections.forEach(detection => {
          const box = detection.detection.box;
          context.strokeRect(box.x, box.y, box.width, box.height);

          const genderText = `${detection.gender} (${(detection.genderProbability * 100).toFixed(1)}%)`;
          const ageText = `Age: ${Math.round(detection.age)}`;
          // Keep the label on the canvas when the face is at the top edge
          context.fillText(`${genderText}, ${ageText}`, box.x, Math.max(box.y - 10, 16));
        });

        this.detectedFaces = resizedDetections.map(detection => ({
          age: detection.age,
          gender: detection.gender,
          genderProbability: detection.genderProbability
        }));
      } catch (error) {
        if (session !== this.session) {
          return;
        }
        console.error('Error detecting faces:', error);
        this.detectedFaces = [];
        context.clearRect(0, 0, canvas.width, canvas.height);
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  stopWebcam(): void {
    this.session++; // Cancels any pending start and ends the detection loop
    this.isStarting = false;
    this.isStreaming = false;
    this.detectedFaces = [];

    const video = this.videoElement.nativeElement;
    if (video.srcObject) {
      this.stopTracks(video.srcObject as MediaStream);
      video.srcObject = null;
    }

    const canvas = this.canvasElement.nativeElement;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  }

  ngOnDestroy(): void {
    this.stopWebcam();
  }

  private stopTracks(stream: MediaStream): void {
    stream.getTracks().forEach(track => track.stop());
  }

  private failStart(session: number, message: string): void {
    if (session === this.session) {
      this.isStarting = false;
      this.errorMessage = message;
    }
  }

  private describeCameraError(error: unknown): string {
    switch ((error as { name?: string } | null)?.name) {
      case 'NotAllowedError':
        return 'Camera access was denied. Allow it in your browser settings, then click Start Webcam.';
      case 'NotFoundError':
        return 'No camera was found.';
      case 'NotReadableError':
        return 'The camera is already in use by another application.';
      default:
        return 'Could not start the webcam.';
    }
  }
}
