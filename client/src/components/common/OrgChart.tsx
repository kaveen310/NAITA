import React, { useState } from 'react';
import { Department, GovernanceProfile } from '../../types';
import { Building2, Mail, Phone, AlertTriangle, Users } from 'lucide-react';

interface OrgChartProps {
  departments: Department[];
  profiles: GovernanceProfile[];
}

export const OrgChart: React.FC<OrgChartProps> = ({ departments, profiles }) => {
  const [selectedDept, setSelectedDept] = useState<Department | null>(departments[0] || null);

  const chairman = profiles.find((p) => p.role_title.toLowerCase().includes('chairman') && !p.role_title.toLowerCase().includes('vice'));
  const viceChairman = profiles.find((p) => p.role_title.toLowerCase().includes('vice chairman'));
  const dg = profiles.find((p) => p.role_title.toLowerCase().includes('director general'));
  const divisions = departments.filter((d) => d.parent_id === 2);

  return (
    <div className="bg-white border border-naita-border rounded-xl p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
        <div>
          <h2 className="text-xl font-bold text-naita-ink">Interactive Organizational Hierarchy</h2>
          <p className="text-sm text-naita-muted">
            Click any division node below to inspect statutory responsibilities and official contact details.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-naita-maroon-tint text-naita-maroon border border-naita-maroon/20">
          TVEC Act No. 20 of 1990 Governance
        </span>
      </div>

      {/* Hierarchy Tree */}
      <div className="flex flex-col items-center space-y-4 overflow-x-auto pb-4">
        {/* Tier 1: Board & Chairman */}
        <div className="flex flex-wrap justify-center gap-4">
          <div className="w-80 rounded-xl border-2 border-naita-maroon bg-naita-maroon text-white p-4 text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-wider text-naita-gold font-bold">Governing Authority & Chief Executive</p>
            <p className="font-bold text-sm mt-0.5">Board of Management & Chairman / CEO</p>
            <p className="text-xs text-white/90 mt-1">{chairman?.name || 'Chairman & CEO (Pending Verification)'}</p>
            {viceChairman && (
              <p className="text-[11px] text-white/75 mt-0.5">Vice Chairman: {viceChairman.name}</p>
            )}
          </div>
        </div>

        <div className="w-0.5 h-6 bg-naita-border" />

        {/* Tier 2: Director General */}
        <div className="w-80 rounded-xl border-2 border-naita-gold bg-naita-gold-tint p-4 text-center shadow-sm">
          <p className="text-[11px] uppercase tracking-wider text-naita-maroon font-bold">Chief Executive Officer</p>
          <p className="font-bold text-sm text-naita-ink mt-0.5">Director General</p>
          <p className="text-xs font-semibold text-naita-ink mt-1">{dg?.name || 'Pending Verification'}</p>
          {dg?.email && <p className="text-[11px] text-naita-muted">{dg.email}</p>}
        </div>

        <div className="w-0.5 h-6 bg-naita-border" />

        {/* Tier 3: Functional Directorates */}
        <div className="w-full max-w-5xl border-t-2 border-naita-border pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {divisions.map((dept) => {
              const isVacant = dept.head_role.toUpperCase().includes('VACANT');
              const isSelected = selectedDept?.id === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`text-left p-3.5 rounded-xl border transition flex flex-col justify-between ${
                    isSelected
                      ? 'border-naita-maroon bg-naita-maroon-tint ring-2 ring-naita-maroon/20'
                      : isVacant
                      ? 'border-amber-300 bg-amber-50/60 hover:border-amber-500'
                      : 'border-naita-border bg-naita-surface hover:border-naita-maroon'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono font-bold text-naita-maroon">{dept.code}</span>
                      {isVacant && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                          <AlertTriangle className="w-2.5 h-2.5" /> VACANT
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-naita-ink leading-snug">{dept.name}</p>
                  </div>
                  <p className="text-[11px] text-naita-muted mt-2 pt-2 border-t border-naita-border/60">
                    {dept.head_role}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-0.5 h-5 bg-naita-border" />

        {/* Tier 4: National Institutes & District Network */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-3xl">
          <div className="p-3.5 rounded-lg bg-stone-100 border border-stone-200 text-center">
            <p className="text-xs font-bold text-naita-ink flex items-center justify-center gap-1.5">
              <Building2 className="w-4 h-4 text-naita-maroon" />4 National Specialty Training Institutes
            </p>
            <p className="text-[11px] text-naita-muted mt-1">AETI • IETI • IET • INHT</p>
          </div>
          <div className="p-3.5 rounded-lg bg-stone-100 border border-stone-200 text-center">
            <p className="text-xs font-bold text-naita-ink flex items-center justify-center gap-1.5">
              <Users className="w-4 h-4 text-naita-maroon" />Island-wide District Offices & Training Centres
            </p>
            <p className="text-[11px] text-naita-muted mt-1">Regional Apprenticeship Placement & Monitoring</p>
          </div>
        </div>
      </div>

      {/* Selected Division Inspector */}
      {selectedDept && (
        <div className="mt-6 p-4 rounded-xl bg-naita-surface border border-naita-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-naita-maroon">
              {selectedDept.code} — Selected Division
            </span>
            <h3 className="text-base font-bold text-naita-ink mt-0.5">{selectedDept.name}</h3>
            <p className="text-sm text-naita-muted mt-1">{selectedDept.description}</p>
          </div>
          <div className="shrink-0 space-y-1 text-xs text-naita-ink bg-white px-4 py-3 rounded-lg border border-naita-border">
            <p className="font-semibold">{selectedDept.head_role}</p>
            {selectedDept.email && (
              <p className="flex items-center gap-1.5 text-naita-muted">
                <Mail className="w-3.5 h-3.5 text-naita-maroon" />
                <a href={`mailto:${selectedDept.email}`} className="hover:underline">
                  {selectedDept.email}
                </a>
              </p>
            )}
            {selectedDept.phone && (
              <p className="flex items-center gap-1.5 text-naita-muted">
                <Phone className="w-3.5 h-3.5 text-naita-maroon" />
                <span>{selectedDept.phone}</span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
