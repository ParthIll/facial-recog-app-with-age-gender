import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import * as tf from '@tensorflow/tfjs';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';

let isTensorFlowInitialized = false;

async function initializeTensorFlow() {
  if (isTensorFlowInitialized) {
    console.log('TensorFlow.js is already initialized.');
    return;
  }

  try {
    // Ensure the path matches the output path in angular.json
    setWasmPaths('/assets/tfjs-backend-wasm/');
    tf.disableDeprecationWarnings();
    tf.env().set('WASM_HAS_SIMD_SUPPORT', true);
    tf.env().set('WASM_HAS_MULTITHREAD_SUPPORT', true);
    await tf.setBackend('wasm');
    await tf.ready();
    console.log(`TensorFlow.js initialized with backend: ${tf.getBackend()}`);
    isTensorFlowInitialized = true;
  } catch (error) {
    console.error('Failed to initialize WASM backend. Falling back to WebGL:', error);
    try {
      await tf.setBackend('webgl');
      await tf.ready();
      console.log(`TensorFlow.js initialized with backend: ${tf.getBackend()}`);
    } catch (webglError) {
      console.error('Failed to initialize WebGL backend. Falling back to CPU:', webglError);
      await tf.setBackend('cpu');
      await tf.ready();
      console.log(`TensorFlow.js initialized with backend: ${tf.getBackend()}`);
    }
  }
}

initializeTensorFlow().then(() => {
  bootstrapApplication(AppComponent)
    .catch(err => console.error(err));
});
