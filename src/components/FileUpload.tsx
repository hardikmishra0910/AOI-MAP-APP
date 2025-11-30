import { useRef, useState } from 'react';
import { Upload, FileJson, AlertCircle, CheckCircle } from 'lucide-react';
import { useMapStore } from '@/store/mapStore';
import { parseGeoJSON, validateGeoJSON } from '@/utils/geoJsonParser';
import clsx from 'clsx';

export const FileUpload = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { addUploadedShape, setCenter, setZoom } = useMapStore();

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      const text = await file.text();
      const geoJson = JSON.parse(text);

      if (!validateGeoJSON(geoJson)) {
        throw new Error('Invalid GeoJSON format');
      }

      const uploadedShape = parseGeoJSON(geoJson, file.name);

      if (!uploadedShape || uploadedShape.features.length === 0) {
        throw new Error('No valid features found in file');
      }

      addUploadedShape(uploadedShape);

      // Center map on first feature
      const firstFeature = uploadedShape.features[0];
      if (firstFeature.type === 'point') {
        setCenter(firstFeature.coordinates);
        setZoom(14);
      } else if (Array.isArray(firstFeature.coordinates) && firstFeature.coordinates.length > 0) {
        setCenter(firstFeature.coordinates[0]);
        setZoom(13);
      }

      setMessage({
        type: 'success',
        text: `Successfully uploaded ${uploadedShape.features.length} feature(s)`,
      });

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error uploading file:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to upload file',
      });
    } finally {
      setUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="p-4 border-b border-gray-700">
      <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <Upload className="w-4 h-4" />
        Upload Shape
      </h2>

      <button
        onClick={handleFileSelect}
        disabled={uploading}
        className={clsx(
          'w-full p-3 rounded-lg border-2 border-dashed transition-all flex flex-col items-center gap-2',
          uploading
            ? 'border-gray-600 bg-gray-800 cursor-not-allowed'
            : 'border-gray-600 hover:border-primary-500 hover:bg-sidebar-hover cursor-pointer'
        )}
      >
        <FileJson className={clsx('w-6 h-6', uploading ? 'text-gray-500' : 'text-primary-500')} />
        <span className="text-sm text-gray-300">
          {uploading ? 'Uploading...' : 'Click to upload GeoJSON'}
        </span>
        <span className="text-xs text-gray-500">Supports .json, .geojson files</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.geojson"
        onChange={handleFileChange}
        className="hidden"
      />

      {message && (
        <div
          className={clsx(
            'mt-3 p-2 rounded-lg text-sm flex items-center gap-2',
            message.type === 'success'
              ? 'bg-green-900/30 text-green-400 border border-green-700'
              : 'bg-red-900/30 text-red-400 border border-red-700'
          )}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500">
        <p className="mb-1 font-medium">Supported formats:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>GeoJSON (.json, .geojson)</li>
          <li>Point, LineString, Polygon</li>
          <li>MultiPoint, MultiLineString, MultiPolygon</li>
          <li>FeatureCollection</li>
        </ul>
        <p className="mt-2 text-primary-400">
          ✓ Uploaded files appear below with delete option
        </p>
      </div>
    </div>
  );
};
