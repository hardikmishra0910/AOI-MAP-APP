import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, useMap, useMapEvents, Marker, Polyline, Polygon, Circle, Popup } from 'react-leaflet';
import { LatLngExpression, Icon, DivIcon } from 'leaflet';
import { useMapStore } from '@/store/mapStore';
import { generateId } from '@/utils/mapUtils';
import { WMS_CONFIG } from '@/utils/mapUtils';
import { DrawingFeature } from '@/types';

// Custom marker icon
const customIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Create custom user icon
const createUserIcon = (color: string, name: string) => {
  return new DivIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        color: white;
        font-size: 14px;
      ">
        ${name.charAt(0).toUpperCase()}
      </div>
    `,
    className: 'custom-user-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const MapController = () => {
  const map = useMap();
  const { center, zoom } = useMapStore();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
};

const DrawingHandler = () => {
  const { drawingMode, addDrawing } = useMapStore();
  const [tempPoints, setTempPoints] = useState<LatLngExpression[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [freehandPoints, setFreehandPoints] = useState<LatLngExpression[]>([]);

  const map = useMapEvents({
    click(e) {
      if (!drawingMode || drawingMode === 'freehand') return;

      const point: LatLngExpression = [e.latlng.lat, e.latlng.lng];

      if (drawingMode === 'point') {
        const drawing: DrawingFeature = {
          id: generateId(),
          type: 'point',
          coordinates: point,
          name: `Point ${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        addDrawing(drawing);
      } else if (drawingMode === 'line') {
        const newPoints = [...tempPoints, point];
        setTempPoints(newPoints);
        
        if (newPoints.length >= 2) {
          const drawing: DrawingFeature = {
            id: generateId(),
            type: 'line',
            coordinates: newPoints,
            name: `Line ${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          addDrawing(drawing);
          setTempPoints([]);
        }
      } else if (drawingMode === 'polygon') {
        const newPoints = [...tempPoints, point];
        setTempPoints(newPoints);
        
        if (newPoints.length >= 3) {
          const drawing: DrawingFeature = {
            id: generateId(),
            type: 'polygon',
            coordinates: newPoints,
            name: `Polygon ${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          addDrawing(drawing);
          setTempPoints([]);
        }
      }
    },
    mousedown(e) {
      if (drawingMode === 'freehand') {
        e.originalEvent.preventDefault();
        setIsDrawing(true);
        setFreehandPoints([[e.latlng.lat, e.latlng.lng]]);
      }
    },
    mousemove(e) {
      if (drawingMode === 'freehand' && isDrawing) {
        e.originalEvent.preventDefault();
        setFreehandPoints(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
      }
    },
    mouseup(e) {
      if (drawingMode === 'freehand') {
        e.originalEvent.preventDefault();
        if (isDrawing && freehandPoints.length > 2) {
          const drawing: DrawingFeature = {
            id: generateId(),
            type: 'line',
            coordinates: freehandPoints,
            name: `Freehand ${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          addDrawing(drawing);
          setFreehandPoints([]);
        }
        setIsDrawing(false);
      }
    },
  });

  // Disable map dragging and change cursor when in freehand mode
  useEffect(() => {
    if (map) {
      const container = map.getContainer();
      
      if (drawingMode === 'freehand') {
        // Disable map dragging for freehand drawing
        map.dragging.disable();
        map.touchZoom.disable();
        map.doubleClickZoom.disable();
        map.scrollWheelZoom.disable();
        map.boxZoom.disable();
        map.keyboard.disable();
        container.style.cursor = 'crosshair';
      } else if (drawingMode) {
        // Other drawing modes: keep dragging enabled
        map.dragging.enable();
        map.touchZoom.enable();
        map.doubleClickZoom.enable();
        map.scrollWheelZoom.enable();
        map.boxZoom.enable();
        map.keyboard.enable();
        container.style.cursor = 'crosshair';
      } else {
        // Normal mode: enable everything
        map.dragging.enable();
        map.touchZoom.enable();
        map.doubleClickZoom.enable();
        map.scrollWheelZoom.enable();
        map.boxZoom.enable();
        map.keyboard.enable();
        container.style.cursor = '';
      }
    }
  }, [drawingMode, map]);

  return (
    <>
      {tempPoints.length > 0 && drawingMode === 'line' && (
        <Polyline positions={tempPoints} color="blue" dashArray="5, 5" />
      )}
      {tempPoints.length > 0 && drawingMode === 'polygon' && (
        <Polygon positions={tempPoints} color="blue" fillOpacity={0.2} dashArray="5, 5" />
      )}
      {freehandPoints.length > 0 && drawingMode === 'freehand' && (
        <Polyline positions={freehandPoints} color="#0ea5e9" weight={3} smoothFactor={1} />
      )}
    </>
  );
};

const DrawingsLayer = () => {
  const { drawings, layers, selectedFeature } = useMapStore();
  const drawingsVisible = layers.find(l => l.id === 'drawings')?.visible;

  if (!drawingsVisible) return null;

  return (
    <>
      {drawings.map((drawing) => {
        const isSelected = selectedFeature === drawing.id;
        
        if (drawing.type === 'point') {
          return (
            <Marker
              key={drawing.id}
              position={drawing.coordinates as LatLngExpression}
              icon={customIcon}
            />
          );
        } else if (drawing.type === 'line') {
          return (
            <Polyline
              key={drawing.id}
              positions={drawing.coordinates as LatLngExpression[]}
              color={isSelected ? '#0ea5e9' : '#3b82f6'}
              weight={isSelected ? 4 : 3}
            />
          );
        } else if (drawing.type === 'polygon') {
          return (
            <Polygon
              key={drawing.id}
              positions={drawing.coordinates as LatLngExpression[]}
              color={isSelected ? '#0ea5e9' : '#3b82f6'}
              fillColor={isSelected ? '#0ea5e9' : '#3b82f6'}
              fillOpacity={0.3}
              weight={isSelected ? 3 : 2}
            />
          );
        }
        return null;
      })}
    </>
  );
};

const UploadedShapesLayer = () => {
  const { uploadedShapes, layers } = useMapStore();
  const uploadedVisible = layers.find(l => l.id === 'uploaded')?.visible;

  if (!uploadedVisible) return null;

  return (
    <>
      {uploadedShapes.flatMap((shape) =>
        shape.features.map((feature) => {
          if (feature.type === 'point') {
            return (
              <Marker
                key={feature.id}
                position={feature.coordinates as LatLngExpression}
                icon={customIcon}
              />
            );
          } else if (feature.type === 'line') {
            return (
              <Polyline
                key={feature.id}
                positions={feature.coordinates as LatLngExpression[]}
                color="#10b981"
                weight={3}
              />
            );
          } else if (feature.type === 'polygon') {
            return (
              <Polygon
                key={feature.id}
                positions={feature.coordinates as LatLngExpression[]}
                color="#10b981"
                fillColor="#10b981"
                fillOpacity={0.3}
                weight={2}
              />
            );
          }
          return null;
        })
      )}
    </>
  );
};

const UserLocationsLayer = () => {
  const { userLocations, currentUserLocation } = useMapStore();

  return (
    <>
      {/* User locations */}
      {userLocations.map((user) => (
        <Marker
          key={user.id}
          position={user.coordinates}
          icon={createUserIcon(user.color, user.name)}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-bold">{user.name}</p>
              <p className="text-xs text-gray-600">
                {new Date(user.timestamp).toLocaleString()}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Current user location */}
      {currentUserLocation && (
        <>
          <Circle
            center={currentUserLocation}
            radius={50}
            pathOptions={{
              color: '#3b82f6',
              fillColor: '#3b82f6',
              fillOpacity: 0.2,
            }}
          />
          <Marker
            position={currentUserLocation}
            icon={createUserIcon('#3b82f6', 'You')}
          >
            <Popup>
              <div className="text-sm">
                <p className="font-bold">Your Location</p>
                <p className="text-xs text-gray-600">Current position</p>
              </div>
            </Popup>
          </Marker>
        </>
      )}
    </>
  );
};

const BaseMapLayer = () => {
  const { baseMap } = useMapStore();

  switch (baseMap) {
    case 'streets':
      return (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      );
    case 'satellite':
      return (
        <TileLayer
          attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />
      );
    case 'hybrid':
      return (
        <>
          {/* Satellite imagery base */}
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
          />
          {/* Labels overlay */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
            maxZoom={19}
          />
        </>
      );
    case 'terrain':
      return (
        <TileLayer
          attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
          url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
          maxZoom={17}
        />
      );
    case 'dark':
      return (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />
      );
    default:
      return (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      );
  }
};

export const MapView = () => {
  const { center, zoom, layers } = useMapStore();
  const wmsVisible = layers.find(l => l.id === 'wms-orthophoto')?.visible;

  return (
    <div className="absolute inset-0 w-full h-full" data-testid="map-container">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        className="w-full h-full"
        zoomControl={true}
      >
        <BaseMapLayer />
        
        {wmsVisible && (
          <WMSTileLayer
            url={WMS_CONFIG.url}
            layers={WMS_CONFIG.layers}
            format={WMS_CONFIG.format}
            transparent={WMS_CONFIG.transparent}
            attribution={WMS_CONFIG.attribution}
          />
        )}

        <MapController />
        <DrawingHandler />
        <DrawingsLayer />
        <UploadedShapesLayer />
        <UserLocationsLayer />
      </MapContainer>
    </div>
  );
};
