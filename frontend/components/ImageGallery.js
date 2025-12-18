import { useState } from 'react';
import ImageCard from './ImageCard';
import { generateAltText, generateBatchAltText } from '../services/api';

export default function ImageGallery({ images, locationData }) {
  const [selectedImages, setSelectedImages] = useState([]);
  const [generatedAltTexts, setGeneratedAltTexts] = useState({});
  const [loading, setLoading] = useState({});
  const [selectMode, setSelectMode] = useState(false);

  const handleGenerateAltText = async (imageName) => {
    setLoading((prev) => ({ ...prev, [imageName]: true }));

    try {
      const response = await generateAltText(imageName);
      setGeneratedAltTexts((prev) => ({
        ...prev,
        [imageName]: response,
      }));
    } catch (error) {
      console.error('Error generating alt-text:', error);
      alert('Failed to generate alt-text. Please try again.');
    } finally {
      setLoading((prev) => ({ ...prev, [imageName]: false }));
    }
  };

  const handleBatchGenerate = async () => {
    if (selectedImages.length === 0) {
      alert('Please select at least one image');
      return;
    }

    const confirmGenerate = window.confirm(
      `Generate alt-text for ${selectedImages.length} selected images?`
    );

    if (!confirmGenerate) return;

    // Set loading state for all selected images
    const loadingState = {};
    selectedImages.forEach((img) => {
      loadingState[img] = true;
    });
    setLoading(loadingState);

    try {
      const response = await generateBatchAltText(selectedImages);
      
      // Update generated alt-texts
      const newAltTexts = { ...generatedAltTexts };
      response.results.forEach((result) => {
        if (result.success) {
          newAltTexts[result.image_name] = {
            alt_text: result.alt_text,
            raw_description: result.raw_description,
            location_data: response.location_data,
          };
        }
      });
      
      setGeneratedAltTexts(newAltTexts);
      setSelectedImages([]);
      setSelectMode(false);
      
      alert(`Successfully generated alt-text for ${response.successful} images`);
    } catch (error) {
      console.error('Error in batch generation:', error);
      alert('Failed to generate batch alt-text. Please try again.');
    } finally {
      setLoading({});
    }
  };

  const toggleImageSelection = (imageName) => {
    setSelectedImages((prev) =>
      prev.includes(imageName)
        ? prev.filter((name) => name !== imageName)
        : [...prev, imageName]
    );
  };

  const selectAll = () => {
    setSelectedImages(images.map((img) => img.name));
  };

  const deselectAll = () => {
    setSelectedImages([]);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Toolbar */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Image Gallery</h2>
          <p className="text-sm text-gray-600 mt-1">
            {images.length} images available
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {selectMode ? (
            <>
              <span className="text-sm text-gray-600">
                {selectedImages.length} selected
              </span>
              <button
                onClick={selectAll}
                className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition"
              >
                Select All
              </button>
              <button
                onClick={deselectAll}
                className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition"
              >
                Deselect All
              </button>
              <button
                onClick={handleBatchGenerate}
                disabled={selectedImages.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate Selected ({selectedImages.length})
              </button>
              <button
                onClick={() => {
                  setSelectMode(false);
                  setSelectedImages([]);
                }}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setSelectMode(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Batch Generate
            </button>
          )}
        </div>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {images.map((image) => (
          <ImageCard
            key={image.name}
            image={image}
            altTextData={generatedAltTexts[image.name]}
            loading={loading[image.name]}
            onGenerate={() => handleGenerateAltText(image.name)}
            selectMode={selectMode}
            isSelected={selectedImages.includes(image.name)}
            onToggleSelect={() => toggleImageSelection(image.name)}
          />
        ))}
      </div>

      {images.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No images found</p>
        </div>
      )}
    </div>
  );
}
