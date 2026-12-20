"use client";

import React from "react";

export default function AnalyticsSection({ counts, analyticsData }) {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Analytics</h2>
        <p className="text-sm text-slate-500 mt-1">
          Overall pipeline performance, lead distribution, and stage conversion insights.
        </p>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <p className="text-2xl font-bold text-[#097391]">{counts.total}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Total leads</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <p className="text-2xl font-bold text-[#097391]">{counts.marketing}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Marketing</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <p className="text-2xl font-bold text-[#097391]">{counts.sales}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Sales</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
          <p className="text-2xl font-bold text-[#0d9488]">{counts.deals}</p>
          <p className="text-xs font-medium text-slate-500 mt-1">Deals</p>
        </div>
      </div>

      {/* Row 1 Charts: Donut + Weekly Activity Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Stage Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live breakdown across all pipeline stages
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#097391] border border-teal-200">
              {analyticsData.assignmentRate}% Assigned
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-44 h-44 shrink-0">
              <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="22"
                />
                {analyticsData.donutSegments.map((seg) =>
                  seg.count > 0 ? (
                    <circle
                      key={seg.key}
                      cx="90"
                      cy="90"
                      r="64"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="22"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="butt"
                    />
                  ) : null
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">
                  {counts.total}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Total Leads
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              {analyticsData.donutSegments.map((seg) => (
                <div
                  key={seg.key}
                  className="flex items-center justify-between text-xs sm:text-sm"
                >
                  <span className="flex items-center gap-2.5 font-medium text-slate-700">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {seg.count}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      ({seg.pct}%)
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Weekly Lead Activity
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                New leads vs stage conversions this week
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#097391]" />
                Added
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10b981]" />
                Converted
              </span>
            </div>
          </div>

          <div className="relative h-44 flex items-end justify-between gap-2 pt-4 border-b border-slate-200/80">
            {analyticsData.weeklyTrend.map((item) => {
              const addedHeight = Math.round((item.added / 8) * 100);
              const convertedHeight = Math.round((item.converted / 8) * 100);
              return (
                <div
                  key={item.day}
                  className="flex-1 flex flex-col items-center h-full justify-end group"
                >
                  <div className="w-full flex items-end justify-center gap-1.5 h-full px-1">
                    <div
                      className="w-3.5 sm:w-4 rounded-t-md bg-[#097391] transition-all group-hover:opacity-85"
                      style={{ height: `${addedHeight}%` }}
                      title={`Added: ${item.added}`}
                    />
                    <div
                      className="w-3.5 sm:w-4 rounded-t-md bg-[#10b981] transition-all group-hover:opacity-85"
                      style={{ height: `${convertedHeight}%` }}
                      title={`Converted: ${item.converted}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-2">
            {analyticsData.weeklyTrend.map((item) => (
              <span
                key={item.day}
                className="flex-1 text-center text-[11px] font-medium text-slate-500"
              >
                {item.day}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Level Status Breakdown & Industry Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Level Status Breakdown
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Lead progression across CRM status levels
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {analyticsData.dealRate}% Deal Rate
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {analyticsData.levelStatuses.map((status) => (
              <div key={status.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{status.label}</span>
                  <span className="font-semibold text-slate-900">
                    {status.count} leads ({status.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${status.color} transition-all`}
                    style={{ width: `${status.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Leads by Industry
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sector distribution across active prospects
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {analyticsData.industryCounts.map((ind) => (
              <div key={ind.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{ind.name}</span>
                  <span className="font-semibold text-[#097391]">
                    {ind.count} ({ind.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#097391] to-[#0d9488] transition-all"
                    style={{ width: `${ind.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
