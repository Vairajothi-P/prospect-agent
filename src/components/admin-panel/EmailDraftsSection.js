"use client";

import React from "react";

export default function EmailDraftsSection({
  draftForm,
  setDraftForm,
  editingDraftId,
  draftFilterStage,
  setDraftFilterStage,
  filteredDrafts,
  onSaveDraft,
  onCancelEdit,
  onEditDraft,
  onDeleteDraft
}) {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Email Drafts</h2>
        <p className="text-sm text-slate-500 mt-1">
          Create and store stage-wise email templates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form
          onSubmit={onSaveDraft}
          className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900">Email Draft Creation</h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Stage
            </label>
            <select
              value={draftForm.stage}
              onChange={(e) =>
                setDraftForm((prev) => ({ ...prev, stage: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#097391]"
            >
              <option value="marketing">Marketing</option>
              <option value="sales">Sales</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={draftForm.subject}
              onChange={(e) =>
                setDraftForm((prev) => ({ ...prev, subject: e.target.value }))
              }
              placeholder="Write a subject line..."
              className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#097391]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Body
            </label>
            <textarea
              rows={6}
              value={draftForm.body}
              onChange={(e) =>
                setDraftForm((prev) => ({ ...prev, body: e.target.value }))
              }
              placeholder="Hi {name},&#10;&#10;Write your email template here..."
              className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#097391] resize-y"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#097391] hover:bg-[#075f78] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {editingDraftId ? "Update draft" : "Save draft"}
            </button>
            {editingDraftId && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => setDraftFilterStage("marketing")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                draftFilterStage === "marketing"
                  ? "bg-[#097391] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Marketing
            </button>
            <button
              type="button"
              onClick={() => setDraftFilterStage("sales")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                draftFilterStage === "sales"
                  ? "bg-[#097391] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sales
            </button>
          </div>

          {filteredDrafts.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No drafts saved for this stage yet.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredDrafts.map((draft) => (
                <div
                  key={draft.id}
                  className="rounded-xl border border-slate-200/80 p-4 space-y-2"
                >
                  <h4 className="text-sm font-bold text-slate-900">{draft.subject}</h4>
                  <p className="text-xs text-slate-500 whitespace-pre-line leading-relaxed">
                    {draft.body}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEditDraft(draft)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      className="px-2.5 py-1 rounded-md border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
