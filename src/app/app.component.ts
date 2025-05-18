import { Component } from '@angular/core';
import { WebcamComponent } from './components/webcam/webcam.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WebcamComponent], // Import WebcamComponent here
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'facial-recog-app';
}
