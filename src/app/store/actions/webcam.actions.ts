import { createAction, props } from '@ngrx/store';

export const startWebcam = createAction('[Webcam] Start Webcam');
export const stopWebcam = createAction('[Webcam] Stop Webcam');
export const setDetectedFaces = createAction('[Webcam] Set Detected Faces', props<{ faces: any[] }>());
