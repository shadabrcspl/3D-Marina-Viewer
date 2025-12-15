export interface SlipData {
  id: number;
  label: string;
  dockId: number;
  position: [number, number, number];
  dimensions: [number, number, number];
  isOccupied: boolean;
}

export interface DockConfig {
  docksCount: number;
  slipsPerDock: number;
  mainWalkwayWidth: number;
  fingerWidth: number;
  fingerLength: number;
  slipWidth: number;
  dockSpacing: number; // Distance between fingers
}