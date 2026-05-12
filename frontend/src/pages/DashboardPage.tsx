import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { dashboardApi, merchantsApi } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import {
  Users, FileText, AlertTriangle, Building2, ShieldCheck,
  TrendingUp, Clock, ArrowUpRight
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => dashboardApi.getMetrics().then(r => r.data),
  });

  const { data: activity, isLoading: activityLoading } = useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: () => dashboardApi.getActivity().then(r => r.data),
  });

  const { data: pendingMerchants = [] } = useQuery({
    queryKey: ['merchants', '', 'pending'],
    queryFn: () => merchantsApi.list({ status: 'pending' }).then(r => r.data),
  });

  const metricCards = [
    {
      label: 'Total Pre-qualify Merchants',
      value: metrics?.totalMerchants ?? 0,
      icon: Building2,
      color: 'from-indigo-500 to-purple-600',
      shadow: 'shadow-indigo-500/40',
      breakdown: metrics?.merchantsByCategory,
    },
    {
      label: 'Pending Reviews',
      value: metrics?.pendingReviews ?? 0,
      icon: Clock,
      color: 'from-pink-500 to-rose-600',
      shadow: 'shadow-pink-500/40',
    },
    {
      label: 'Industries Covered',
      value: metrics?.industriesCovered ?? 0,
      icon: ShieldCheck,
      color: 'from-cyan-400 to-blue-600',
      shadow: 'shadow-cyan-400/40',
    },
    {
      label: 'Active Policies',
      value: metrics?.totalPolicies ?? 0,
      icon: FileText,
      color: 'from-fuchsia-500 to-purple-600',
      shadow: 'shadow-fuchsia-500/40',
    },
    {
      label: 'Active Pre-qualify Merchants',
      value: metrics?.activeMerchants ?? 0,
      icon: TrendingUp,
      color: 'from-[#00e5ff] to-cyan-600',
      shadow: 'shadow-cyan-400/40',
    },
    {
      label: 'High Risk Pre-qualify Merchants',
      value: metrics?.highRiskMerchants ?? 0,
      icon: AlertTriangle,
      color: 'from-[#ff2a55] to-rose-600',
      shadow: 'shadow-rose-500/40',
    },
  ];

  const actionIcons: Record<string, string> = {
    created: '🆕',
    updated: '✏️',
    approved: '✅',
    rejected: '❌',
    archived: '📦',
    uploaded: '📎',
    requires_update: '🔄',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.fullName?.split(' ')[0]}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's your compliance overview for today.
        </p>
      </div>

      {pendingMerchants.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg animate-fade-in shadow-sm">
          <div className="flex items-start">
            <div className="flex-shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-amber-800">
                Action Required: Incomplete Pre-qualify Merchants
              </h3>
              <div className="mt-2 text-sm text-amber-700">
                <p>You have {pendingMerchants.length} pre-qualify merchant(s) with incomplete checklists or pending reviews.</p>
                <ul className="list-disc list-inside mt-1 ml-1 space-y-1 opacity-80">
                  {pendingMerchants.slice(0, 3).map((m: any) => (
                    <li key={m.id}>
                      <Link to={`/merchants/${m.id}`} className="hover:underline font-medium text-amber-800">
                        {m.businessName}
                      </Link> ({m.contactName})
                    </li>
                  ))}
                  {pendingMerchants.length > 3 && (
                    <li>...and {pendingMerchants.length - 3} more</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metricCards.map((card, i) => (
          <div
            key={card.label}
            className={`relative overflow-hidden rounded-xl glass-dark border border-white/5 p-5 hover:neon-border hover:neon-glow transition-all duration-300 group animate-fade-in`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">{card.label}</p>
                <p className="text-4xl font-bold mt-2 text-white neon-text">
                  {metricsLoading ? (
                    <span className="inline-block w-16 h-8 rounded bg-muted animate-shimmer" />
                  ) : (
                    card.value
                  )}
                </p>
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg ${card.shadow} group-hover:scale-110 transition-transform duration-300`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>

            {card.breakdown && card.breakdown.length > 0 && (
              <div className="mt-4 pt-3 border-t border-border/50 relative z-10">
                <p className="text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-wider">Breakdown by Category</p>
                <div className="space-y-1.5 max-h-[100px] overflow-y-auto pr-1">
                  {card.breakdown.map((cat: any) => (
                    <div key={cat.name} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground truncate mr-2">{cat.name}</span>
                      <span className="font-semibold text-foreground bg-muted/50 px-1.5 py-0.5 rounded">{cat.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Decorative gradient */}
            <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${card.color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`} />
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
            Last 20 actions
          </span>
        </div>

        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {activityLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading activity...</div>
          ) : activity?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No recent activity</div>
          ) : (
            <div className="divide-y divide-border">
              {activity?.map((item: any, i: number) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/50 transition-colors animate-fade-in"
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  <span className="text-lg" role="img">
                    {actionIcons[item.action] ?? '📋'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{item.details}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.entityType.replace('_', ' ')} • {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
