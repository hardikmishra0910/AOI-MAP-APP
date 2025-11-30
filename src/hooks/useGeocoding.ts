import { useState } from 'react';
import { LatLngExpression } from 'leaflet';

interface SearchResult {
  display_name: string;
  lat: string;
  lon: string;
}

export const useGeocoding = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchLocation = async (query: string): Promise<LatLngExpression | null> => {
    if (!query.trim()) return null;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );
      
      if (!response.ok) throw new Error('Search failed');
      
      const data: SearchResult[] = await response.json();
      
      if (data.length === 0) {
        setError('Location not found');
        return null;
      }

      const result = data[0];
      return [parseFloat(result.lat), parseFloat(result.lon)] as LatLngExpression;
    } catch (err) {
      setError('Failed to search location');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { searchLocation, loading, error };
};
