import { useParams, useNavigate } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { merchantsApi } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import {
  ArrowLeft, Building2, Mail, Phone, Globe, Shield,
  CheckCircle2, XCircle, Clock, AlertTriangle, FileText, Trash2
} from 'lucide-react';

const statusIcons: Record<string, any> = {
  approved: CheckCircle2,
  rejected: XCircle,
  pending: Clock,
  requires_update: AlertTriangle,
};

const statusBg: Record<string, string> = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  requires_update: 'bg-orange-50 text-orange-700 border-orange-200',
};

export default function MerchantDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin, isCompliance } = useAuth();
  const canReview = isAdmin || isCompliance;

  const { data: merchant, isLoading } = useQuery({
    queryKey: ['merchant', id],
    queryFn: () => merchantsApi.get(Number(id)).then(r => r.data),
    enabled: !!id,
  });

  const reviewMutation = useMutation({
    mutationFn: ({ policyId, status, reviewNotes }: any) =>
      merchantsApi.reviewPolicy(Number(id), policyId, { status, reviewNotes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchant', id] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (pin: string) => merchantsApi.delete(Number(id), pin),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] });
      navigate('/merchants');
    },
    onError: (error: any) => {
      alert(error.response?.data?.error || 'Failed to delete pre-qualify merchant');
    }
  });

  const handleDelete = () => {
    const pin = prompt('Enter Admin PIN to delete this pre-qualify merchant:');
    if (pin) {
      if (confirm('Are you absolutely sure you want to delete this merchant and all its data? This cannot be undone.')) {
        deleteMutation.mutate(pin);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
        <p className="text-muted-foreground mt-4">Loading pre-qualify merchant details...</p>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="p-12 text-center">
        <p className="text-muted-foreground">Pre-qualify merchant not found</p>
      </div>
    );
  }

  const approved = merchant.policyAssignments?.filter((p: any) => p.status === 'approved').length ?? 0;
  const total = merchant.policyAssignments?.length ?? 0;
  const compliancePercent = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate('/merchants')}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Pre-qualify Merchants
        </button>
        {isAdmin && (
          <button
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        )}
      </div>

      {/* Header Card */}
      <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">{merchant.businessName}</h1>
              <p className="text-sm text-muted-foreground mt-1">{merchant.categoryName}</p>
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span className={`inline-flex text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border
                  ${merchant.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    merchant.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    merchant.status === 'suspended' ? 'bg-red-50 text-red-700 border-red-200' :
                    'bg-slate-100 text-slate-600 border-slate-200'}`}
                >
                  {merchant.status}
                </span>
                <span className={`inline-flex text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full
                  ${merchant.riskLevel === 'critical' ? 'bg-red-50 text-red-700' :
                    merchant.riskLevel === 'high' ? 'bg-orange-50 text-orange-700' :
                    merchant.riskLevel === 'medium' ? 'bg-amber-50 text-amber-700' :
                    'bg-emerald-50 text-emerald-700'}`}
                >
                  {merchant.riskLevel} risk
                </span>
              </div>
            </div>
          </div>

          {/* Compliance Score */}
          <div className="bg-muted/50 rounded-xl p-4 text-center min-w-[140px]">
            <div className="relative w-16 h-16 mx-auto">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-border" />
                <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4"
                  strokeDasharray={`${compliancePercent * 1.76} 176`}
                  className={compliancePercent >= 80 ? 'text-emerald-500' : compliancePercent >= 50 ? 'text-amber-500' : 'text-red-500'}
                  strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground">
                {compliancePercent}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-medium">Compliance</p>
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground">{merchant.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground">{merchant.phone || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <span className="text-foreground truncate">{merchant.website || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Policy Assignments */}
      <div className="bg-card rounded-xl border border-border overflow-hidden animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">Policy Compliance Status</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full ml-auto">
            {approved}/{total} approved
          </span>
        </div>

        {merchant.policyAssignments?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No policies assigned to this pre-qualify merchant.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {merchant.policyAssignments?.map((mp: any) => {
              const StatusIcon = statusIcons[mp.status] ?? Clock;
              return (
                <div key={mp.id} className="px-6 py-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <StatusIcon className={`w-5 h-5 shrink-0 ${
                      mp.status === 'approved' ? 'text-emerald-500' :
                      mp.status === 'rejected' ? 'text-red-500' :
                      mp.status === 'pending' ? 'text-amber-500' :
                      'text-orange-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{mp.policy?.title ?? 'Unknown Policy'}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {mp.policy?.summary ?? ''}
                      </p>
                      {mp.reviewNotes && (
                        <p className="text-xs text-muted-foreground mt-1 italic">
                          Review notes: {mp.reviewNotes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${statusBg[mp.status] ?? ''}`}>
                        {mp.status.replace('_', ' ')}
                      </span>
                      {canReview && mp.status === 'pending' && (
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => reviewMutation.mutate({ policyId: mp.policyId, status: 'approved' })}
                            className="p-1.5 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => reviewMutation.mutate({ policyId: mp.policyId, status: 'rejected' })}
                            className="p-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            title="Reject"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
