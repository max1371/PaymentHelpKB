import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '@/lib/api';
import {
  Search as SearchIcon, FileText, Building2, Tag, File, ArrowRight
} from 'lucide-react';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  const { data: results, isLoading, isError } = useQuery({
    queryKey: ['search', searchTerm],
    queryFn: () => searchApi.search(searchTerm).then(r => r.data),
    enabled: searchTerm.length >= 2,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setSearchTerm(query.trim());
      setSearchParams({ q: query.trim() });
    }
  };

  const typeIcons: Record<string, any> = {
    policy: FileText,
    merchant: Building2,
    category: Tag,
    template: File,
  };

  const typeColors: Record<string, string> = {
    policy: 'bg-violet-50 text-violet-600',
    merchant: 'bg-blue-50 text-blue-600',
    category: 'bg-emerald-50 text-emerald-600',
    template: 'bg-amber-50 text-amber-600',
  };

  const allResults = [
    ...(results?.policies ?? []),
    ...(results?.merchants ?? []),
    ...(results?.categories ?? []),
    ...(results?.templates ?? []),
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Global Search</h1>
        <p className="text-muted-foreground mt-1">
          Search across policies, merchants, categories, and templates.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="animate-fade-in" style={{ animationDelay: '0.05s' }}>
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            id="global-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type at least 2 characters to search..."
            className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
            autoFocus
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Results */}
      {searchTerm.length < 2 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center animate-fade-in">
          <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground">Start Searching</h3>
          <p className="text-muted-foreground mt-2">Enter at least 2 characters to search across the knowledge base.</p>
        </div>
      ) : isLoading ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground mt-4">Searching...</p>
        </div>
      ) : allResults.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center animate-fade-in">
          <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground">No Results Found</h3>
          <p className="text-muted-foreground mt-2">Try a different search term.</p>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <p className="text-sm text-muted-foreground">
            Found <span className="font-semibold text-foreground">{results?.totalResults}</span> results for "{searchTerm}"
          </p>

          {/* Grouped Results */}
          {[
            { key: 'policies', label: 'Policies', items: results?.policies },
            { key: 'merchants', label: 'Merchants', items: results?.merchants },
            { key: 'categories', label: 'Categories', items: results?.categories },
            { key: 'templates', label: 'Templates', items: results?.templates },
          ].filter(g => g.items?.length > 0).map((group) => (
            <div key={group.key} className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-muted/30">
                <h3 className="text-sm font-semibold text-foreground">
                  {group.label} ({group.items.length})
                </h3>
              </div>
              <div className="divide-y divide-border">
                {group.items.map((item: any) => {
                  const Icon = typeIcons[item.type] ?? FileText;
                  return (
                    <div
                      key={`${item.type}-${item.id}`}
                      onClick={() => {
                        if (item.type === 'merchant') navigate(`/merchants/${item.id}`);
                        if (item.type === 'category') navigate(`/knowledge-base/${item.id}`);
                      }}
                      className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${typeColors[item.type]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.title || item.businessName || item.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.summary || item.description || item.email || ''}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
