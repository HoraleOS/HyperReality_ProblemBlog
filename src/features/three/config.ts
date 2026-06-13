export type SceneQuality = "low" | "medium" | "high";

export const threeConfig = {
  defaultQuality: "high" as SceneQuality,
  maxPolygonsBudget: 150000,
  maxTextureSize: 2048,
  antialias: true,
  shadows: true,
};

export function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}
