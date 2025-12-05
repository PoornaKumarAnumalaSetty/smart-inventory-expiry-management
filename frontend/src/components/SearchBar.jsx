import { useState, useEffect } from 'react';
import { Search, X, Filter } from 'lucide-react';

export default function SearchBar({ onSearch, placeholder = 'Search items...', filters = [] }) {
    const [query, setQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [activeFilters, setActiveFilters] = useState({});

    useEffect(() => {
        const debounce = setTimeout(() => {
            onSearch(query, activeFilters);
        }, 300);

        return () => clearTimeout(debounce);
    }, [query, activeFilters, onSearch]);

    const handleFilterChange = (filterKey, value) => {
        setActiveFilters(prev => ({
            ...prev,
            [filterKey]: value
        }));
    };

    const clearFilters = () => {
        setActiveFilters({});
        setQuery('');
    };

    const hasActiveFilters = Object.values(activeFilters).some(v => v);

    return (
        <div className="search-container">
            <div className="search-bar">
                <Search size={20} className="search-icon" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    className="search-input"
                />
                {(query || hasActiveFilters) && (
                    <button onClick={clearFilters} className="clear-button">
                        <X size={18} />
                    </button>
                )}
                {filters.length > 0 && (
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`filter-button ${showFilters ? 'active' : ''}`}
                    >
                        <Filter size={18} />
                        {hasActiveFilters && <span className="filter-badge"></span>}
                    </button>
                )}
            </div>

            {showFilters && filters.length > 0 && (
                <div className="filters-panel">
                    {filters.map((filter) => (
                        <div key={filter.key} className="filter-item">
                            <label className="filter-label">{filter.label}</label>
                            {filter.type === 'select' ? (
                                <select
                                    value={activeFilters[filter.key] || ''}
                                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                    className="filter-select"
                                >
                                    <option value="">All</option>
                                    {filter.options.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            ) : filter.type === 'date' ? (
                                <input
                                    type="date"
                                    value={activeFilters[filter.key] || ''}
                                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                    className="filter-input"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={activeFilters[filter.key] || ''}
                                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                    placeholder={filter.placeholder}
                                    className="filter-input"
                                />
                            )}
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
        .search-container {
          margin-bottom: 24px;
        }

        .search-bar {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 12px 16px;
          gap: 12px;
          transition: all 0.2s;
        }

        .search-bar:focus-within {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .search-icon {
          color: rgba(255, 255, 255, 0.5);
          flex-shrink: 0;
        }

        .search-input {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: white;
          font-size: 16px;
        }

        .search-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        .clear-button,
        .filter-button {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.5);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          position: relative;
        }

        .clear-button:hover,
        .filter-button:hover {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.9);
        }

        .filter-button.active {
          background: rgba(99, 102, 241, 0.2);
          color: #6366f1;
        }

        .filter-badge {
          position: absolute;
          top: 2px;
          right: 2px;
          width: 6px;
          height: 6px;
          background: #ef4444;
          border-radius: 50%;
        }

        .filters-panel {
          margin-top: 12px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .filter-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .filter-label {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
        }

        .filter-select,
        .filter-input {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 8px 12px;
          color: white;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
        }

        .filter-select:focus,
        .filter-input:focus {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(99, 102, 241, 0.5);
        }

        .filter-select option {
          background: #1f2937;
          color: white;
        }
      `}</style>
        </div>
    );
}
