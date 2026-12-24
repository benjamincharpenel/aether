/**
 * Every way of moving between the parts of the interface. Buttons, keys, guided tour and links all
 * call these, so that the same intention always has the same effect.
 */
import { sign } from '@/core/audio/signs';
import { skipTo } from '@/core/audio/transport';
import { rig } from '@/core/camera/OrbitRig';
import { TourPath } from '@/core/camera/TourPath';
import type { ModuleBundle } from '@/core/modules/registry';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { useExplain } from './explain';
import { useModules } from './modules';
import { useSession, type Overlay, type Section } from './session';
import { useSettings } from './settings';
import { useStage } from './stage';

/** Opens the side panel on a section. Always brings the interface back. */
export function openSection(section: Section): void {
  leaveContemplation();
  useExplain.getState().close();
  useSession.setState((s) => ({
    panelOpen: true,
    section,
    moduleSection: section === 'atlas' ? s.moduleSection : section,
    interfaceVisible: true,
    overlay: null,
  }));
}

export function closePanel(): void {
  useExplain.getState().close();
  useSession.setState({ panelOpen: false });
}

/** Same button, same key: opens the section, or closes the panel when it is already there. */
export function toggleSection(section: Section): void {
  const { panelOpen, section: current, interfaceVisible } = useSession.getState();
  if (panelOpen && interfaceVisible && current === section) closePanel();
  else openSection(section);
}

/** The Atlas key goes back and forth between the Atlas and what was being read. */
export function toggleAtlas(): void {
  const { panelOpen, section, moduleSection, interfaceVisible } = useSession.getState();
  openSection(panelOpen && interfaceVisible && section === 'atlas' ? moduleSection : 'atlas');
}

/** What had the focus when a dialog was asked for. Once it is open, the interface is inert and has lost it. */
let opener: HTMLElement | null = null;
export const overlayOpener = (): HTMLElement | null => opener;

export function openOverlay(overlay: Exclude<Overlay, null>): void {
  // From one dialog to another, the first opener is the one still there at the end.
  const active = typeof HTMLElement === 'undefined' ? null : document.activeElement;
  if (active && active instanceof HTMLElement && !active.closest('[role=dialog]')) opener = active;
  leaveContemplation();
  useExplain.getState().close();
  useSession.setState({ overlay, interfaceVisible: true });
}
export const closeOverlay = (): void => useSession.setState({ overlay: null });

export function toggleInterface(): void {
  useExplain.getState().close();
  const { contemplating, interfaceVisible } = useSession.getState();
  if (contemplating) leaveContemplation();
  else useSession.setState({ interfaceVisible: !interfaceVisible, overlay: null });
}

export const resetCamera = (): void => rig.reset(prefersReducedMotion() ? 0 : undefined);

/** Sound on or off because the visitor says so. The choice is kept for the next entrance. */
export function setSound(on: boolean): void {
  useSettings.setState({ quiet: !on });
  useSession.setState({ soundOn: on });
}
export const toggleSound = (): void => setSound(!useSession.getState().soundOn);

/** The music alone: neither the scene, nor its clock, nor the other sounds. */
export const setMusicPaused = (paused: boolean): void => useSession.setState({ musicPaused: paused });
/** Asking for a piece is asking to hear it. */
export function changeTrack(by: 1 | -1): void {
  skipTo(by);
  setMusicPaused(false);
}

// --- Contemplation ---

const VIEW_SECONDS = 42;
const TURN_PER_VIEW = 0.85;
/** Without motion, views follow one another through black, and stay longer. */
const STILL_SECONDS = 45;
const CUT_MS = 700;

let tour: { bundle: ModuleBundle; path: TourPath } | null = null;
let still: { timer: ReturnType<typeof setTimeout>; view: number; since: number; seconds: number; next: () => void } | null = null;

function pathOf(bundle: ModuleBundle): TourPath {
  if (tour?.bundle !== bundle) {
    tour = { bundle, path: new TourPath(bundle.vistas.map((v) => ({ ...bundle.camera.home, ...v.orbit })), VIEW_SECONDS, TURN_PER_VIEW) };
  }
  return tour.path;
}

