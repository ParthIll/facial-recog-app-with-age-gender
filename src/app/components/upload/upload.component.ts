import { Component, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacialRecognitionService } from '../../services/facial-recognition.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule], // Ensure CommonModule is imported
  templateUrl: './upload.component.html'
})
export class UploadComponent {
  @ViewChild('uploadCanvas', { static: true }) uploadCanvas!: ElementRef<HTMLCanvasElement>;
  detectedFaces: { age: number; gender: string; genderProbability: number }[] = [];

  constructor(private facialRecognitionService: FacialRecognitionService, private cdr: ChangeDetectorRef) {}

  async onImageUpload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onerror = () => {
        URL.revokeObjectURL(url);
        console.error('The selected file could not be read as an image.');
      };
      img.onload = async () => {
        URL.revokeObjectURL(url);
        const canvas = this.uploadCanvas.nativeElement;

        // Set canvas dimensions to match image dimensions
        canvas.width = img.width;
        canvas.height = img.height;

        const context = canvas.getContext('2d');
        context?.drawImage(img, 0, 0);

        try {
          await this.facialRecognitionService.loadModels();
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
        } catch (error) {
          console.error('Error detecting faces:', error);
        }
      };
      img.src = url;
    }
  }
}
