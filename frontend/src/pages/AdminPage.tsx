import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { policiesApi, categoriesApi, usersApi } from '@/lib/api';
import {
  Plus, FileText, X, ChevronRight, History, Settings, Pencil, Archive,
  Webhook, Bot, Key, Server, Plug, CheckCircle2, AlertCircle, Eye, EyeOff, Users, Check, Ban, Trash2
} from 'lucide-react';

export default function AdminPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'policies' | 'integrations' | 'agents' | 'users'>('policies');
  
  // Policies State
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<any>(null);
  const [viewVersions, setViewVersions] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    categoryId: '', title: '', content: '', summary: '', severity: 'medium', changeNotes: '',
  });

  // Users State
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userFormData, setUserFormData] = useState({
    email: '', fullName: '', role: 'sales', isActive: true,
  });

  // Integrations State
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('openrouter_key');
    if (savedKey) setOpenRouterKey(savedKey);
  }, []);

  const handleSaveApi = () => {
    localStorage.setItem('openrouter_key', openRouterKey);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const { data: policies = [], isLoading } = useQuery({
    queryKey: ['all-policies'],
    queryFn: () => policiesApi.list().then(r => r.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then(r => r.data),
  });

  const { data: versions = [] } = useQuery({
    queryKey: ['policy-versions', viewVersions],
    queryFn: () => policiesApi.getVersions(viewVersions!).then(r => r.data),
    enabled: !!viewVersions,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => policiesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-policies'] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: any) => policiesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-policies'] });
      resetForm();
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: number) => policiesApi.archive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['all-policies'] }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingPolicy(null);
    setFormData({ categoryId: '', title: '', content: '', summary: '', severity: 'medium', changeNotes: '' });
  };

  const startEdit = (policy: any) => {
    setEditingPolicy(policy);
    setShowForm(true);
    setFormData({
      categoryId: String(policy.categoryId),
      title: policy.title,
      content: policy.content,
      summary: policy.summary || '',
      severity: policy.severity,
      changeNotes: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPolicy) {
      updateMutation.mutate({
        id: editingPolicy.id,
        data: { ...formData, categoryId: Number(formData.categoryId) },
      });
    } else {
      createMutation.mutate({ ...formData, categoryId: Number(formData.categoryId) });
    }
  };

  const { data: usersData = [], isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => usersApi.list().then(r => r.data),
    enabled: activeTab === 'users',
  });

  const createUserMutation = useMutation({
    mutationFn: (data: any) => usersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      resetUserForm();
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: any) => usersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      resetUserForm();
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || 'Failed to delete user');
    }
  });

  const resetUserForm = () => {
    setShowUserForm(false);
    setEditingUser(null);
    setUserFormData({ email: '', fullName: '', role: 'sales', isActive: true });
  };

  const startEditUser = (user: any) => {
    setEditingUser(user);
    setShowUserForm(true);
    setUserFormData({
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
    });
  };

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUserMutation.mutate({
        id: editingUser.id,
        data: userFormData,
      });
    } else {
      createUserMutation.mutate(userFormData);
    }
  };

  const getCategoryName = (id: number) =>
    categories.find((c: any) => c.id === id)?.name ?? 'Unknown';

  const tabs = [
    { id: 'policies', label: 'Compliance Policies', icon: FileText },
    { id: 'users', label: 'User Manager', icon: Users },
    { id: 'integrations', label: 'API Integrations', icon: Webhook },
    { id: 'agents', label: 'AI Agents', icon: Bot },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Settings & Administration
        </h1>
        <p className="text-muted-foreground mt-1">Configure compliance rules, APIs, and AI agent permissions.</p>
      </div>

      {/* Modern Tabs */}
      <div className="flex space-x-1 bg-muted/50 p-1.5 rounded-xl border border-border w-fit animate-fade-in" style={{ animationDelay: '0.05s' }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                isActive 
                  ? 'bg-card text-primary shadow-sm shadow-black/5' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-white font-medium text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
              >
                <Plus className="w-4 h-4" />
                New Policy
              </button>
            </div>

            {/* Policy Form */}
            {showForm && (
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">
                    {editingPolicy ? `Edit: ${editingPolicy.title}` : 'Create New Policy'}
                  </h3>
                  <button onClick={resetForm} className="text-muted-foreground hover:text-foreground">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">Category *</label>
                      <select value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required>
                        <option value="">Select category...</option>
                        {categories.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">Severity *</label>
                      <select value={formData.severity} onChange={e => setFormData({ ...formData, severity: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Title *</label>
                    <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Summary</label>
                    <input value={formData.summary} onChange={e => setFormData({ ...formData, summary: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Content *</label>
                    <textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })}
                      rows={8}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y" required />
                  </div>
                  {editingPolicy && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1">Change Notes</label>
                      <input value={formData.changeNotes} onChange={e => setFormData({ ...formData, changeNotes: e.target.value })}
                        placeholder="Describe what changed in this version..."
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                    </div>
                  )}
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={resetForm}
                      className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
                      className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-lg shadow-primary/20">
                      {editingPolicy ? 'Update Policy' : 'Create Policy'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Version History Modal */}
            {viewVersions && (
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <History className="w-5 h-5 text-primary" />
                    Version History
                  </h3>
                  <button onClick={() => setViewVersions(null)} className="text-muted-foreground hover:text-foreground">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {versions.map((v: any) => (
                    <div key={v.id} className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">Version {v.version}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(v.createdAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </span>
                      </div>
                      {v.changeNotes && (
                        <p className="text-xs text-muted-foreground mt-1">{v.changeNotes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies Table */}
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-border">
                <h3 className="font-semibold text-foreground">All Policies ({policies.length})</h3>
              </div>
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="divide-y divide-border">
                  {policies.map((policy: any) => (
                    <div key={policy.id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors group">
                      <FileText className="w-5 h-5 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{policy.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {getCategoryName(policy.categoryId)} • v{policy.currentVersion}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setViewVersions(policy.id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Version History"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => startEdit(policy)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { if (confirm('Archive this policy?')) archiveMutation.mutate(policy.id); }}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Archive"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={() => { resetUserForm(); setShowUserForm(true); }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#00e5ff] text-[#0f0f16] font-medium text-sm hover:bg-[#00cce6] transition-colors shadow-lg neon-glow"
              >
                <Plus className="w-4 h-4" />
                Add User
              </button>
            </div>

            {showUserForm && (
              <div className="glass-dark rounded-xl border border-white/5 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white">
                    {editingUser ? `Edit User: ${editingUser.fullName}` : 'Create New User'}
                  </h3>
                  <button onClick={resetUserForm} className="text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleUserSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Full Name *</label>
                      <input value={userFormData.fullName} onChange={e => setUserFormData({ ...userFormData, fullName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-white/10 bg-[#0f0f16] text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#00e5ff]" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Email *</label>
                      <input type="email" value={userFormData.email} onChange={e => setUserFormData({ ...userFormData, email: e.target.value })} disabled={!!editingUser}
                        className="w-full px-3 py-2 rounded-lg border border-white/10 bg-[#0f0f16] text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#00e5ff] disabled:opacity-50" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Role *</label>
                      <select value={userFormData.role} onChange={e => setUserFormData({ ...userFormData, role: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-white/10 bg-[#0f0f16] text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#00e5ff]" required>
                        <option value="sales">Sales</option>
                        <option value="compliance">Compliance</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    {editingUser && (
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                        <label className="flex items-center gap-2 mt-2">
                          <input type="checkbox" checked={userFormData.isActive} onChange={e => setUserFormData({ ...userFormData, isActive: e.target.checked })}
                            className="w-4 h-4 rounded bg-[#0f0f16] border-white/10 text-[#00e5ff] focus:ring-[#00e5ff]" />
                          <span className="text-sm text-slate-300">Active</span>
                        </label>
                      </div>
                    )}
                  </div>
                  {!editingUser && (
                    <p className="text-xs text-slate-400 mt-2">Note: New users are created with a default password ("changeme123").</p>
                  )}
                  <div className="flex justify-end gap-3 mt-4">
                    <button type="button" onClick={resetUserForm}
                      className="px-4 py-2 rounded-lg border border-white/10 text-sm font-medium text-slate-300 hover:bg-white/5 transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={createUserMutation.isPending || updateUserMutation.isPending}
                      className="px-4 py-2 rounded-lg bg-[#00e5ff] text-[#0f0f16] text-sm font-bold hover:bg-[#00cce6] transition-colors disabled:opacity-50 shadow-lg neon-glow">
                      {editingUser ? 'Update User' : 'Create User'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="glass-dark rounded-xl border border-white/5 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-white/5">
                <h3 className="font-semibold text-white">All Users ({usersData.length})</h3>
              </div>
              {usersLoading ? (
                <div className="p-8 text-center text-slate-400">Loading...</div>
              ) : (
                <div className="divide-y divide-white/5">
                  {usersData.map((u: any) => (
                    <div key={u.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#1a1a2e] neon-border-pink neon-glow-pink flex items-center justify-center text-white text-sm font-bold">
                          {u.fullName?.charAt(0) ?? '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{u.fullName}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin' ? 'bg-[#ff2a55]/20 text-[#ff2a55] border border-[#ff2a55]/30' : 
                          u.role === 'compliance' ? 'bg-[#00e5ff]/20 text-[#00e5ff] border border-[#00e5ff]/30' :
                          'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                        }`}>
                          {u.role}
                        </span>
                        <div className="flex items-center justify-center w-16">
                          {u.isActive ? (
                            <span className="text-[#00e5ff] flex items-center gap-1 text-xs"><Check className="w-3 h-3"/> Active</span>
                          ) : (
                            <span className="text-[#ff2a55] flex items-center gap-1 text-xs"><Ban className="w-3 h-3"/> Inactive</span>
                          )}
                        </div>
                        <button
                          onClick={() => startEditUser(u)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100"
                          title="Edit User"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { if (confirm('Are you sure you want to delete this user?')) deleteUserMutation.mutate(u.id); }}
                          className="p-1.5 rounded-md text-slate-400 hover:text-[#ff2a55] hover:bg-[#ff2a55]/10 transition-colors opacity-0 group-hover:opacity-100"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Integrations Tab */}
        {activeTab === 'integrations' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card rounded-xl border border-border p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-[0.03] text-primary group-hover:scale-110 transition-transform duration-500">
                <Server className="w-48 h-48" />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 border border-violet-500/20">
                  <Webhook className="w-6 h-6 text-violet-500" />
                </div>
                <h3 className="text-lg font-bold text-foreground">OpenRouter API</h3>
                <p className="text-sm text-muted-foreground mt-2 mb-6">
                  Connect your OpenRouter account to enable AI agents across the platform to provide intelligent compliance advice and policy summarization.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">API Key</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Key className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <input
                        type={showKey ? "text" : "password"}
                        value={openRouterKey}
                        onChange={(e) => setOpenRouterKey(e.target.value)}
                        placeholder="sk-or-v1-..."
                        className="block w-full pl-10 pr-10 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground"
                      >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${openRouterKey ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                      <span className="text-xs font-medium text-muted-foreground">
                        {openRouterKey ? 'API Connected' : 'Not Connected'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {isSaved && (
                        <span className="text-xs font-medium text-emerald-500 flex items-center gap-1 animate-fade-in">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Saved
                        </span>
                      )}
                      <button
                        onClick={handleSaveApi}
                        className="px-4 py-2 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors shadow-lg shadow-foreground/10"
                      >
                        Save Key
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Placeholder for future integrations */}
            <div className="bg-card rounded-xl border border-dashed border-border p-6 flex flex-col items-center justify-center text-center opacity-70">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                <Plug className="w-5 h-5 text-muted-foreground" />
              </div>
              <h4 className="text-sm font-semibold text-foreground">More Integrations Coming Soon</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                Slack notifications, CRM syncing, and more API endpoints are on the roadmap.
              </p>
            </div>
          </div>
        )}

        {/* AI Agents Tab */}
        {activeTab === 'agents' && (
          <div className="bg-card rounded-xl border border-border p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-500/20">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-foreground">AI Compliance Agents</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              Once your OpenRouter API is configured, AI agents will appear here. You can assign them to automatically review policies or answer compliance questions for merchants.
            </p>
            {!openRouterKey && (
              <button
                onClick={() => setActiveTab('integrations')}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary/10 text-primary font-medium text-sm hover:bg-primary/20 transition-colors"
              >
                <Key className="w-4 h-4" />
                Configure API Key First
              </button>
            )}
            {openRouterKey && (
              <div className="mt-8 p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 max-w-sm mx-auto text-left">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">Agent Status: Ready</span>
                </div>
                <p className="text-xs text-muted-foreground">The AI engine is connected. Agent creation interface will be enabled in the next update.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
