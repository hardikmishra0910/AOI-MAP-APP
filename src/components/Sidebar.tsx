import { Layers, Trash2, MapPin, Minus, Pentagon, FileJson, Pencil } from 'lucide-react';
import { useMapStore } from '@/store/mapStore';
import { DrawingMode } from '@/types';
import { formatCoordinates } from '@/utils/mapUtils';
import { FileUpload } from './FileUpload';
import { UserLocationManager } from './UserLocationManager';
import { BaseMapSwitcher } from './BaseMapSwitcher';
import clsx from 'clsx';

export const Sidebar = () => {
  const { 
    layers, 
    drawings, 
    uploadedShapes, 
    drawingMode, 
    selectedFeature, 
    toggleLayer, 
    removeDrawing, 
    removeUploadedShape,
    setDrawingMode, 
    setSelectedFeature 
  } = useMapStore();

  const handleDrawingModeClick = (mode: DrawingMode) => {
    setDrawingMode(drawingMode === mode ? null : mode);
  };

  return (
    <div className="w-80 bg-sidebar-bg text-white h-screen flex flex-col shadow-2xl overflow-hidden">
      {/* Header - Fixed */}
      <div className="flex-shrink-0 p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">AOI Creator</h1>
        <p className="text-gray-400 text-sm mt-1">Create Areas of Interest</p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Base Map Switcher */}
        <BaseMapSwitcher />

        {/* File Upload */}
        <FileUpload />

        {/* User Locations */}
        <UserLocationManager />

        {/* Drawing Tools */}
        <div className="p-4 border-b border-gray-700">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Pentagon className="w-4 h-4" />
          Manual Drawing Tools
        </h2>
        <p className="text-xs text-gray-400 mb-3">
          Click a tool, then click on the map to draw
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleDrawingModeClick('point')}
            className={clsx(
              'p-3 rounded-lg border transition-all flex flex-col items-center gap-1',
              drawingMode === 'point'
                ? 'bg-primary-600 border-primary-500'
                : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
            )}
          >
            <MapPin className="w-5 h-5" />
            <span className="text-xs">Point</span>
          </button>
          <button
            onClick={() => handleDrawingModeClick('line')}
            className={clsx(
              'p-3 rounded-lg border transition-all flex flex-col items-center gap-1',
              drawingMode === 'line'
                ? 'bg-primary-600 border-primary-500'
                : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
            )}
          >
            <Minus className="w-5 h-5" />
            <span className="text-xs">Line</span>
          </button>
          <button
            onClick={() => handleDrawingModeClick('polygon')}
            className={clsx(
              'p-3 rounded-lg border transition-all flex flex-col items-center gap-1',
              drawingMode === 'polygon'
                ? 'bg-primary-600 border-primary-500'
                : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
            )}
          >
            <Pentagon className="w-5 h-5" />
            <span className="text-xs">Polygon</span>
          </button>
        </div>
        
        {/* Freehand Drawing - Full Width */}
        <button
          onClick={() => handleDrawingModeClick('freehand')}
          className={clsx(
            'w-full mt-2 p-3 rounded-lg border transition-all flex items-center justify-center gap-2',
            drawingMode === 'freehand'
              ? 'bg-primary-600 border-primary-500'
              : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
          )}
        >
          <Pencil className="w-5 h-5" />
          <span className="text-sm font-medium">Freehand Draw</span>
        </button>
        
        {/* Drawing Instructions */}
        {drawingMode && (
          <div className="mt-3 p-3 rounded-lg bg-primary-600/10 border border-primary-600/30">
            <p className="text-xs text-primary-400 font-medium mb-1">
              {drawingMode === 'point' && '📍 Click anywhere on map to place a point'}
              {drawingMode === 'line' && '📏 Click 2 points to draw a line'}
              {drawingMode === 'polygon' && '⬡ Click 3+ points to create a polygon'}
              {drawingMode === 'freehand' && '✏️ Map is LOCKED - Click and drag to draw freely'}
            </p>
            {drawingMode === 'freehand' && (
              <p className="text-xs text-yellow-400 mt-1">
                ⚠️ Map movement disabled for easy drawing
              </p>
            )}
            <button
              onClick={() => setDrawingMode(null)}
              className="text-xs text-gray-400 hover:text-gray-300 mt-2 underline"
            >
              ✕ Cancel and unlock map
            </button>
          </div>
        )}
      </div>

      {/* Layers */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4" />
          Map Layers
        </h2>
        <div className="space-y-2">
          {layers.map((layer) => (
            <label
              key={layer.id}
              className="flex items-center gap-3 p-2 rounded hover:bg-sidebar-hover cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={layer.visible}
                onChange={() => toggleLayer(layer.id)}
                className="w-4 h-4 accent-primary-600"
              />
              <span className="text-sm">{layer.name}</span>
            </label>
          ))}
        </div>
      </div>

        {/* Uploaded Shapes */}
        {uploadedShapes.length > 0 && (
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <FileJson className="w-4 h-4" />
                Uploaded Files ({uploadedShapes.length})
              </h2>
              <button
                onClick={() => {
                  if (window.confirm(`Delete all ${uploadedShapes.length} uploaded file(s)?`)) {
                    uploadedShapes.forEach(shape => removeUploadedShape(shape.id));
                  }
                }}
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                title="Delete all uploaded files"
              >
                <Trash2 className="w-3 h-3" />
                Clear All
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {uploadedShapes.map((shape) => (
                <div
                  key={shape.id}
                  className="p-3 rounded-lg border bg-sidebar-hover border-gray-700 hover:border-red-900/30 transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{shape.name}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {shape.features.length} feature(s)
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(shape.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${shape.name}"?`)) {
                          removeUploadedShape(shape.id);
                        }
                      }}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20 p-2 rounded flex-shrink-0 transition-all"
                      title="Delete this uploaded file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 Click trash icon to delete individual files
            </p>
          </div>
        )}

        {/* Drawings List */}
        <div className="p-4">
          <h2 className="text-sm font-semibold mb-3">My Drawings ({drawings.length})</h2>
          {drawings.length === 0 ? (
            <p className="text-gray-500 text-sm">No drawings yet. Use tools above to start.</p>
          ) : (
            <div className="space-y-2">
              {drawings.map((drawing) => (
                <div
                  key={drawing.id}
                  onClick={() => setSelectedFeature(drawing.id)}
                  className={clsx(
                    'p-3 rounded-lg border cursor-pointer transition-all',
                    selectedFeature === drawing.id
                      ? 'bg-primary-600/20 border-primary-500'
                      : 'bg-sidebar-hover border-gray-700 hover:border-gray-600'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{drawing.name}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Type: {drawing.type}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {formatCoordinates(drawing.coordinates)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeDrawing(drawing.id);
                      }}
                      className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
