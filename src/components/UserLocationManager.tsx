import { useState } from 'react';
import { Users, MapPin, Trash2, Navigation, Plus, X } from 'lucide-react';
import { useMapStore } from '@/store/mapStore';
import { generateId } from '@/utils/mapUtils';
import clsx from 'clsx';

const USER_COLORS = [
  '#ef4444', // red
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
];

export const UserLocationManager = () => {
  const { 
    userLocations, 
    currentUserLocation, 
    addUserLocation, 
    removeUserLocation, 
    setCurrentUserLocation, 
    setCenter, 
    setZoom 
  } = useMapStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [userName, setUserName] = useState('');
  const [locating, setLocating] = useState(false);

  const handleGetCurrentLocation = () => {
    setLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          setCurrentUserLocation(coords);
          setCenter(coords);
          setZoom(15);
          setLocating(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Could not get your location. Please enable location services.');
          setLocating(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setLocating(false);
    }
  };

  const handleAddUser = () => {
    if (!userName.trim()) {
      alert('Please enter a user name');
      return;
    }

    if ('geolocation' in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
          const color = USER_COLORS[userLocations.length % USER_COLORS.length];
          
          addUserLocation({
            id: generateId(),
            name: userName,
            coordinates: coords,
            timestamp: new Date().toISOString(),
            color,
          });

          setUserName('');
          setShowAddForm(false);
          setLocating(false);
          setCenter(coords);
          setZoom(14);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Could not get location. Please enable location services.');
          setLocating(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  };

  const handleGoToUser = (coords: [number, number]) => {
    setCenter(coords);
    setZoom(15);
  };

  const handleClearAllUsers = () => {
    if (window.confirm('Are you sure you want to remove all user locations?')) {
      userLocations.forEach(user => removeUserLocation(user.id));
    }
  };

  return (
    <div className="p-4 border-b border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Users className="w-4 h-4" />
          User Locations ({userLocations.length})
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-1 rounded hover:bg-sidebar-hover transition-colors"
          title="Add user location"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Current Location Buttons */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={handleGetCurrentLocation}
          disabled={locating}
          className={clsx(
            'flex-1 p-2 rounded-lg border transition-all flex items-center justify-center gap-2',
            locating
              ? 'border-gray-600 bg-gray-800 cursor-not-allowed'
              : 'border-primary-600 bg-primary-600/20 hover:bg-primary-600/30'
          )}
        >
          <Navigation className={clsx('w-4 h-4', locating && 'animate-spin')} />
          <span className="text-sm">
            {locating ? 'Getting...' : 'Show My Location'}
          </span>
        </button>
        
        {currentUserLocation && (
          <button
            onClick={() => setCurrentUserLocation(null)}
            className="px-3 py-2 rounded-lg border border-red-600 bg-red-600/20 hover:bg-red-600/30 transition-all"
            title="Hide my location"
          >
            <span className="text-sm">✕</span>
          </button>
        )}
      </div>

      {/* Add User Form */}
      {showAddForm && (
        <div className="mb-3 p-3 rounded-lg bg-sidebar-hover border border-gray-700">
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter user name"
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-600 text-sm focus:outline-none focus:border-primary-500 mb-2"
            onKeyPress={(e) => e.key === 'Enter' && handleAddUser()}
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddUser}
              disabled={locating}
              className="flex-1 px-3 py-2 rounded bg-primary-600 hover:bg-primary-700 text-sm disabled:opacity-50"
            >
              {locating ? 'Adding...' : 'Add Location'}
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setUserName('');
              }}
              className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* User List */}
      {userLocations.length === 0 ? (
        <p className="text-gray-500 text-xs">No user locations yet. Add users to track their locations.</p>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">{userLocations.length} user(s) tracked</p>
            <button
              onClick={handleClearAllUsers}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear All
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
          {userLocations.map((user) => (
            <div
              key={user.id}
              className="p-3 rounded-lg border bg-sidebar-hover border-gray-700 hover:border-gray-600 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: user.color }}
                    />
                    <p className="text-sm font-medium truncate">{user.name}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(user.timestamp).toLocaleString()}
                  </p>
                  <button
                    onClick={() => handleGoToUser(user.coordinates as [number, number])}
                    className="text-xs text-primary-500 hover:text-primary-400 mt-1 flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" />
                    Go to location
                  </button>
                </div>
                <button
                  onClick={() => removeUserLocation(user.id)}
                  className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
      )}

      <div className="mt-3 text-xs text-gray-500">
        <p>💡 Tip: Enable location services to track user positions on the map.</p>
      </div>
    </div>
  );
};
