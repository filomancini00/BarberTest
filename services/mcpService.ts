import { Type } from "@google/genai";
import { McpTool } from "../types";

/**
 * This service acts as the MCP Client bridge.
 * In a real deployment, this would connect to your MCP Server (n8n) via SSE or HTTP.
 * Here we map the tools that your n8n workflow exposes.
 */
class McpService {
  
  // Define tools available in your n8n workflow
  getTools(): McpTool[] {
    return [
      {
        name: "n8n_check_availability",
        description: "Check availability in the salon calendar for a specific date and time.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            date: {
              type: Type.STRING,
              description: "Date in YYYY-MM-DD format"
            },
            time: {
              type: Type.STRING,
              description: "Approximate time (e.g., '14:00')"
            }
          },
          required: ["date"]
        }
      },
      {
        name: "n8n_update_appointment_status",
        description: "Update the status of an appointment in the Google Calendar/n8n workflow.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            clientName: {
              type: Type.STRING,
              description: "Name of the client"
            },
            status: {
              type: Type.STRING,
              description: "New status: CONFIRMED, CANCELLED, or PENDING"
            }
          },
          required: ["clientName", "status"]
        }
      }
    ];
  }

  // Execute the tool (Simulates calling your n8n webhook)
  async callTool(name: string, args: any): Promise<any> {
    console.log(`[MCP Client] Calling Tool: ${name}`, args);

    // Simulate network latency to n8n
    await new Promise(resolve => setTimeout(resolve, 1500));

    switch (name) {
      case "n8n_check_availability":
        return {
          available: true,
          message: `Slot at ${args.time || 'requested time'} on ${args.date} is free.`,
          nearbySlots: ["10:00", "15:30", "16:45"]
        };
      
      case "n8n_update_appointment_status":
        return {
          success: true,
          updatedId: "evt_google_cal_123",
          message: `Appointment for ${args.clientName} updated to ${args.status} in Google Calendar.`
        };

      default:
        throw new Error(`Tool ${name} not found`);
    }
  }
}

export const mcpService = new McpService();