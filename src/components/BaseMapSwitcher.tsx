import { Map, Satellite, Mountain, Moon, Layers } from 'lucide-react';
import { useMapStore } from '@/store/mapStore';
import { BaseMapType } from '@/types';
import clsx from 'clsx';

const BASE_MAPS = [
  { id: 'streets' as BaseMapType, name: 'Streets', icon: Map, description: 'OpenStreetMap' },
  { id: 'satellite' as BaseMapType, name: 'Satellite', icon: Satellite, description: 'Aerial View' },
  { id: 'hybrid' as BaseMapType, name: 'Hybrid', icon: Layers, description: 'Satellite + Labels' },
  { id: 'terrain' as BaseMapType, name: 'Terrain', icon: Mountain, description: 'Topographic' },
  { id: 'dark' as BaseMapType, name: 'Dark', icon: Moon, description: 'Dark theme' },
];

export const BaseMapSwitcher = () => {
  const { baseMap, setBaseMap } = useMapStore();

  return (
    <div className="p-4 border-b border-gray-700">
      <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <Map className="w-4 h-4" />
        Base Map
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {BASE_MAPS.slice(0, 4).map((map) => {
          const Icon = map.icon;
          const isActive = baseMap === map.id;
          
          return (
            <button
              key={map.id}
              onClick={() => setBaseMap(map.id)}
              className={clsx(
                'p-3 rounded-lg border transition-all flex flex-col items-center gap-1',
                isActive
                  ? 'bg-primary-600 border-primary-500'
                  : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{map.name}</span>
              <span className="text-[10px] text-gray-400">{map.description}</span>
            </button>
          );
        })}
      </div>
      {/* Dark mode as full width button */}
      {BASE_MAPS.slice(4).map((map) => {
        const Icon = map.icon;
        const isActive = baseMap === map.id;
        
        return (
          <button
            key={map.id}
            onClick={() => setBaseMap(map.id)}
            className={clsx(
              'w-full mt-2 p-3 rounded-lg border transition-all flex items-center justify-center gap-2',
              isActive
                ? 'bg-primary-600 border-primary-500'
                : 'bg-sidebar-hover border-gray-600 hover:border-gray-500'
            )}
          >
            <Icon className="w-5 h-5" />
            <div className="flex flex-col items-start">
              <span className="text-xs font-medium">{map.name}</span>
              <span className="text-[10px] text-gray-400">{map.description}</span>
            </div>
          </button>
        );
      })}
      <p className="text-xs text-gray-500 mt-2">
        Choose your preferred map style
      </p>
    </div>
  );
};
