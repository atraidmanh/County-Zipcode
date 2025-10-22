import React, { useState, useEffect, useCallback } from 'react';
import type { SearchResult, UserLocation, GroundingSource } from './types';
import { fetchAddressInfo } from './services/geminiService';
import ResultsTable from './components/ResultCard'; // Renamed to ResultsTable, but keeping path for update
import Spinner from './components/Spinner';
import Icon from './components/Icon';

const ICONS = {
  search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  mapPin: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
  link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
  copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z",
};

const App: React.FC = () => {
  const [address, setAddress] = useState<string>('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [geoStatus, setGeoStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGeoStatus('success');
      },
      () => {
        setGeoStatus('error');
      }
    );
  }, []);

  const handleSearch = useCallback(async () => {
    const addressInput = address.trim();
    if (!addressInput) {
      setError('Please enter at least one US address.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);
    setSources([]);
    setIsCopied(false);

    try {
      const { results: data, sources: allSources } = await fetchAddressInfo(addressInput, userLocation);
      setResults(data);
      setSources(allSources);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [address, userLocation]);

  const handleCopyResults = useCallback(() => {
    if (!results || results.length === 0) return;

    const header = "Index\tOriginal Address\tValidated Address\tCounty\tZIP Code\tStatus";
    const rows = results.map((res, index) => {
        if (res.addressInfo) {
            const validated = `${res.addressInfo.streetAddress}, ${res.addressInfo.city}, ${res.addressInfo.state}`;
            return `${index + 1}\t${res.originalAddress}\t${validated}\t${res.addressInfo.county}\t${res.addressInfo.zipCode}\tValidated`;
        } else {
            return `${index + 1}\t${res.originalAddress}\tN/A\tN/A\tN/A\t${res.error || 'Invalid'}`;
        }
    });

    const tsvContent = [header, ...rows].join('\n');
    navigator.clipboard.writeText(tsvContent).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }).catch(err => {
      console.error('Failed to copy results: ', err);
    });
  }, [results]);

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSearch();
    }
  };

  const GeoStatusIndicator: React.FC = () => {
    if (geoStatus === 'success') {
      return <span className="text-xs text-green-400 flex items-center"><Icon path={ICONS.mapPin} className="w-3 h-3 mr-1" />Location enabled for accuracy</span>;
    }
    if (geoStatus === 'error') {
       return <span className="text-xs text-yellow-500">Location denied. Results may be less accurate.</span>;
    }
    return <span className="text-xs text-gray-400">Requesting location...</span>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col p-4 sm:p-6 lg:p-8 font-sans">
      <header className="w-full max-w-7xl mx-auto text-center">
        <div className="flex justify-center items-center gap-3 mb-2">
            <Icon path={ICONS.mapPin} className="w-10 h-10 text-blue-500" />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                US Address Locator
            </h1>
        </div>
        <p className="text-gray-400 mt-2">
            Enter one or more US addresses to validate and instantly find their County & ZIP Code.
        </p>
      </header>

      <main className="w-full max-w-7xl mx-auto mt-8 flex-grow flex flex-col lg:flex-row gap-6">
        {/* Input Panel */}
        <section className="lg:w-1/2 flex flex-col">
            <label htmlFor="address-input" className="mb-2 font-semibold text-gray-300">Input:</label>
            <textarea
                id="address-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="1600 Pennsylvania Avenue NW, Washington, DC&#10;Separate multiple addresses by line, comma, or semicolon."
                className="w-full flex-grow p-4 rounded-lg bg-gray-800 border-2 border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 transition-all duration-300 resize-none text-white placeholder-gray-500"
                rows={10}
            />
            <div className="h-4 text-center mt-2">
                <GeoStatusIndicator />
            </div>
            <div className="mt-4 flex items-center gap-4">
                 <button
                    onClick={handleSearch}
                    disabled={isLoading}
                    className="flex items-center justify-center px-5 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-300 w-full sm:w-auto"
                  >
                    <Icon path={ICONS.search} className="w-5 h-5 mr-2" />
                    Lookup Counties
                </button>
                 <button
                    onClick={handleCopyResults}
                    disabled={!results || results.length === 0 || isLoading || isCopied}
                    className={`flex items-center justify-center px-5 py-2 border rounded-md font-semibold transition-all duration-300 w-full sm:w-auto ${
                        isCopied
                            ? 'bg-green-600/20 border-green-500 text-green-400 cursor-default'
                            : 'bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white disabled:bg-gray-800 disabled:border-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed'
                    }`}
                  >
                    <Icon path={isCopied ? ICONS.check : ICONS.copy} className="w-5 h-5 mr-2" />
                    {isCopied ? 'Copied!' : 'Copy Results'}
                </button>
            </div>
        </section>

        {/* Output Panel */}
        <section className="lg:w-1/2 flex flex-col min-h-[300px] lg:min-h-0">
             <label htmlFor="output-results" className="mb-2 font-semibold text-gray-300">Output:</label>
             <div id="output-results" className="flex-grow bg-gray-800/50 border border-gray-700 rounded-xl relative overflow-hidden">
                <div className="absolute inset-0 overflow-auto">
                    {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-gray-800/50 z-10"><Spinner /></div>}
                    {error && <div className="p-4 text-red-400 bg-red-900/50 m-2 rounded-lg">{error}</div>}
                    {!isLoading && !error && <ResultsTable results={results || []} />}
                </div>
             </div>
        </section>
      </main>

      {sources.length > 0 && (
        <div className="w-full max-w-7xl mx-auto mt-10 pt-6 border-t border-gray-700">
            <h3 className="text-lg font-semibold text-gray-300 mb-4 text-center">Data Sources</h3>
            <ul className="space-y-2 columns-1 sm:columns-2 gap-x-6">
                {sources.map((source, index) => (
                    <li key={index} className="break-inside-avoid">
                        <a
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-blue-400 hover:text-blue-300 hover:underline transition-colors duration-200 text-sm"
                        >
                            <Icon path={ICONS.link} className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span className="truncate">{source.title || new URL(source.uri).hostname}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
      )}

       <footer className="w-full max-w-7xl mx-auto text-center text-gray-500 text-sm mt-auto pt-8 pb-4">
        Powered by Gemini & Google Maps
      </footer>
    </div>
  );
};

export default App;
