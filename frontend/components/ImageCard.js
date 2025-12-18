import { useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ImageCard({
  image,
  altTextData,
  loading,
  onGenerate,
  selectMode,
  isSelected,
  onToggleSelect,
}) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleCopy = () => {
    if (altTextData?.alt_text) {
      navigator.clipboard.writeText(altTextData.alt_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const imageUrl = `${API_URL}/api/images/${image.name}`;

  return (
    <div className={`bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition ${
      selectMode && isSelected ? 'border-blue-500 border-2' : 'border-gray-200'
    }`}>
      {/* Image */}
      <div className="relative bg-gray-100" style={{ width: '100%', maxHeight: '220px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {selectMode && (
          <div className="absolute top-2 left-2 z-10">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              className="w-4 h-4 cursor-pointer"
            />
          </div>
        )}
        <img
          src={imageUrl}
          alt={altTextData?.alt_text || image.name}
          loading="lazy"
          style={{ 
            width: '100%', 
            height: 'auto', 
            maxHeight: '220px',
            objectFit: 'contain',
            cursor: selectMode ? 'pointer' : 'default', 
            display: 'block' 
          }}
          onClick={selectMode ? onToggleSelect : undefined}
        />
        {altTextData && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
            ✓
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        <h3 className="text-xs font-medium text-gray-800 truncate mb-2">
          {image.name}
        </h3>

        {altTextData ? (
          <>
            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-600">
                  Alt Text:
                </label>
                <button
                  onClick={handleCopy}
                  className="text-xs text-blue-600 hover:text-blue-800"
                  title="Copy to clipboard"
                >
                  {copied ? '✓' : 'Copy'}
                </button>
              </div>
              <p className="text-xs text-gray-900 bg-gray-50 p-2 rounded border border-gray-200 line-clamp-3">
                {altTextData.alt_text}
              </p>
            </div>

            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-xs text-blue-600 hover:text-blue-800 mb-2"
            >
              {showDetails ? 'Hide' : 'Details'}
            </button>

            {showDetails && (
              <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-200 space-y-1 mb-2">
                <div>
                  <strong>Description:</strong>
                  <p className="mt-1">{altTextData.raw_description}</p>
                </div>
                <div>
                  <strong>Location:</strong>
                  <p className="mt-1">
                    {altTextData.location_data?.location_name}<br />
                    {altTextData.location_data?.location_city}, {altTextData.location_data?.location_state_name}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={onGenerate}
              disabled={loading}
              className="w-full mt-2 px-2 py-1.5 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition text-xs disabled:opacity-50"
            >
              Regenerate
            </button>
          </>
        ) : (
          <button
            onClick={onGenerate}
            disabled={loading}
            className="w-full px-2 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50 text-xs"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <span className="loader-small mr-1"></span>
                Generating...
              </span>
            ) : (
              'Generate Alt-Text'
            )}
          </button>
        )}
      </div>
    </div>
  );
}
