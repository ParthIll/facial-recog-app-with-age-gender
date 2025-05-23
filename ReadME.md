# Facial Recognition App with Age & Gender Detection

This is a web application that uses your webcam to recognize faces and display estimated age and gender in real time.

## Features

- Start and stop webcam video stream
- Detect faces in the video feed
- Display estimated age and gender for each detected face

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher recommended)
- [Angular CLI](https://angular.io/cli) (if not installed, run `npm install -g @angular/cli`)

### Installation

1. Clone this repository:
   ```bash
   git clone <repo-url>
   cd facial-recog-app-with-age-gender
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App

Start the development server:
```bash
ng serve
```

Open your browser and navigate to [http://localhost:4200](http://localhost:4200).

You should see a **Start Webcam** button. Click it to begin the video stream. The app will recognize faces and display estimated age and gender.

### Stopping the Webcam

Click the **Stop Webcam** button to stop the video stream.

## Notes

- This app runs entirely in your browser; no images or video are sent to a server.
- For best results, use a well-lit environment.

## License

MIT

> **Note:** The README states that this project uses the MIT license.  
> To be certain, check if there is a `LICENSE` file in the project root.  
> If not, you may want to add one to officially specify the license.
