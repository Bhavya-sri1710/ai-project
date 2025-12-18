export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Alt-Text Generator
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              AI-powered alt-text generation for senior living communities
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Backend Connected</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
