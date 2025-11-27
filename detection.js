let detector, webcam, canvas, ctx;
let referencePose = null;

// ==== LOAD EVERYTHING ====
window.onload = async () => {
  const poseName = localStorage.getItem("selectedPose");
  document.getElementById("poseTitle").innerText = poseName.toUpperCase();

  // Load reference pose
  const ref = await fetch(`poses/${poseName}.json`);
  referencePose = await ref.json();

  // Setup webcam
  webcam = document.getElementById("webcam");
  canvas = document.getElementById("canvas");
  ctx = canvas.getContext("2d");

  await setupCamera();

  // Load MoveNet
  detector = await poseDetection.createDetector(
      poseDetection.SupportedModels.MoveNet,
      {modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING}
  );

  requestAnimationFrame(runDetection);
};

// ==== CAMERA SETUP ====
async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 480, height: 360 },
    audio: false
  });
  webcam.srcObject = stream;

  return new Promise((resolve) => {
    webcam.onloadedmetadata = () => resolve();
  });
}

// ==== MAIN LOOP ====
async function runDetection() {
  const poses = await detector.estimatePoses(webcam);

  ctx.drawImage(webcam, 0, 0, 480, 360);

  if (poses.length > 0) {
    const keypoints = poses[0].keypoints;

    drawKeypoints(keypoints);
    drawSkeleton(keypoints);

    const accuracy = computeAccuracy(keypoints, referencePose);
    document.getElementById("accuracyValue").innerText = accuracy + "%";
  }

  requestAnimationFrame(runDetection);
}

// ==== DRAW KEYPOINTS ====
function drawKeypoints(keypoints) {
  keypoints.forEach(kp => {
    if (kp.score > 0.3) {
      ctx.beginPath();
      ctx.arc(kp.x, kp.y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = "cyan";
      ctx.fill();
    }
  });
}

// ==== SKELETON ====
const connections = [
  ["left_shoulder","right_shoulder"],
  ["left_shoulder","left_elbow"],
  ["left_elbow","left_wrist"],
  ["right_shoulder","right_elbow"],
  ["right_elbow","right_wrist"],
  ["left_shoulder","left_hip"],
  ["right_shoulder","right_hip"],
  ["left_hip","right_hip"],
  ["left_hip","left_knee"],
  ["left_knee","left_ankle"],
  ["right_hip","right_knee"],
  ["right_knee","right_ankle"]
];

function drawSkeleton(keypoints) {
  connections.forEach(([p1, p2]) => {
    const kp1 = keypoints.find(k => k.name === p1);
    const kp2 = keypoints.find(k => k.name === p2);

    if (kp1.score > 0.3 && kp2.score > 0.3) {
      ctx.beginPath();
      ctx.moveTo(kp1.x, kp1.y);
      ctx.lineTo(kp2.x, kp2.y);
      ctx.strokeStyle = "lime";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}
