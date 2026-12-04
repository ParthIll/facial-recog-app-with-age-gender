import { bootstrapApplication } from '@angular/platform-browser';
// Use the TensorFlow.js instance bundled with face-api. Importing @tensorflow/tfjs
// separately loads a second copy, and settings such as the WASM path never reach
// the copy that actually runs the models.
import * as faceapi from '@vladmandic/face-api';
import { AppComponent } from './app/app.component';

// face-api's typings do not cover everything its bundled TensorFlow.js exports.
const tf = faceapi.tf as any;

async function initializeTensorFlow(): Promise<void> {
  // Ensure the path matches the output path in angular.json
  tf.setWasmPaths('/assets/tfjs-backend-wasm/');

  for (const backend of ['wasm', 'webgl', 'cpu']) {
    try {
      // setBackend resolves to false (rather than throwing) when a backend is unavailable
      if (await tf.setBackend(backend)) {
        await tf.ready();
        console.log(`TensorFlow.js initialized with backend: ${tf.getBackend()}`);
        return;
      }
    } catch (error) {
      console.warn(`TensorFlow.js backend "${backend}" failed to initialize:`, error);
    }
  }
  throw new Error('No TensorFlow.js backend is available.');
}

initializeTensorFlow()
  .catch(err => console.error(err))
  .then(() => bootstrapApplication(AppComponent))
  .catch(err => console.error(err));
