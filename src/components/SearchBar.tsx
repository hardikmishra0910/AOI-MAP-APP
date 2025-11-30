import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useGeocoding } from '@/hooks/useGeocoding';
import { useMapStore } from '@/store/mapStore';

export const SearchBar = () => {
  const [query, setQuery] = useState('');
  const { searchLocation, loading, error } = useGeocoding();
  const { setCenter, setZoom } = useMapStore();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await searchLocation(query);
    if (result) {
      setCenter(result);
      setZoom(15);
      setQuery('');
    }
  };

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] w-96">
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search location (e.g., Mumbai, Delhi, Burhanpur)..."
          className="w-full px-4 py-3 pl-12 pr-4 rounded-lg shadow-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
          disabled={loading}
        />
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
          {loading ? (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </form>
      {error && (
        <div className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  );
};
