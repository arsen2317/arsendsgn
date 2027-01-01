/* Moving eyes of the 3D avatar (public/models/avatar-interactive.glb).
   Left/right: the whole eye (Iris_L/R with the pupil) slides across the white.
   Up/down: only the pupil moves inside the iris (the iris fills the eye's full height).
   Limits come from the "Eyes" node's extras (userData). Local axes of Iris/Pupil:
   +x viewer's right, +y up, +z towards the viewer. */
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function createEyeTracker(root, { smoothing = 12 } = {}) {
  const eyes = root.getObjectByName('Eyes');
  const find = (names) => names.map((n) => root.getObjectByName(n)).filter(Boolean);
  const irises = find(['Iris_L', 'Iris_R']);
  const pupils = find(['Pupil_L', 'Pupil_R']);

  if (!eyes || irises.length !== 2 || pupils.length !== 2) {
    console.warn('Avatar eyes not found: check that avatar-interactive.glb is loaded');
    return { lookAt() {}, update() {} };
  }

  const limitX = eyes.userData.irisLimitX ?? 0.0205;
  const limitY = eyes.userData.pupilLimitY ?? 0.008;
  const restX = irises.map((o) => o.position.x);
  const restY = pupils.map((o) => o.position.y);
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };

  return {
    // nx, ny in -1..1: right and up are positive, (0, 0) looks straight ahead
    lookAt(nx, ny) {
      target.x = clamp(nx, -1, 1);
      target.y = clamp(ny, -1, 1);
    },
    // every frame, dt in seconds
    update(dt) {
      const k = 1 - Math.exp(-smoothing * dt);
      current.x += (target.x - current.x) * k;
      current.y += (target.y - current.y) * k;
      irises.forEach((o, i) => { o.position.x = restX[i] + current.x * limitX; });
      pupils.forEach((o, i) => { o.position.y = restY[i] + current.y * limitY; });
    },
  };
}
