import { LatLngExpression } from 'leaflet';

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatCoordinates = (coords: LatLngExpression | LatLngExpression[]): string => {
  if (Array.isArray(coords) && coords.length > 0) {
    if (Array.isArray(coords[0])) {
      return `${coords.length} points`;
    }
    const [lat, lng] = coords as [number, number];
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
  return 'N/A';
};

export const WMS_CONFIG = {
  url: 'https://www.wms.nrw.de/geobasis/wms_nw_dop',
  layers: 'nw_dop_rgb',
  format: 'image/png',
  transparent: true,
  attribution: '&copy; <a href="https://www.bezreg-koeln.nrw.de/geobasis-nrw">Geobasis NRW</a>',
};
