import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DrawingFeature, DrawingMode, MapLayer, UploadedShape, UserLocation, BaseMapType } from '@/types';
import { LatLngExpression } from 'leaflet';

interface MapStore {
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
  
  setCenter: (center: LatLngExpression) => void;
  setZoom: (zoom: number) => void;
  setBaseMap: (baseMap: BaseMapType) => void;
  toggleLayer: (layerId: string) => void;
  addDrawing: (drawing: DrawingFeature) => void;
  removeDrawing: (id: string) => void;
  addUploadedShape: (shape: UploadedShape) => void;
  removeUploadedShape: (id: string) => void;
  addUserLocation: (location: UserLocation) => void;
  removeUserLocation: (id: string) => void;
  setCurrentUserLocation: (location: LatLngExpression | null) => void;
  setDrawingMode: (mode: DrawingMode) => void;
  setSelectedFeature: (id: string | null) => void;
  clearDrawings: () => void;
}

export const useMapStore = create<MapStore>()(
  persist(
    (set) => ({
      center: [21.3103, 76.2289] as LatLngExpression, // Burhanpur, Madhya Pradesh, India
      zoom: 13,
      baseMap: 'streets',
      layers: [
        { id: 'wms-orthophoto', name: 'NRW Orthophotos', visible: true, type: 'wms' },
        { id: 'drawings', name: 'My Drawings', visible: true, type: 'drawing' },
        { id: 'uploaded', name: 'Uploaded Shapes', visible: true, type: 'uploaded' },
      ],
      drawings: [],
      uploadedShapes: [],
      userLocations: [],
      drawingMode: null,
      selectedFeature: null,
      currentUserLocation: null,

      setCenter: (center) => set({ center }),
      setZoom: (zoom) => set({ zoom }),
      setBaseMap: (baseMap) => set({ baseMap }),
      
      toggleLayer: (layerId) =>
        set((state) => ({
          layers: state.layers.map((layer) =>
            layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
          ),
        })),
      
      addDrawing: (drawing) =>
        set((state) => ({
          drawings: [...state.drawings, drawing],
          drawingMode: null,
        })),
      
      removeDrawing: (id) =>
        set((state) => ({
          drawings: state.drawings.filter((d) => d.id !== id),
          selectedFeature: state.selectedFeature === id ? null : state.selectedFeature,
        })),
      
      addUploadedShape: (shape) =>
        set((state) => ({
          uploadedShapes: [...state.uploadedShapes, shape],
        })),
      
      removeUploadedShape: (id) =>
        set((state) => ({
          uploadedShapes: state.uploadedShapes.filter((s) => s.id !== id),
        })),
      
      addUserLocation: (location) =>
        set((state) => ({
          userLocations: [...state.userLocations, location],
        })),
      
      removeUserLocation: (id) =>
        set((state) => ({
          userLocations: state.userLocations.filter((l) => l.id !== id),
        })),
      
      setCurrentUserLocation: (location) => set({ currentUserLocation: location }),
      
      setDrawingMode: (mode) => set({ drawingMode: mode }),
      setSelectedFeature: (id) => set({ selectedFeature: id }),
      clearDrawings: () => set({ drawings: [] }),
    }),
    {
      name: 'map-storage',
      partialize: (state) => ({ 
        drawings: state.drawings,
        uploadedShapes: state.uploadedShapes,
        userLocations: state.userLocations,
        baseMap: state.baseMap,
      }),
    }
  )
);
