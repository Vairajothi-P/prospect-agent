"use client";

import React from "react";
import { ChevronDown, Search } from "lucide-react";

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  seniorityFilter,
  onSeniorityChange,
  industryFilter,
  onIndustryChange,
  industries
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
      <div className="relative flex-1">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title, name, company, or email..."
          className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/60 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#097391]/20 focus:border-[#097391] focus:bg-white transition-all"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
        <div className="relative">
          <select
            value={seniorityFilter}
            onChange={(e) => onSeniorityChange(e.target.value)}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#097391]/20 focus:border-[#097391] cursor-pointer"
          >
            <option value="all">All Seniorities</option>
            <option value="c_level">C-Level (CEO, CTO)</option>
            <option value="vp">VP Level</option>
            <option value="director">Director Level</option>
            <option value="manager">Manager / Lead</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={industryFilter}
            onChange={(e) => onIndustryChange(e.target.value)}
            className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#097391]/20 focus:border-[#097391] cursor-pointer"
          >
            <option value="all">All Industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
