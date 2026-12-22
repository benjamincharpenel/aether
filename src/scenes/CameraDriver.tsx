import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { rig } from '@/core/camera/OrbitRig';
import { captureView } from '@/core/camera/view';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';

const BASE_FOV = 40;
/** Below this aspect ratio the field widens so that the subject still fits the width. */
const MIN_ASPECT = 1.35;
const TELEMETRY_SECONDS = 0.1;

const fovFor = (aspect: number): number => {
  if (aspect >= MIN_ASPECT) return BASE_FOV;
  const half = Math.tan((BASE_FOV * Math.PI) / 360) * (MIN_ASPECT / aspect);
  return Math.min(85, (Math.atan(half) * 360) / Math.PI);
};

/** Applies the orbital rig to the three.js camera and binds pointer input to it. */
export function CameraDriver() {
  const canvas = useThree((s) => s.gl.domElement);
  const profile = useModules((s) => s.load.bundle?.camera);
  const shift = useRef<[number, number] | null>(null);
  const sinceTelemetry = useRef(0);

  useEffect(() => {
    rig.onModeChange = (cameraMode) => useStage.getState().set({ cameraMode });
    return () => {
      rig.onModeChange = null;
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    rig.setProfile(profile);
    const { phase } = useSession.getState();
    rig.jump(phase === 'explore' ? profile.home : profile.far);
  }, [profile]);

  useEffect(() => {
    const pointers = new Map<number, [number, number]>();
    let pinch = 0;
    const exploring = (): boolean => useSession.getState().phase === 'explore';
    const spread = (): number => {
      const [a, b] = [...pointers.values()];
      return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
    };
    const down = (e: PointerEvent): void => {
      if (!exploring() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      pinch = spread();
      canvas.dataset.dragging = 'true';
    };
    const move = (e: PointerEvent): void => {
      const last = pointers.get(e.pointerId);
      if (!last) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        const k = 3.2 / canvas.clientHeight;
        rig.rotate(-(e.clientX - last[0]) * k, -(e.clientY - last[1]) * k);
      } else if (pointers.size === 2) {
        const now = spread();
        if (pinch > 0 && now > 0) rig.zoom(pinch / now);
        pinch = now;
      }
    };
    const up = (e: PointerEvent): void => {
      pointers.delete(e.pointerId);
      pinch = spread();
      if (pointers.size === 0) delete canvas.dataset.dragging;
    };
    const wheel = (e: WheelEvent): void => {
      e.preventDefault();
      if (!exploring()) return;
      const pixels = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 30 : e.deltaY;
      rig.zoom(Math.exp(Math.max(-240, Math.min(240, pixels)) * 0.0012));
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
    };
  }, [canvas]);

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.1);
    const { phase } = useSession.getState();
    if (phase === 'intro' && !prefersReducedMotion()) rig.drift(dt * 0.012);
    rig.update(dt);

    const { azimuth, polar, distance } = rig.current;
    const flat = Math.sin(polar) * distance;
    camera.position.set(Math.sin(azimuth) * flat, Math.cos(polar) * distance, Math.cos(azimuth) * flat);
    camera.lookAt(0, 0, 0);

    const stage = useStage.getState();
    const goal = stage.subjectShift;
    const s = (shift.current ??= [goal[0], goal[1]]);
    const k = 1 - Math.exp(-2.6 * dt);
    s[0] += (goal[0] - s[0]) * k;
    s[1] += (goal[1] - s[1]) * k;

    const cam = camera as PerspectiveCamera;
    cam.fov = fovFor(size.width / size.height);
    cam.aspect = size.width / size.height;
    cam.setViewOffset(size.width, size.height, -s[0] * size.width, -s[1] * size.height, size.width, size.height);
    cam.updateMatrixWorld();
    captureView(cam, size.width, size.height, s);

    sinceTelemetry.current += delta;
    if (sinceTelemetry.current > TELEMETRY_SECONDS) {
      sinceTelemetry.current = 0;
      const { orbit } = stage;
      if (orbit.azimuth !== azimuth || orbit.polar !== polar || orbit.distance !== distance) {
        stage.set({ orbit: { azimuth, polar, distance }, paceHeld: rig.paceHeld });
      }
    }
  });

  return null;
}
