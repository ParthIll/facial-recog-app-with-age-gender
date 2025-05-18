import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacialRecognitionService } from '../../services/facial-recognition.service';
import * as tf from '@tensorflow/tfjs'; // Add this import

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule], // Ensure CommonModule is imported
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent {
  detectedFaces: { age: number; gender: string; genderProbability: number }[] = [];

  constructor(private facialRecognitionService: FacialRecognitionService, private cdr: ChangeDetectorRef) {}

  async onImageUpload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = async () => {
        const canvas = document.createElement('canvas');

        // Set canvas dimensions to match image dimensions
        canvas.width = img.width;
        canvas.height = img.height;

        const context = canvas.getContext('2d');
        context?.drawImage(img, 0, 0);

        try {
          await tf.ready(); // Ensure TensorFlow.js is ready
          const detections = await this.facialRecognitionService.detectFaces(canvas);

          // Update detected face information
          this.detectedFaces = detections.map(detection => ({
            age: detection.age,
            gender: detection.gender,
            genderProbability: detection.genderProbability
          }));

          // Trigger change detection
          this.cdr.detectChanges();

          detections.forEach(detection => {
            const { age, gender, genderProbability } = detection;
            const box = detection.detection.box;

            if (context) {
              context.strokeStyle = 'red';
              context.lineWidth = 2;
              context.strokeRect(box.x, box.y, box.width, box.height);

              context.font = '16px Arial';
              context.fillStyle = 'red';
              const genderText = `${gender} (${(genderProbability * 100).toFixed(1)}%)`;
              const ageText = `Age: ${Math.round(age)}`;
              context.fillText(`${genderText}, ${ageText}`, box.x, box.y - 10);
            }
          });

          document.body.appendChild(canvas); // Append canvas to the DOM for display
        } catch (error) {
          console.error('Error detecting faces:', error);
        }
      };
    }
  }
}
