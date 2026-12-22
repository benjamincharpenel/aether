import { Matrix3, Matrix4, Vector3 } from 'three';

/**
 * Rotation from scene axes to equatorial J2000 axes. Arbitrary, chosen for composition: the black
 * hole is imaginary, so nothing fixes the orientation of its disk with respect to the sky.
 */
function buildSkyRotation(): Matrix3 {
  const radians = Math.PI / 180;
  const direction = (raDeg: number, decDeg: number): Vector3 =>
    new Vector3(
      Math.cos(decDeg * radians) * Math.cos(raDeg * radians),
      Math.cos(decDeg * radians) * Math.sin(raDeg * radians),
      Math.sin(decDeg * radians),
    );
  // What the opening view looks at, and the direction shown upwards on the screen.
  const ahead = direction(262, -38);
  const roughUp = direction(192.86, 27.13).applyAxisAngle(ahead, 0.62);
  const right = new Vector3().crossVectors(ahead, roughUp).normalize();
  const up = new Vector3().crossVectors(right, ahead);
  // Scene axes when the camera sits at azimuth HOME_AZIMUTH and looks at the origin.
  const azimuth = 0.55;
  const sceneAhead = new Vector3(-Math.sin(azimuth), 0, -Math.cos(azimuth));
  const sceneUp = new Vector3(0, 1, 0);
  const sceneRight = new Vector3().crossVectors(sceneAhead, sceneUp);
  const toEquatorial = new Matrix4().makeBasis(right, up, ahead);
  const fromScene = new Matrix4().makeBasis(sceneRight, sceneUp, sceneAhead).transpose();
  return new Matrix3().setFromMatrix4(toEquatorial.multiply(fromScene));
}

export const SKY_ROTATION = buildSkyRotation();
