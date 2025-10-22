import React from 'react';
import type { SearchResult } from '../types';

interface ResultsTableProps {
  results: SearchResult[];
}

const ResultsTable: React.FC<ResultsTableProps> = ({ results }) => {
  if (!results || results.length === 0) {
    return (
        <div className="flex items-center justify-center h-full text-gray-500 p-4 text-center">
            <p>Enter addresses on the left and click "Lookup Counties" to see results.</p>
        </div>
    );
  }

  return (
    <div className="w-full animate-fade-in overflow-auto">
      <table className="min-w-full divide-y divide-gray-700">
        <thead className="bg-gray-800/50 sticky top-0 backdrop-blur-sm">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">#</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Original Address</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Validated Address</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">County</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">ZIP Code</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="bg-gray-800 divide-y divide-gray-700">
          {results.map((result, index) => (
            <tr key={index} className="hover:bg-gray-700/50 transition-colors duration-200">
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400">{index + 1}</td>
              <td className="px-4 py-4 whitespace-normal text-sm font-medium text-blue-400 max-w-xs break-words">{result.originalAddress}</td>
              {result.addressInfo ? (
                <>
                  <td className="px-4 py-4 whitespace-normal text-sm text-white max-w-xs break-words">
                    {`${result.addressInfo.streetAddress}, ${result.addressInfo.city}, ${result.addressInfo.state}`}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-white">{result.addressInfo.county}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-white">{result.addressInfo.zipCode}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-900/50 text-green-300">
                      Validated
                    </span>
                  </td>
                </>
              ) : (
                <>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 italic">N/A</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 italic">N/A</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 italic">N/A</td>
                  <td className="px-4 py-4 whitespace-normal text-sm text-yellow-400 max-w-xs break-words">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-900/50 text-yellow-300">
                        {result.error || 'Invalid'}
                    </span>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// The component is renamed, but the filename is kept to satisfy the update requirement.
// For best practice, this file should be renamed to 'ResultsTable.tsx'.
export default ResultsTable;
