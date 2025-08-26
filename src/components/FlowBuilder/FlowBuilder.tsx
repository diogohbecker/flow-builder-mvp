import React, { useEffect, useState, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { useUserPreferences } from '../../hooks/useUserPreferences';

import FlowEditor from './FlowEditor';
import FlowPreview from './FlowPreview';
import CreateFlowModal from './CreateFlowModal';

import { 
  Plus, 
  Filter,
  Search,
  MoreHorizontal,
  Settings,
  CreditCard,
  Wallet,
  PiggyBank,
  Zap,
  MapPin
} from 'lucide-react';
import { ProductType, Country } from '../../types/flow';

// Country configurations with flags and labels
const countryConfig = {
  BR: { 
    label: 'Brazil', 
    flag: '🇧🇷', 
    bgColor: 'bg-green-100', 
    textColor: 'text-green-700',
    borderColor: 'border-green-200'
  },
  CO: { 
    label: 'Colombia', 
    flag: '🇨🇴', 
    bgColor: 'bg-yellow-100', 
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-200'
  },
  MX: { 
    label: 'Mexico', 
    flag: '🇲🇽', 
    bgColor: 'bg-red-100', 
    textColor: 'text-red-700',
    borderColor: 'border-red-200'
  }
};

// Product type configurations with icons and colors
const productTypeConfig = {
  credit_card: { 
    label: 'Credit Card', 
    icon: CreditCard, 
    bgColor: 'bg-blue-100', 
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200'
  },
  account: { 
    label: 'Account', 
    icon: Wallet, 
    bgColor: 'bg-purple-100', 
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200'
  },
  loan: { 
    label: 'Loan', 
    icon: PiggyBank, 
    bgColor: 'bg-orange-100', 
    textColor: 'text-orange-700',
    borderColor: 'border-orange-200'
  },
  crypto: { 
    label: 'Crypto', 
    icon: Zap, 
    bgColor: 'bg-indigo-100', 
    textColor: 'text-indigo-700',
    borderColor: 'border-indigo-200'
  }
};

const FlowBuilder: React.FC = () => {
  const { 
    selectedFlow, 
    previewMode, 
    loadFlows,
    error,
    flows,
    selectFlow
  } = useFlowBuilderStore();

  const { 
    preferences
  } = useUserPreferences();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeProductFilter, setActiveProductFilter] = useState<string>('all');
  const [activeCountryFilter, setActiveCountryFilter] = useState<string>('all');
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    loadFlows();
  }, [loadFlows]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);



  // Filter flows based on search term and filters
  const filteredFlows = flows.filter(flow => {
    const matchesSearch = flow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         flow.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         flow.productType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         flow.country.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProduct = activeProductFilter === 'all' || flow.productType === activeProductFilter;
    const matchesCountry = activeCountryFilter === 'all' || flow.country === activeCountryFilter;
    
    return matchesSearch && matchesProduct && matchesCountry;
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Full width container without container constraints */}

      
      {/* Sidebar */}
      <div className="border-r border-gray-200 bg-white flex flex-col w-full xs:w-88 lg:w-72 xl:w-80 relative">
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Flows
                </h2>
                <CreateFlowModal />
              </div>
              
              {/* Search */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search flows..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
                />
              </div>

              {/* Filters */}
              <div className="flex items-center space-x-2">
                <div className="relative" ref={filterRef}>
                  <button
                    onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                      activeProductFilter !== 'all' || activeCountryFilter !== 'all'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                    {(activeProductFilter !== 'all' || activeCountryFilter !== 'all') && (
                      <span className="ml-1 px-1.5 py-0.5 text-xs bg-blue-500 text-white rounded-full">
                        {(activeProductFilter !== 'all' ? 1 : 0) + (activeCountryFilter !== 'all' ? 1 : 0)}
                      </span>
                    )}
                  </button>
                  
                  {filterMenuOpen && (
                    <div className="absolute top-full left-0 mt-1 w-56 rounded-lg shadow-xl border border-gray-200 bg-white z-20">
                      <div className="p-3">
                        {/* Product Type Filter */}
                        <div className="mb-4">
                          <div className="text-xs font-medium mb-2 text-gray-500">
                            Product Type
                          </div>
                          <div className="space-y-1">
                            {[
                              { value: 'all', label: 'All Products' },
                              { value: 'credit_card', label: '💳 Credit Card' },
                              { value: 'account', label: '🏦 Account' },
                              { value: 'loan', label: '💰 Loan' },
                              { value: 'crypto', label: '₿ Crypto' }
                            ].map(option => (
                              <button
                                key={option.value}
                                onClick={() => {
                                  setActiveProductFilter(option.value);
                                  if (option.value === 'all') setFilterMenuOpen(false);
                                }}
                                className={`w-full text-left px-2 py-1.5 text-sm rounded transition-colors ${
                                  activeProductFilter === option.value
                                    ? 'bg-blue-100 text-blue-800 font-medium'
                                    : 'hover:bg-gray-100 text-gray-700'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Country Filter */}
                        <div className="mb-4">
                          <div className="text-xs font-medium mb-2 text-gray-500">
                            Country
                          </div>
                          <div className="space-y-1">
                            {[
                              { value: 'all', label: 'All Countries' },
                              { value: 'BR', label: '🇧🇷 Brazil' },
                              { value: 'CO', label: '🇨🇴 Colombia' },
                              { value: 'MX', label: '🇲🇽 Mexico' }
                            ].map(option => (
                              <button
                                key={option.value}
                                onClick={() => {
                                  setActiveCountryFilter(option.value);
                                  if (option.value === 'all') setFilterMenuOpen(false);
                                }}
                                className={`w-full text-left px-2 py-1.5 text-sm rounded transition-colors ${
                                  activeCountryFilter === option.value
                                    ? 'bg-blue-100 text-blue-800 font-medium'
                                    : 'hover:bg-gray-100 text-gray-700'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Clear Filters */}
                        {(activeProductFilter !== 'all' || activeCountryFilter !== 'all') && (
                          <div className="pt-2 border-t border-gray-200">
                            <button
                              onClick={() => {
                                setActiveProductFilter('all');
                                setActiveCountryFilter('all');
                                setFilterMenuOpen(false);
                              }}
                              className="w-full text-left px-2 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                            >
                              Clear All Filters
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <button className="p-1.5 rounded-lg transition-colors text-gray-500 hover:bg-gray-100">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Flow List */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                <div className="p-3 space-y-2">
                  {filteredFlows.map((flow) => (
                    <div
                      key={flow.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedFlow?.id === flow.id
                          ? 'border-blue-300 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => selectFlow(flow)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate text-gray-900">
                            {flow.name}
                          </h3>
                          <p className="text-sm mt-1 line-clamp-2 text-gray-500">
                            {flow.description}
                          </p>
                          
                          {/* Steps count and Aesthetic Labels */}
                          <div className="flex items-center gap-2 mt-3">
                            <span className="text-xs text-gray-400">{flow.steps.length} steps</span>
                            
                            {/* Country Label */}
                            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${
                              countryConfig[flow.country]?.bgColor
                            } ${
                              countryConfig[flow.country]?.textColor
                            } ${
                              countryConfig[flow.country]?.borderColor
                            }`}>
                              <span className="text-xs">{countryConfig[flow.country]?.flag}</span>
                              <span className="hidden sm:inline">{countryConfig[flow.country]?.label}</span>
                            </div>
                            
                            {/* Product Type Label */}
                            {(() => {
                              const ProductIcon = productTypeConfig[flow.productType]?.icon;
                              return (
                                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${
                                  productTypeConfig[flow.productType]?.bgColor
                                } ${
                                  productTypeConfig[flow.productType]?.textColor
                                } ${
                                  productTypeConfig[flow.productType]?.borderColor
                                }`}>
                                  {ProductIcon && <ProductIcon className="w-3 h-3" />}
                                  <span className="hidden sm:inline">{productTypeConfig[flow.productType]?.label}</span>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredFlows.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-gray-100">
                        <Plus className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="font-medium text-gray-600">
                        {searchTerm || activeProductFilter !== 'all' || activeCountryFilter !== 'all' 
                          ? 'No flows match your filters' 
                          : 'No flows yet'
                        }
                      </p>
                      <p className="text-sm mt-1 text-gray-400">
                        {searchTerm || activeProductFilter !== 'all' || activeCountryFilter !== 'all'
                          ? 'Try adjusting your search or filters' 
                          : 'Create your first flow to get started'
                        }
                      </p>
                      {(searchTerm || activeProductFilter !== 'all' || activeCountryFilter !== 'all') && (
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setActiveProductFilter('all');
                            setActiveCountryFilter('all');
                          }}
                          className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Clear all filters
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
        </div>
        

      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Main Header */}
        <div className="border-b border-gray-200 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">

              
              <div className="flex items-center space-x-3">
                <h1 className="text-lg lg:text-xl font-semibold truncate text-gray-900">
                  {selectedFlow ? selectedFlow.name : 'Flow Builder'}
                </h1>
                {selectedFlow && (
                  <span className="hidden xs:inline text-sm px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                    {selectedFlow.steps.length} steps
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2 lg:space-x-3">
              <button className="p-2 rounded-lg transition-colors text-gray-500 hover:bg-gray-100">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="border-l-4 border-red-400 bg-red-50 text-red-700 p-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route 
              path="/" 
              element={
                selectedFlow ? (
                  previewMode ? <FlowPreview /> : <FlowEditor />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center max-w-md mx-auto px-4">
                      <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 bg-gray-100">
                        <svg 
                          className="w-12 h-12 text-gray-400" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={1.5} 
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                          />
                        </svg>
                      </div>
                      
                      <h2 className="text-2xl font-bold mb-3 text-gray-900">
                        No Flow Selected
                      </h2>
                      
                      <p className="mb-8 leading-relaxed text-gray-600">
                        Select a flow from the sidebar to start editing, or create a new one to begin building your user experience flows.
                      </p>
                      
                      <div className="space-y-4">
                        <CreateFlowModal />
                        
                        <div className="text-sm text-gray-500">
                          <p>✨ Build flows visually with our drag-and-drop editor</p>
                          <p>🎯 Target different products and countries</p>
                          <p>📱 Preview on mobile and desktop</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              } 
            />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default FlowBuilder;
