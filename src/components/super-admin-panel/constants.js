export const STAGE_BADGE_MAP = {
  marketing: {
    label: "Marketing",
    className: "bg-teal-50 text-[#097391] border-teal-200"
  },
  sales: {
    label: "Sales",
    className: "bg-blue-50 text-blue-700 border-blue-200"
  },
  deal: {
    label: "Deal",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200"
  }
};

export const LEVEL_STATUS_BADGE_MAP = {
  "New Leads": "bg-teal-50 text-[#097391] border-teal-200",
  Callback: "bg-blue-50 text-blue-700 border-blue-200",
  Interest: "bg-amber-50 text-amber-700 border-amber-200",
  Pricing: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Follow-ups": "bg-blue-50 text-blue-700 border-blue-200",
  "Warm-up": "bg-amber-50 text-amber-700 border-amber-200",
  Conversion: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Won: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Lost: "bg-red-50 text-red-700 border-red-200"
};

export function mapApiItemsToLeads(items) {
  return (items || [])
    .filter(
      (item) =>
        item.isSynced ||
        item.marketingAssignment ||
        item.salesAssignment ||
        item.dealAssignment
    )
    .map((item) => {
      let stage = null;
      let levelStatus = "New Leads";
      let convertedFrom = null;
      if (item.dealAssignment) {
        stage = "deal";
        levelStatus =
          item.dealAssignment.levelStatus ||
          (item.dealAssignment.stage === "sales_lost" ? "Lost" : "Won");
        convertedFrom = item.dealAssignment.convertedFrom || "sales";
      } else if (item.salesAssignment) {
        stage = "sales";
        levelStatus = item.salesAssignment.levelStatus || "New Leads";
      } else if (item.marketingAssignment) {
        stage = "marketing";
        levelStatus = item.marketingAssignment.levelStatus || "New Leads";
      }
      return {
        id: item.id,
        name: item.fullName,
        role: item.title || "Decision Maker",
        company: item.companyName,
        industry: item.industry || "Other",
        email: item.workEmail,
        stage,
        levelStatus,
        convertedFrom
      };
    });
}
