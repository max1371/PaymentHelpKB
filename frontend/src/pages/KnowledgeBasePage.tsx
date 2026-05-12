import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api';
import {
  CheckCircle2, Circle, FileText, Download, ChevronRight,
  AlertTriangle, Info, BookOpen
} from 'lucide-react';

const severityStyles: Record<string, string> = {
  critical: 'badge-critical',
  high: 'badge-high',
  medium: 'badge-medium',
  low: 'badge-low',
};

export default function KnowledgeBasePage() {
  const { categoryId } = useParams();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    categoryId ? Number(categoryId) : null
  );

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then(r => r.data),
  });

  const { data: categoryDetail, isLoading: detailLoading } = useQuery({
    queryKey: ['category-detail', selectedCategoryId],
    queryFn: () => categoriesApi.getDetail(selectedCategoryId!).then(r => r.data),
    enabled: !!selectedCategoryId,
  });

  // Auto-select first category if none selected
  if (!selectedCategoryId && categories.length > 0) {
    setSelectedCategoryId(categories[0].id);
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Knowledge Base</h1>
        <p className="text-muted-foreground mt-1">
          Industry-specific compliance policies, checklists, and downloadable templates.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Category Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Industry Categories</h3>
            </div>
            <div className="p-2">
              {categories.map((cat: any, i: number) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left group animate-slide-in
                    ${selectedCategoryId === cat.id
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'text-foreground hover:bg-muted'
                    }`}
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="flex-1 font-medium">{cat.name}</span>
                  <ChevronRight className={`w-4 h-4 transition-transform ${selectedCategoryId === cat.id ? 'translate-x-0.5' : 'opacity-0 group-hover:opacity-50'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {!selectedCategoryId ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground">Select a Category</h3>
              <p className="text-muted-foreground mt-2">Choose an industry from the sidebar to view its compliance requirements.</p>
            </div>
          ) : detailLoading ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="text-muted-foreground mt-4">Loading compliance data...</p>
            </div>
          ) : categoryDetail ? (
            <div className="space-y-6 animate-fade-in">
              {/* Category Header */}
              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0"
                    style={{ backgroundColor: `${categoryDetail.color}15` }}
                  >
                    {categoryDetail.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{categoryDetail.name}</h2>
                    <p className="text-muted-foreground mt-1">{categoryDetail.description}</p>
                    <div className="flex gap-4 mt-3">
                      <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                        {categoryDetail.policies?.length ?? 0} policies
                      </span>
                      <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                        {categoryDetail.checklist?.length ?? 0} checklist items
                      </span>
                      <span className="text-xs bg-muted px-2.5 py-1 rounded-full text-muted-foreground">
                        {categoryDetail.templates?.length ?? 0} templates
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compliance Checklist */}
              {categoryDetail.checklist?.length > 0 && (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                  <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-foreground">Compliance Checklist</h3>
                  </div>
                  <div className="divide-y divide-border">
                    {categoryDetail.checklist.map((item: any) => (
                      <div key={item.id} className="flex items-start gap-3 px-6 py-4 hover:bg-muted/30 transition-colors">
                        <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{item.title}</p>
                          {item.description && (
                            <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                          )}
                        </div>
                        {item.isRequired && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-red-500 bg-red-50 px-2 py-0.5 rounded-full shrink-0">
                            Required
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Policies */}
              {categoryDetail.policies?.length > 0 && (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                  <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-foreground">Compliance Policies</h3>
                  </div>
                  <div className="divide-y divide-border">
                    {categoryDetail.policies.map((policy: any) => (
                      <details key={policy.id} className="group">
                        <summary className="flex items-center gap-3 px-6 py-4 cursor-pointer hover:bg-muted/30 transition-colors list-none">
                          <ChevronRight className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-90 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{policy.title}</p>
                            {policy.summary && (
                              <p className="text-xs text-muted-foreground mt-0.5 truncate">{policy.summary}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${severityStyles[policy.severity]}`}>
                              {policy.severity}
                            </span>
                            <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                              v{policy.currentVersion}
                            </span>
                          </div>
                        </summary>
                        <div className="px-6 pb-4 pl-[52px]">
                          <div className="bg-muted/50 rounded-lg p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                            {policy.content}
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {/* Templates */}
              {categoryDetail.templates?.length > 0 && (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                  <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-foreground">Downloadable Templates</h3>
                  </div>
                  <div className="divide-y divide-border">
                    {categoryDetail.templates.map((template: any) => (
                      <div key={template.id} className="flex items-center gap-3 px-6 py-4 hover:bg-muted/30 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{template.name}</p>
                          {template.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{template.description}</p>
                          )}
                        </div>
                        <button className="text-xs font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
