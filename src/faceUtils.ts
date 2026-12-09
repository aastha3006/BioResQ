import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

let modelsLoaded = false;

export async function loadModels() {
  if (modelsLoaded) return;
  
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
  
  modelsLoaded = true;
}

export async function getFaceDescriptor(videoElement: HTMLVideoElement) {
  const detection = await faceapi.detectSingleFace(videoElement)
    .withFaceLandmarks()
    .withFaceDescriptor();
    
  return detection ? Array.from(detection.descriptor) : null;
}

export function compareFaces(descriptor1: number[], descriptor2: number[]) {
  const distance = faceapi.euclideanDistance(descriptor1, descriptor2);
  return distance < 0.45; // Stricter threshold for better accuracy
}

export function getDistance(descriptor1: number[], descriptor2: number[]) {
  return faceapi.euclideanDistance(descriptor1, descriptor2);
}
