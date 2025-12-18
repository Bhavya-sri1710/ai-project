import { useState, useEffect } from 'react';

export default function FolderBrowser({ onFolderSelect, selectedFolder }) {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFolders();
  }, []);

  const loadFolders = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/folders');
      const data = await response.json();
      setFolders(data.folders);
    } catch (error) {
      console.error('Error loading folders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <p className="text-gray-600">Loading folders...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">📁 Select a Folder to View Images</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {/* Individual Folders */}
        {folders.map((folder) => (
          <button
            key={folder.path}
            onClick={() => onFolderSelect(folder.path)}
            className={`p-4 border-2 rounded-lg text-left hover:shadow-md transition ${
              selectedFolder === folder.path 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="text-3xl mb-2">📁</div>
            <h3 className="font-semibold text-sm text-gray-900 truncate" title={folder.name}>
              {folder.name}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {folder.image_count} images
            </p>
          </button>
        ))}
      </div>

      {folders.length === 0 && (
        <p className="text-gray-500 text-center py-8">No folders found</p>
      )}
    </div>
  );
}
