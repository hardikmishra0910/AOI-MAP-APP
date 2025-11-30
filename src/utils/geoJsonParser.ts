import { DrawingFeature, UploadedShape } from '@/types';
import { LatLngExpression } from 'leaflet';
import { generateId } from './mapUtils';

interface GeoJSONGeometry {
  type: string;
  coordinates: any;
}

interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONGeometry;
  properties?: Record<string, any>;
}

interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

type GeoJSON = GeoJSONFeature | GeoJSONFeatureCollection;

export const parseGeoJSON = (geoJson: GeoJSON, fileName: string): UploadedShape | null => {
  try {
    const features: DrawingFeature[] = [];
    
    const processFeature = (feature: GeoJSONFeature) => {
      const { geometry, properties } = feature;
      
      if (!geometry || !geometry.coordinates) return;
      
      const drawingFeature: DrawingFeature = {
        id: generateId(),
        type: 'point',
        coordinates: [],
        name: properties?.name || `Feature ${features.length + 1}`,
        createdAt: new Date().toISOString(),
        properties,
      };
      
      switch (geometry.type) {
        case 'Point':
          drawingFeature.type = 'point';
          drawingFeature.coordinates = [
            geometry.coordinates[1],
            geometry.coordinates[0],
          ] as LatLngExpression;
          break;
          
        case 'LineString':
          drawingFeature.type = 'line';
          drawingFeature.coordinates = geometry.coordinates.map((coord: number[]) => [
            coord[1],
            coord[0],
          ]) as LatLngExpression[];
          break;
          
        case 'Polygon':
          drawingFeature.type = 'polygon';
          // Take the outer ring (first array)
          drawingFeature.coordinates = geometry.coordinates[0].map((coord: number[]) => [
            coord[1],
            coord[0],
          ]) as LatLngExpression[];
          break;
          
        case 'MultiPoint':
          // Create multiple point features
          geometry.coordinates.forEach((coord: number[], index: number) => {
            features.push({
              id: generateId(),
              type: 'point',
              coordinates: [coord[1], coord[0]] as LatLngExpression,
              name: `${properties?.name || 'Point'} ${index + 1}`,
              createdAt: new Date().toISOString(),
              properties,
            });
          });
          return;
          
        case 'MultiLineString':
          // Create multiple line features
          geometry.coordinates.forEach((line: number[][], index: number) => {
            features.push({
              id: generateId(),
              type: 'line',
              coordinates: line.map((coord: number[]) => [coord[1], coord[0]]) as LatLngExpression[],
              name: `${properties?.name || 'Line'} ${index + 1}`,
              createdAt: new Date().toISOString(),
              properties,
            });
          });
          return;
          
        case 'MultiPolygon':
          // Create multiple polygon features
          geometry.coordinates.forEach((polygon: number[][][], index: number) => {
            features.push({
              id: generateId(),
              type: 'polygon',
              coordinates: polygon[0].map((coord: number[]) => [coord[1], coord[0]]) as LatLngExpression[],
              name: `${properties?.name || 'Polygon'} ${index + 1}`,
              createdAt: new Date().toISOString(),
              properties,
            });
          });
          return;
          
        default:
          console.warn(`Unsupported geometry type: ${geometry.type}`);
          return;
      }
      
      features.push(drawingFeature);
    };
    
    if (geoJson.type === 'FeatureCollection') {
      geoJson.features.forEach(processFeature);
    } else if (geoJson.type === 'Feature') {
      processFeature(geoJson);
    }
    
    if (features.length === 0) {
      throw new Error('No valid features found in GeoJSON');
    }
    
    return {
      id: generateId(),
      name: fileName,
      features,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error parsing GeoJSON:', error);
    return null;
  }
};

export const validateGeoJSON = (data: any): boolean => {
  try {
    if (!data || typeof data !== 'object') return false;
    
    if (data.type === 'FeatureCollection') {
      return Array.isArray(data.features);
    }
    
    if (data.type === 'Feature') {
      return data.geometry && data.geometry.type && data.geometry.coordinates;
    }
    
    return false;
  } catch {
    return false;
  }
};
