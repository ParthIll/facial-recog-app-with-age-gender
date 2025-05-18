import { createReducer, on } from '@ngrx/store';
import * as WebcamActions from '../actions/webcam.actions';

export interface WebcamState {
  isWebcamActive: boolean;
  detectedFaces: any[];
}

export const initialState: WebcamState = {
  isWebcamActive: false,
  detectedFaces: []
};

export const webcamReducer = createReducer(
  initialState,
  on(WebcamActions.startWebcam, state => ({ ...state, isWebcamActive: true })),
  on(WebcamActions.stopWebcam, state => ({ ...state, isWebcamActive: false })),
  on(WebcamActions.setDetectedFaces, (state, { faces }) => ({ ...state, detectedFaces: faces }))
);
