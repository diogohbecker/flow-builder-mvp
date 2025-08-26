import React, { useState } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { Flow, ProductType, Country } from '../../types/flow';
import { Plus, Search, MoreVertical, Copy, Trash2, Eye, Edit3, Database, CreditCard, Wallet, PiggyBank, Zap, MapPin } from 'lucide-react';
import CreateFlowModal from './CreateFlowModal';
import PersistenceManager from './PersistenceManager';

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

const FlowList: React.FC = () => {
  const { 
    flows, 
    selectedFlow, 
    selectFlow, 
    duplicateFlow, 
    deleteFlow,
    setPreviewMode 
  } = useFlowBuilderStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterProduct, setFilterProduct] = useState<ProductType | 'all'>('all');
  const [filterCountry, setFilterCountry] = useState<Country | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [showPersistenceManager, setShowPersistenceManager] = useState(false);

  // Filter flows based on search and filters
  const filteredFlows = flows.filter(flow => {
    const matchesSearch = flow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         flow.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProduct = filterProduct === 'all' || flow.productType === filterProduct;
    const matchesCountry = filterCountry === 'all' || flow.country === filterCountry;
    
    return matchesSearch && matchesProduct && matchesCountry;
  });

  const handleFlowSelect = (flow: Flow) => {
    selectFlow(flow);
    setPreviewMode(false);
  };

  const handlePreviewFlow = (flow: Flow) => {
    selectFlow(flow);
    setPreviewMode(true);
  };

  const handleDuplicateFlow = (flow: Flow) => {
    duplicateFlow(flow.id);
    setShowDropdown(null);
  };

  const handleDeleteFlow = (flow: Flow) => {
    if (window.confirm(`Are you sure you want to delete "${flow.name}"? This action cannot be undone.`)) {
      deleteFlow(flow.id);
      setShowDropdown(null);
    }
  };



  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Flows</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowPersistenceManager(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Persistence Manager"
            >
              <Database className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center space-x-1 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search flows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-nubank-purple focus:border-nubank-purple"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-2">
          <select
            value={filterProduct}
            onChange={(e) => setFilterProduct(e.target.value as ProductType | 'all')}
            className={`flex-1 text-sm border rounded-lg px-2 py-1.5 transition-colors ${
              filterProduct !== 'all'
                ? 'border-nubank-purple bg-nubank-purple/5 text-nubank-purple'
                : 'border-gray-300 hover:border-gray-400'
            } focus:ring-2 focus:ring-nubank-purple focus:border-nubank-purple`}
          >
            <option value="all">All Products</option>
            <option value="credit_card">💳 Credit Card</option>
            <option value="account">🏦 Account</option>
            <option value="loan">💰 Loan</option>
            <option value="crypto">₿ Crypto</option>
          </select>
          
          <select
            value={filterCountry}
            onChange={(e) => setFilterCountry(e.target.value as Country | 'all')}
            className={`flex-1 text-sm border rounded-lg px-2 py-1.5 transition-colors ${
              filterCountry !== 'all'
                ? 'border-nubank-purple bg-nubank-purple/5 text-nubank-purple'
                : 'border-gray-300 hover:border-gray-400'
            } focus:ring-2 focus:ring-nubank-purple focus:border-nubank-purple`}
          >
            <option value="all">All Countries</option>
            <option value="BR">🇧🇷 Brazil</option>
            <option value="CO">🇨🇴 Colombia</option>
            <option value="MX">🇲🇽 Mexico</option>
          </select>

          {/* Active Filters Counter */}
          {(filterProduct !== 'all' || filterCountry !== 'all') && (
            <div className="flex items-center space-x-2">
              <span className="px-2 py-1 text-xs bg-nubank-purple text-white rounded-full">
                {(filterProduct !== 'all' ? 1 : 0) + (filterCountry !== 'all' ? 1 : 0)} active
              </span>
              <button
                onClick={() => {
                  setFilterProduct('all');
                  setFilterCountry('all');
                }}
                className="text-xs text-nubank-purple hover:text-nubank-darkpurple font-medium"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Flow List */}
      <div className="flex-1 overflow-y-auto">
        {filteredFlows.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-gray-100">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="font-medium text-gray-600 mb-2">
              {searchQuery || filterProduct !== 'all' || filterCountry !== 'all' 
                ? 'No flows match your filters'
                : 'No flows created yet'
              }
            </p>
            <p className="text-sm text-gray-400 mb-4">
              {searchQuery || filterProduct !== 'all' || filterCountry !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first flow to get started'
              }
            </p>
            {searchQuery || filterProduct !== 'all' || filterCountry !== 'all' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterProduct('all');
                  setFilterCountry('all');
                }}
                className="text-nubank-purple hover:text-nubank-darkpurple text-sm font-medium"
              >
                Clear all filters
              </button>
            ) : (
              <button
                onClick={() => setShowCreateModal(true)}
                className="text-nubank-purple hover:text-nubank-darkpurple text-sm font-medium"
              >
                Create your first flow
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2 p-2">
            {filteredFlows.map((flow) => (
              <div
                key={flow.id}
                className={`relative group p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedFlow?.id === flow.id
                    ? 'border-nubank-purple bg-nubank-purple/5 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
                onClick={() => handleFlowSelect(flow)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900 text-sm truncate">
                        {flow.name}
                      </h3>
                      <div className={`w-2 h-2 rounded-full ${flow.isActive ? 'bg-green-400' : 'bg-gray-400'}`} />
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2 mb-3">
                      {flow.description}
                    </p>
                    
                    {/* Aesthetic Labels */}
                    <div className="flex items-center gap-2 mb-2">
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
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{flow.steps.length} steps</span>
                      <span>{flow.estimatedCompletionTime}min</span>
                    </div>
                  </div>

                  {/* Actions Menu */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDropdown(showDropdown === flow.id ? null : flow.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-500" />
                    </button>

                    {showDropdown === flow.id && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowDropdown(null)}
                        />
                        <div className="absolute right-0 top-8 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-40">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFlowSelect(flow);
                              setShowDropdown(null);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Edit3 className="w-4 h-4" />
                            <span>Edit</span>
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePreviewFlow(flow);
                              setShowDropdown(null);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Preview</span>
                          </button>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDuplicateFlow(flow);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Copy className="w-4 h-4" />
                            <span>Duplicate</span>
                          </button>
                          
                          <hr className="my-1" />
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFlow(flow);
                            }}
                            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Flow Modal */}
      {showCreateModal && (
        <CreateFlowModal onClose={() => setShowCreateModal(false)} />
      )}
      
      {/* Persistence Manager Modal */}
      {showPersistenceManager && (
        <PersistenceManager onClose={() => setShowPersistenceManager(false)} />
      )}
    </div>
  );
};

export default FlowList;
