import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { merchantsApi, categoriesApi } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import {
  Search, Plus, Building2, ChevronRight, Filter, X,
  AlertTriangle, Clock, CheckCircle2, XCircle, ListChecks
} from 'lucide-react';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  suspended: 'bg-red-50 text-red-700 border-red-200',
  terminated: 'bg-slate-100 text-slate-600 border-slate-200',
};

const riskColors: Record<string, string> = {
  low: 'bg-emerald-50 text-emerald-700',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-orange-50 text-orange-700',
  critical: 'bg-red-50 text-red-700',
};

export default function MerchantsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAdmin, isSales } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '', contactName: '', email: '', phone: '', website: '',
    categoryId: '', riskLevel: 'medium', notes: '',
  });
  const [checklistIds, setChecklistIds] = useState<Set<string | number>>(new Set());
  const [checklistNotes, setChecklistNotes] = useState<Record<string, string>>({});

  const { data: merchants = [], isLoading } = useQuery({
    queryKey: ['merchants', search, statusFilter],
    queryFn: () => merchantsApi.list({
      search: search || undefined,
      status: statusFilter || undefined,
    }).then(r => r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then(r => r.data),
  });

  const { data: categoryDetail } = useQuery({
    queryKey: ['category-detail', formData.categoryId],
    queryFn: () => categoriesApi.getDetail(Number(formData.categoryId)).then(r => r.data),
    enabled: !!formData.categoryId,
  });

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, categoryId: e.target.value });
    setChecklistIds(new Set());
    setChecklistNotes({});
  };

  const toggleChecklist = (id: string | number) => {
    const newSet = new Set(checklistIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setChecklistIds(newSet);
  };

  const websiteChecklistItems = [
    { id: 'web-1', title: 'Privacy Policy', description: 'Clear and visible Privacy Policy on the website', isRequired: true },
    { id: 'web-2', title: 'Terms & Conditions', description: 'Terms of service clearly defined and accessible', isRequired: true },
    { id: 'web-3', title: 'Contact Information', description: 'Business phone and email/address clearly visible', isRequired: true },
    { id: 'web-4', title: 'Refund/Return Policy', description: 'Clear procedures for refunds/returns on the website', isRequired: true },
    { id: 'web-5', title: 'Secure Checkout/SSL', description: 'Valid SSL certificate (HTTPS) on all pages', isRequired: true },
  ];

  const baseChecklist = categoryDetail?.checklist || [];
  const hasWebsite = formData.website.trim().length > 0;
  const combinedChecklist = hasWebsite 
    ? [...baseChecklist, ...websiteChecklistItems]
    : baseChecklist;

  const requiredChecklistCount = combinedChecklist.filter((i: any) => i.isRequired).length;
  const fulfilledRequiredCount = combinedChecklist.filter((i: any) => i.isRequired && checklistIds.has(i.id)).length;
  const isChecklistValid = requiredChecklistCount === 0 ? true : fulfilledRequiredCount === requiredChecklistCount;

  const createMutation = useMutation({
    mutationFn: (data: any) => merchantsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      setShowAddForm(false);
      setFormData({ businessName: '', contactName: '', email: '', phone: '', website: '', categoryId: '', riskLevel: 'medium', notes: '' });
      setChecklistIds(new Set());
      setChecklistNotes({});
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    let finalNotes = formData.notes;
    const checklistNotesArr = Object.entries(checklistNotes)
      .filter(([_, note]) => note.trim() !== '')
      .map(([id, note]) => {
        const itemTitle = combinedChecklist.find((i: any) => String(i.id) === id)?.title ?? 'Checklist Item';
        return `${itemTitle}: ${note}`;
      });

    if (checklistNotesArr.length > 0) {
      finalNotes = finalNotes ? `${finalNotes}\n\nChecklist Info:\n${checklistNotesArr.join('\n')}` : `Checklist Info:\n${checklistNotesArr.join('\n')}`;
    }

    createMutation.mutate({
      ...formData,
      notes: finalNotes,
      categoryId: Number(formData.categoryId),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pre-qualify Merchants</h1>
          <p className="text-muted-foreground mt-1">Manage merchant accounts and compliance status.</p>
        </div>
        {(isAdmin || isSales) && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            Add Pre-qualify Merchant
          </button>
        )}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">New Pre-qualify Merchant</h3>
            <button onClick={() => setShowAddForm(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Business Name *</label>
              <input value={formData.businessName} onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Contact Name *</label>
              <input value={formData.contactName} onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Email *</label>
              <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Phone</label>
              <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Industry Category *</label>
              <select value={formData.categoryId} onChange={handleCategoryChange}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required>
                <option value="">Select category...</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Risk Level</label>
              <select value={formData.riskLevel} onChange={e => setFormData({ ...formData, riskLevel: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">Website</label>
              <input value={formData.website} onChange={e => setFormData({ ...formData, website: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            {combinedChecklist.length > 0 && (
              <div className="md:col-span-2 mt-2 p-5 rounded-xl border border-primary/20 bg-primary/5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
                    <ListChecks className="w-5 h-5" /> Pre-approval Checklist
                  </h4>
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                    {fulfilledRequiredCount} / {requiredChecklistCount} Required
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  Please verify the following compliance requirements for this industry before adding the pre-qualify merchant:
                </p>
                <div className="space-y-3">
                  {combinedChecklist.map((item: any) => (
                    <label key={item.id} className="flex items-start gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                        <input
                          type="checkbox"
                          checked={checklistIds.has(item.id)}
                          onChange={() => toggleChecklist(item.id)}
                          className="peer sr-only"
                        />
                        <div className="w-5 h-5 rounded border border-border bg-card group-hover:border-primary peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center shadow-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-medium text-foreground select-none">
                          {item.title}
                        </span>
                        {item.isRequired && (
                          <span className="ml-2 text-[10px] text-red-500 font-bold uppercase tracking-wider bg-red-500/10 px-1.5 py-0.5 rounded">
                            Required
                          </span>
                        )}
                        <p className="text-xs text-muted-foreground mt-1 select-none">
                          {item.description}
                        </p>
                        {checklistIds.has(item.id) && (
                          <div className="mt-2" onClick={(e) => e.stopPropagation() /* Prevent label click from toggling checkbox */}>
                            <input
                              type="text"
                              placeholder="Add extra info (e.g., license number, state, notes)"
                              value={checklistNotes[item.id] || ''}
                              onChange={(e) => setChecklistNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                              className="w-full px-2 py-1.5 rounded-md border border-border bg-background/50 text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary/50"
                            />
                          </div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="md:col-span-2 mt-4 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-500 font-medium">
                <p>Warning: Always double-check all information before submitting to banks. <strong>{user?.fullName}</strong>, you are responsible for any mistakes.</p>
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button type="button" onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={createMutation.isPending}
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20">
                {createMutation.isPending ? 'Creating...' : 'Create Pre-qualify Merchant'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            id="merchant-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchants by name, contact, or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {['', 'active', 'pending', 'suspended'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                ${statusFilter === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Merchant List */}
      <div className="bg-card rounded-xl border border-border overflow-hidden animate-fade-in" style={{ animationDelay: '0.15s' }}>
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading pre-qualify merchants...</div>
        ) : merchants.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No pre-qualify merchants found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">Merchant</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3 hidden md:table-cell">Industry</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Risk</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {merchants.map((m: any, i: number) => (
                  <tr
                    key={m.id}
                    onClick={() => navigate(`/merchants/${m.id}`)}
                    className="hover:bg-muted/30 cursor-pointer transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 0.02}s` }}
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-foreground">{m.businessName}</p>
                      <p className="text-xs text-muted-foreground">{m.contactName} • {m.email}</p>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-sm text-muted-foreground">{m.categoryName}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${statusColors[m.status] ?? ''}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span className={`inline-flex items-center text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${riskColors[m.riskLevel] ?? ''}`}>
                        {m.riskLevel}
                      </span>
                    </td>
                    <td className="px-3">
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