function stopStills(): void {
  if (!still) return;
  clearTimeout(still.timer);
  still = null;
  useStage.getState().set({ veil: false });
}

/** One motionless view, then the next through a slow fade to black. */
function showStill(bundle: ModuleBundle, view: number, immediate = false): void {
  const vista = bundle.vistas[view % bundle.vistas.length];
  if (!vista) return;
  clearTimeout(still?.timer);
  const next = (): void => showStill(bundle, view + 1);
  const arrive = (): void => {
    rig.jump({ ...bundle.camera.home, ...vista.orbit });
    useStage.getState().set({ veil: false, tourView: view % bundle.vistas.length });
    const seconds = STILL_SECONDS / useSettings.getState().pace;
    still = { view, timer: setTimeout(next, seconds * 1000), since: performance.now(), seconds, next };
  };
  useStage.getState().set({ veil: true });
  still = { view, timer: setTimeout(arrive, immediate ? 0 : CUT_MS), since: 0, seconds: 0, next };
}

/**
 * Pace of the contemplation. The camera speeds up or slows down little by little; without motion, the
 * view being shown stays for the share of its time that was left. Physics and music never hear of it.
 */
function followPace(pace: number): void {
  rig.setPace(pace);
  if (!still?.since) return;
  const left = Math.max(0, 1 - (performance.now() - still.since) / 1000 / still.seconds);
  const seconds = STILL_SECONDS / pace;
  clearTimeout(still.timer);
  still = { ...still, timer: setTimeout(still.next, left * seconds * 1000), since: performance.now() - (1 - left) * seconds * 1000, seconds };
}
followPace(useSettings.getState().pace);
useSettings.subscribe((s, before) => s.pace !== before.pace && followPace(s.pace));

/** Whether the camera travels by itself, moving or from still view to still view. */
export const travelling = (): boolean => still !== null || rig.mode === 'tour';

/** Lets the camera travel by itself; from a given view, or from the next one. */
export function startTravel(view?: number): void {
  const bundle = useModules.getState().load.bundle;
  if (!bundle) return;
  const from = view ?? (travelling() ? (still?.view ?? rig.tourView) + 1 : 0);
  if (prefersReducedMotion()) showStill(bundle, from);
  else rig.startTour(pathOf(bundle), from);
  useStage.getState().set({ travelling: true, tourView: from % bundle.vistas.length });
}

/** Hands the camera over, exactly where it is. */
export function stopTravel(): void {
  stopStills();
  if (rig.mode === 'tour') rig.setObserving(false);
  useStage.getState().set({ travelling: false });
}

// The hand always wins: any move of the user ends the automatic travel, where the camera is.
rig.listen(() => {
  if (!useStage.getState().travelling) return;
  stopStills();
  useStage.setState((s) => ({ travelling: false, handovers: s.handovers + 1 }));
});

export function enterContemplation(): void {
  const { phase, contemplating } = useSession.getState();
  if (phase !== 'explore' || contemplating) return;
  useExplain.getState().close();
  useModules.getState().load.bundle?.clearMarks?.();
  useSession.setState({ contemplating: true, interfaceVisible: false, overlay: null });
  if (useSettings.getState().travel && !prefersReducedMotion()) startTravel(0);
}

export function leaveContemplation(): void {
  if (!useSession.getState().contemplating) return;
  stopTravel();
  useSession.setState({ contemplating: false, interfaceVisible: true });
}

export const toggleContemplation = (): void =>
  useSession.getState().contemplating ? leaveContemplation() : enterContemplation();

/** Goes to one of the chosen views of the module. */
export function goToVista(view: number): void {
  const vista = useModules.getState().load.bundle?.vistas[view];
  if (!vista) return;
  sign('select');
  closeOverlay();
  rig.flyTo(vista.orbit, { duration: prefersReducedMotion() ? 0 : 5 });
}
