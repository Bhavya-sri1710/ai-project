import { useState, useEffect } from 'react';
import ImageGallery from '../components/ImageGallery';
import LocationConfig from '../components/LocationConfig';
import FolderBrowser from '../components/FolderBrowser';
import Header from '../components/Header';
import { fetchImages, fetchLocation } from '../services/api';

export default function Home() {
  const [images, setImages] = useState([]);
  const [locationData, setLocationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalImages, setTotalImages] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadImages(selectedFolder);
  }, [selectedFolder]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load location data
      const locationResponse = await fetchLocation();
      setLocationData(locationResponse);
      
      // Don't load images initially - wait for folder selection
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data. Please ensure the backend is running.');
      setLoading(false);
    }
  };

  const loadImages = async (folder, page = 1, append = false) => {
    if (!folder) {
      setImages([]);
      return;
    }

    try {
      if (!append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const url = `http://localhost:8000/api/images?folder=${encodeURIComponent(folder)}&page=${page}&per_page=50`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (append) {
        setImages(prev => [...prev, ...data.images]);
      } else {
        setImages(data.images);
      }
      
      setTotalPages(data.total_pages);
      setTotalImages(data.total);
      setCurrentPage(page);
    } catch (err) {
      console.error('Error loading images:', err);
      setError('Failed to load images from selected folder.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreImages = () => {
    if (currentPage < totalPages && !loadingMore) {
      loadImages(selectedFolder, currentPage + 1, true);
    }
  };

  const handleFolderSelect = (folder) => {
    setSelectedFolder(folder);
    setCurrentPage(1);
  };

  const handleLocationUpdate = (newLocation) => {
    setLocationData(newLocation);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="loader"></div>
          <p className="mt-4 text-gray-600">Loading Alt-Text Generator...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadInitialData}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Location Configuration */}
        <div className="mb-8">
          <LocationConfig
            locationData={locationData}
            onLocationUpdate={handleLocationUpdate}
          />
        </div>

        {/* Folder Browser */}
        <FolderBrowser 
          onFolderSelect={handleFolderSelect}
          selectedFolder={selectedFolder}
        />

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">
              {selectedFolder ? 'Images in Folder' : 'Select a Folder'}
            </h3>
            <p className="text-3xl font-bold text-blue-600">
              {selectedFolder ? totalImages : '-'}
            </p>
            {selectedFolder && (
              <>
                <p className="text-xs text-gray-500 mt-1">{selectedFolder}</p>
                {images.length < totalImages && (
                  <p className="text-xs text-gray-500 mt-1">
                    Showing {images.length} of {totalImages}
                  </p>
                )}
              </>
            )}
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Location</h3>
            <p className="text-lg font-semibold text-gray-800">
              {locationData?.location_city}, {locationData?.location_state_name}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Community</h3>
            <p className="text-lg font-semibold text-gray-800">
              {locationData?.location_name}
            </p>
          </div>
        </div>

        {/* Image Gallery */}
        {selectedFolder ? (
          <>
            <ImageGallery images={images} locationData={locationData} />

            {/* Load More Button */}
            {currentPage < totalPages && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMoreImages}
                  disabled={loadingMore}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingMore ? (
                    <span className="flex items-center justify-center">
                      <span className="loader-small mr-2"></span>
                      Loading more images...
                    </span>
                  ) : (
                    `Load More (${totalImages - images.length} remaining)`
                  )}
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  Page {currentPage} of {totalPages}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4">📁</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Folder Selected</h3>
            <p className="text-gray-600">Please select a folder above to view images</p>
          </div>
        )}
      </main>
    </div>
  );
}
