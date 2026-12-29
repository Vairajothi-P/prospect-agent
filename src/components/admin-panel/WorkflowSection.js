"use client";

import React from "react";
import { ArrowRight, Users } from "lucide-react";

export default function WorkflowSection({ counts = {}, onNavigate }) {
  const steps = [
    {
      id: "company_profile",
      level: "LEVEL 1",
      title: "Company Profile",
      description:
        "Configure company details, products portfolio, and target ICP criteria to drive prospect discovery.",
      stat: "ICP Setup",
      navId: "company_profile"
    },
    {
      id: "prospect_hub",
      level: "LEVEL 2",
      title: "Prospect AI Hub",
      description:
        "Discover matching decision-makers, unlock verified contact details, and move leads to CRM.",
      stat: "Discovery & Enrichment",
      iconSrc: "/icons/level-2.png",
      navId: "prospect_hub"
    },
    {
      id: "lead_management",
      level: "LEVEL 3",
      title: "Lead Management",
      description:
        "Review unassigned leads and assign them to the right Marketing or Sales Team Admin.",
      stat: `${counts.unassigned ?? 0} Unassigned`,
      navId: "all_leads"
    },
    {
      id: "separating_leads",
      level: "LEVEL 4",
      title: "Separating Leads",
      description:
        "Track leads across Marketing Stage and Sales Stage pipelines or switch stages when qualified.",
      stat: `${counts.marketing ?? 0} Marketing · ${counts.sales ?? 0} Sales`,
      iconSrc: "/icons/level-3.png",
      navId: "marketing"
    },
    {
      id: "deals",
      level: "LEVEL 5",
      title: "Deals",
      description:
        "Monitor converted deals won and closed-lost opportunities across both teams.",
      stat: `${counts.deals ?? 0} Deals`,
      iconSrc: "/icons/level-4.png",
      navId: "deals"
    }
  ];

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Workflow</h2>
        <p className="text-sm text-slate-500 mt-1">
          End-to-end lead progression from Company Profile to Deals.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 sm:p-8">
        <div className="relative">
          {/* Vertical Connecting Line */}
          <div className="absolute left-7 top-8 bottom-8 w-[2px] bg-gradient-to-b from-[#059669] via-[#097391] to-slate-200 rounded-full" />

          <div className="space-y-6">
            {steps.map((step) => (
              <div key={step.id} className="relative flex items-start gap-5 group">
                {/* Icon Node */}
                <button
                  type="button"
                  onClick={() => onNavigate?.(step.navId)}
                  className="relative z-10 w-14 h-14 rounded-2xl bg-white border border-slate-200 group-hover:border-[#097391] shadow-2xs flex items-center justify-center shrink-0 transition-all cursor-pointer"
                  aria-label={step.title}
                >
                  {step.id === "company_profile" ? (
                    <svg viewBox="0 0 64 64" className="w-8 h-8" aria-hidden="true">
                      <path
                        fill="#00786F"
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M23 9C21.3431 9 20 10.3431 20 12V51H44V12C44 10.3431 42.6569 9 41 9H23ZM26 14H30V18H26V14ZM34 14H38V18H34V14ZM26 21H30V25H26V21ZM34 21H38V25H34V21ZM26 28H30V32H26V28ZM34 28H38V32H34V28ZM26 35H30V39H26V35ZM34 35H38V39H34V35ZM26 42H30V46H26V42ZM34 42H38V46H34V42ZM12 21C10.3431 21 9 22.3431 9 24V51H18V21H12ZM12 28H15V32H12V28ZM12 35H15V39H12V35ZM12 42H15V46H12V42ZM46 21H52C53.6569 21 55 22.3431 55 24V51H46V21ZM49 28H52V32H49V28ZM49 35H52V39H49V35ZM49 42H52V46H49V42ZM7 53H57V57H7V53Z"
                      />
                    </svg>
                  ) : step.id === "lead_management" ? (
                    <Users className="w-7 h-7 text-[#00786F]" />
                  ) : (
                    <span
                      role="img"
                      aria-label={step.title}
                      className="w-7 h-7 block bg-[#00786F]"
                      style={{
                        WebkitMaskImage: `url(${step.iconSrc})`,
                        maskImage: `url(${step.iconSrc})`,
                        WebkitMaskSize: "contain",
                        maskSize: "contain",
                        WebkitMaskRepeat: "no-repeat",
                        maskRepeat: "no-repeat",
                        WebkitMaskPosition: "center",
                        maskPosition: "center"
                      }}
                    />
                  )}
                </button>

                {/* Step Card */}
                <div className="flex-1 min-w-0 rounded-xl border border-slate-200/80 group-hover:border-teal-200 bg-slate-50/50 group-hover:bg-teal-50/20 p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#097391]">
                        {step.level}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                        {step.stat}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {step.id === "separating_leads" ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigate?.("marketing")}
                        className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Marketing
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate?.("sales")}
                        className="px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-[#097391] text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Sales
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate?.(step.navId)}
                      className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#097391] hover:text-[#097391] text-slate-700 text-xs font-semibold cursor-pointer transition-colors shrink-0"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
