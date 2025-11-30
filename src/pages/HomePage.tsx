import { Sidebar } from '@/components/Sidebar';
import { MapView } from '@/components/MapView';
import { SearchBar } from '@/components/SearchBar';

export const HomePage = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 relative">
        <SearchBar />
        <MapView />
      </div>
    </div>
  );
};
