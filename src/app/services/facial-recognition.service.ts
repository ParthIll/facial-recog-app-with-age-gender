import { Injectable } from '@angular/core';
import * as faceapi from '@vladmandic/face-api';
import * as tf from '@tensorflow/tfjs'; // Add this import

@Injectable({
  providedIn: 'root'
})
export class FacialRecognitionService {
  private modelsLoaded = false;

  async loadModels() {
    if (this.modelsLoaded) {
      console.log('FaceAPI models are already loaded.');
      return;
    }

    try {
      await tf.ready(); // Ensure TensorFlow.js is ready
      const modelPath = '/assets/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath);
      await faceapi.nets.ageGenderNet.loadFromUri(modelPath);
      await faceapi.nets.faceExpressionNet.loadFromUri(modelPath);
      console.log('FaceAPI models loaded');
      this.modelsLoaded = true;
    } catch (error) {
      console.error('Error loading FaceAPI models:', error);
    }
  }

  async detectFaces(canvas: HTMLCanvasElement) {
    const detections = await faceapi.detectAllFaces(canvas, new faceapi.TinyFaceDetectorOptions())
      .withAgeAndGender()
      .withFaceExpressions();
    return detections;
  }
}
