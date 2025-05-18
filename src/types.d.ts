/// <reference types="node" />

// Remove the custom global declaration for Buffer
// Ensure Node.js types are properly applied
import { Buffer } from 'buffer';

declare module '@tensorflow/tfjs-core/dist/hash_util' {
  export type Long = number; // Define Long as a number to resolve the type error
}

// Override conflicting types from @webgpu/types and @vladmandic/face-api

declare module '@vladmandic/face-api' {
  interface HTMLCanvasElement {
    getContext(
      contextId: "webgpu"
    ): GPUCanvasContext | null;
  }
}

declare module '@webgpu/types' {
  interface HTMLCanvasElement {
    getContext(
      contextId: "webgpu"
    ): GPUCanvasContext | null;
  }
}
