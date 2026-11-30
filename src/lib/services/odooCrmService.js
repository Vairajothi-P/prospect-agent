
/**
 * Odoo CRM Integration Service
 * Supports both Odoo 19/20 MCP API (/mcp with _oak Bearer keys) and legacy JSON-RPC (/jsonrpc)
 * Creates Opportunities directly in the Odoo CRM Pipeline under the "New" stage.
 */
export class OdooCrmService {
  /**
   * Call an Odoo MCP tool over JSON-RPC 2.0
   */
  static async callMcpTool(odooUrl, apiKey, toolName, toolArgs = {}) {
    const baseUrl = odooUrl.replace(/\/+$/, "");
    const endpoint = `${baseUrl}/mcp`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now(),
        method: "tools/call",
        params: {
          name: toolName,
          arguments: toolArgs
        }
      })
    });

    if (res.status === 401 || res.status === 403) {
      throw new Error(`MCP_UNAUTHORIZED:${res.status}`);
    }
    if (!res.ok) {
      throw new Error(`Odoo MCP server responded with HTTP status ${res.status}`);
    }

    const data = await res.json();
    if (data.error) {
      throw new Error(data.error.message || JSON.stringify(data.error));
    }

    const textContent = data.result?.content?.[0]?.text || "";
    if (data.result?.isError) {
      throw new Error(textContent || "Odoo MCP tool execution error");
    }

    try {
      return JSON.parse(textContent);
    } catch (_) {
      return { response: textContent };
    }
  }

  /**
   * Parse uid, login, and company_id from Odoo MCP retrieve_initial_context output
   */
  static parseMcpContext(rawText) {
    const text = typeof rawText === "string" ? rawText : JSON.stringify(rawText || "");
    const uidMatch = text.match(/'user_id':\s*(\d+)/);
    const loginMatch = text.match(/'name':\s*'([^']+)'/);
    const companyMatch = text.match(/Active company[\s\S]*?'id':\s*(\d+)/);
    return {
      uid: uidMatch ? parseInt(uidMatch[1], 10) : null,
      login: loginMatch ? loginMatch[1] : null,
      companyId: companyMatch ? parseInt(companyMatch[1], 10) : null
    };
  }

  /**
   * Authenticate against Odoo Cloud (prefers MCP API for _oak keys, falls back to JSON-RPC)
   */
  static async authenticate({ odooUrl, db, login, apiKey }) {
    const baseUrl = (odooUrl || "https://abc-tech11.odoo.com").replace(/\/+$/, "");

    // 1. Try Odoo 19/20 MCP endpoint first (works directly with _oak keys without password/login prompt)
    try {
      const ctxData = await this.callMcpTool(baseUrl, apiKey, "ai_tool_mcp_retrieve_initial_context", {});
      const parsed = this.parseMcpContext(ctxData);
      if (parsed.uid) {
        return {
          success: true,
          mode: "mcp",
          uid: parsed.uid,
          login: parsed.login || login,
          companyId: parsed.companyId
        };
      }
    } catch (mcpErr) {
      // Only fall back to JSON-RPC if MCP isn't available or rejects the key
      if (!String(mcpErr.message).startsWith("MCP_UNAUTHORIZED") && !login) {
        return {
          success: false,
          error: mcpErr.message
        };
      }
    }

    // 2. Legacy JSON-RPC fallback (requires login + rpc-scoped API key)
    if (!login) {
      return {
        success: false,
        error: "Odoo Authentication failed. Please verify your API Key or provide Odoo Login Email."
      };
    }

    const rpcEndpoint = `${baseUrl}/jsonrpc`;
    const payload = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        service: "common",
        method: "authenticate",
        args: [db, login, apiKey, {}]
      },
      id: Date.now()
    };

    const res = await fetch(rpcEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Odoo server responded with HTTP status ${res.status}`);
    }

    const data = await res.json();
    if (data.error) {
      throw new Error(data.error.data?.message || data.error.message || "Odoo RPC Error");
    }

    const uid = data.result;
    if (!uid) {
      return {
        success: false,
        error: "Authentication failed. Please verify your Odoo Login Email and API Key."
      };
    }

    return {
      success: true,
      mode: "jsonrpc",
      uid,
      login
    };
  }

  /**
   * Look up the "New" CRM pipeline stage ID via MCP
   */
  static async getNewStageId(odooUrl, apiKey) {
    try {
      const stagesRes = await this.callMcpTool(odooUrl, apiKey, "ai_tool_search", {
        model_name: "crm.stage",
        domain: "[]",
        fields: ["id", "name", "sequence"],
        order: "sequence ASC",
        limit: 10
      });
      const records = stagesRes?.response?.records || [];
      const newStage =
        records.find((s) => String(s.name).toLowerCase() === "new") || records[0];
      return newStage?.id || 1;
    } catch (_) {
      return 1;
    }
  }

  /**
   * Build safe HTML notes and priority for Odoo crm.lead
   */
  static buildOpportunityMetadata(leadData) {
    const score = Number(leadData.leadScore) || 95;
    const priority = score >= 95 ? "3" : score >= 85 ? "2" : "1";
    const fullName = leadData.name || leadData.fullName || "New Prospect";
    const company = leadData.company || leadData.companyName || "Prospective Client";
    const title = leadData.designation || leadData.title || "Decision Maker";
    const industry = leadData.industry || "N/A";
    const linkedin = leadData.linkedIn || leadData.linkedinUrl || "N/A";
    const notes = leadData.description || leadData.notes || "AI-discovered high-fit prospect";

    const esc = (v) =>
      String(v || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const htmlDescription = `<p><strong>PiBi Prospect AI — Qualified Lead</strong></p>
<ul>
  <li><strong>Role / Designation:</strong> ${esc(title)}</li>
  <li><strong>Company:</strong> ${esc(company)}</li>
  <li><strong>Industry:</strong> ${esc(industry)}</li>
  <li><strong>ICP Fit Score:</strong> ${score}%</li>
  <li><strong>LinkedIn:</strong> ${esc(linkedin)}</li>
  <li><strong>AI Insights:</strong> ${esc(notes)}</li>
</ul>`;

    return {
      opportunityName: `${fullName} - ${company}`,
      fullName,
      company,
      title,
      priority,
      htmlDescription
    };
  }

  /**
   * Push Prospect to Odoo crm.lead as an Opportunity in the "New" Pipeline column
   */
  static async pushLead({ odooUrl, db, login, apiKey, leadData, deduplicationStrategy = "skip_if_exists" }) {
    const baseUrl = (odooUrl || "https://abc-tech11.odoo.com").replace(/\/+$/, "");

    // 1. Authenticate (auto-detects MCP vs JSON-RPC)
    const authResult = await this.authenticate({ odooUrl: baseUrl, db, login, apiKey });
    if (!authResult.success) {
      return authResult;
    }

    const uid = authResult.uid;
    const meta = this.buildOpportunityMetadata(leadData);
    const email = (leadData.email || "").trim();
    const phone = (leadData.phone || leadData.number || "").trim();

    if (authResult.mode === "mcp") {
      const newStageId = await this.getNewStageId(baseUrl, apiKey);

      // Check for existing Opportunity/Lead in Odoo by email (when deduplicating)
      if (email && deduplicationStrategy !== "force_create") {
        const safeEmail = email.replace(/['"\\]/g, "");
        try {
          const existingSearch = await this.callMcpTool(baseUrl, apiKey, "ai_tool_search", {
            model_name: "crm.lead",
            domain: `[('email_from', '=ilike', '${safeEmail}')]`,
            fields: ["id", "name", "type", "stage_id"],
            limit: 1
          });
          const existing = existingSearch?.response?.records?.[0];
          if (existing) {
            if (deduplicationStrategy === "update_existing" || existing.type !== "opportunity") {
              await this.callMcpTool(baseUrl, apiKey, "ai_tool_update_records", {
                explanation: `Update existing CRM opportunity for ${meta.fullName} in New pipeline stage?`,
                preview_menus: [],
                updates: [
                  {
                    model_name: "crm.lead",
                    domain: `[('id', '=', ${existing.id})]`,
                    changes: [
                      { field: "type", value: "opportunity" },
                      { field: "stage_id", value: newStageId },
                      { field: "user_id", value: uid },
                      { field: "phone", value: phone },
                      { field: "function", value: meta.title },
                      { field: "description", value: meta.htmlDescription }
                    ]
                  }
                ]
              });
              return {
                success: true,
                action: "updated_existing",
                odooLeadId: existing.id,
                stageName: "New",
                message: `Updated Opportunity in Odoo CRM Pipeline -> New (#${existing.id}).`,
                odooUrl: `${baseUrl}/odoo/crm`
              };
            }

            return {
              success: true,
              action: "skipped_duplicate",
              odooLeadId: existing.id,
              stageName: existing.stage_id?.[1] || "New",
              message: `Already exists in Odoo CRM Pipeline (ID: #${existing.id}).`,
              odooUrl: `${baseUrl}/odoo/crm`
            };
          }
        } catch (_) {
          // Proceed to create if search fails
        }
      }

      // Create Opportunity directly in Odoo CRM Pipeline -> "New" column (My Opportunities)
      const createRes = await this.callMcpTool(baseUrl, apiKey, "ai_tool_create_records", {
        explanation: `Create CRM opportunity for ${meta.fullName} (${meta.company}) in New stage?`,
        model_name: "crm.lead",
        values: [
          {
            field_values: [
              { field: "name", value: meta.opportunityName },
              { field: "type", value: "opportunity" },
              { field: "stage_id", value: newStageId },
              { field: "user_id", value: uid },
              { field: "contact_name", value: meta.fullName },
              { field: "partner_name", value: meta.company },
              { field: "email_from", value: email },
              { field: "phone", value: phone },
              { field: "function", value: meta.title },
              { field: "referred", value: "PiBi Prospect AI" },
              { field: "priority", value: meta.priority },
              { field: "description", value: meta.htmlDescription },
              { field: "active", value: true }
            ]
          }
        ]
      });

      const respText = String(createRes?.response || "");
      const idMatch = respText.match(/'id':\s*(\d+)/);
      const odooLeadId = idMatch ? parseInt(idMatch[1], 10) : null;

      return {
        success: true,
        action: "created",
        odooLeadId,
        stageName: "New",
        message: odooLeadId
          ? `Opportunity created in Odoo CRM Pipeline -> New (#${odooLeadId}).`
          : `Opportunity created in Odoo CRM Pipeline -> New.`,
        odooUrl: `${baseUrl}/odoo/crm`
      };
    }

    // Legacy JSON-RPC Fallback
    const endpoint = `${baseUrl}/jsonrpc`;
    const leadValues = {
      name: meta.opportunityName,
      type: "opportunity",
      stage_id: 1,
      user_id: uid,
      partner_name: meta.company,
      contact_name: meta.fullName,
      email_from: email,
      phone,
      function: meta.title,
      priority: meta.priority,
      description: meta.htmlDescription,
      referred: "PiBi Prospect AI"
    };

    const payload = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        service: "object",
        method: "execute_kw",
        args: [db, uid, apiKey, "crm.lead", "create", [leadValues]]
      },
      id: Date.now()
    };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Failed to create Odoo opportunity. Server returned HTTP ${res.status}`);
    }

    const data = await res.json();
    if (data.error) {
      throw new Error(data.error.data?.message || data.error.message || "Failed to create opportunity in Odoo");
    }

    const odooLeadId = data.result;
    return {
      success: true,
      action: "created",
      odooLeadId,
      stageName: "New",
      message: `Opportunity created in Odoo CRM Pipeline -> New (#${odooLeadId}).`,
      odooUrl: `${baseUrl}/odoo/crm`
    };
  }
}
