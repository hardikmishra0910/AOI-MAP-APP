import { LatLngExpression } from 'leaflet';

export type DrawingMode = 'point' | 'line' | 'polygon' | 'freehand' | null;

export interface DrawingFeature {
  id: string;
  type: 'point' | 'line' | 'polygon';
  coordinates: LatLngExpression[] | LatLngExpression;
  name: string;
  createdAt: string;
  properties?: Record<string, any>;
}

export interface UploadedShape {
  id: string;
  name: string;
  features: DrawingFeature[];
  createdAt: string;
}

export interface MapLayer {
  id: string;
  name: string;
  visible: boolean;
  type: 'wms' | 'drawing' | 'uploaded';
}

export type BaseMapType = 'streets' | 'satellite' | 'hybrid' | 'terrain' | 'dark';

export interface UserLocation {
  id: string;
  name: string;
  coordinates: LatLngExpression;
  timestamp: string;
  color: string;
}

export interface MapState {
  center: LatLngExpression;
  zoom: number;
  baseMap: BaseMapType;
  layers: MapLayer[];
  drawings: DrawingFeature[];
  uploadedShapes: UploadedShape[];
  userLocations: UserLocation[];
  drawingMode: DrawingMode;
  selectedFeature: string | null;
  currentUserLocation: LatLngExpression | null;
}
