/**
 * requestAnimationFrame packet engine that draws outside React state.
 * Implemented in Task 6.
 */
export interface SceneEngine {
  pause(): void;
  resume(): void;
  replay(): void;
  destroy(): void;
}
