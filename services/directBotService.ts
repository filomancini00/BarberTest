import { GoogleGenAI, Type } from "@google/genai";
import { Appointment, AppointmentStatus } from "../types";

/**
 * This service simulates the Node.js Backend that would handle WhatsApp Webhooks.
 * It uses Gemini directly to process natural language and execute actions.
 */

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

// Tool Definitions for the Bot
const tools = [
  {
    name: "checkAvailability",
    description: "Check if a specific time slot is free today. Returns true/false and nearby slots.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        time: { type: Type.STRING, description: "Time to check in HH:MM format (e.g. '15:30')" },
      },
      required: ["time"]
    }
  },
  {
    name: "bookAppointment",
    description: "Book a new appointment for the client.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        clientName: { type: Type.STRING, description: "Name of the client" },
        service: { type: Type.STRING, description: "Service requested (e.g. Taglio, Colore)" },
        time: { type: Type.STRING, description: "Time in HH:MM format" }
      },
      required: ["clientName", "service", "time"]
    }
  }
];

let botSession: any = null;

export const processWhatsAppMessage = async (
  userText: string,
  currentAppointments: Appointment[],
  addAppointmentCallback: (apt: Appointment) => void
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Error: API Key missing.";

  const systemInstruction = `
    Sei "Eva", l'assistente virtuale del salone "SalonSync" su WhatsApp.
    Il tuo obiettivo è gestire gli appuntamenti per i clienti in modo cortese e professionale.
    
    OGGI È: ${new Date().toLocaleDateString('it-IT')}.

    REGOLE:
    1. Sii breve e colloquiale (stile WhatsApp).
    2. Prima di prenotare, controlla SEMPRE la disponibilità usando 'checkAvailability'.
    3. Se lo slot è libero, usa 'bookAppointment'.
    4. Se lo slot è occupato, proponi orari alternativi.
    5. Non inventare disponibilità, usa solo i dati degli strumenti.
  `;

  try {
    if (!botSession) {
      botSession = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: tools }]
        }
      });
    }

    // 1. Send User Message
    let response = await botSession.sendMessage({ message: userText });

    // 2. Handle Function Calls (The "Brain" of the Bot)
    while (response.functionCalls && response.functionCalls.length > 0) {
      const functionResponses = [];

      for (const call of response.functionCalls) {
        let result: any = { error: "Unknown tool" };

        if (call.name === "checkAvailability") {
          const requestedTime = call.args.time as string;
          // Simple logic: Check if any appointment starts at that time
          const isTaken = currentAppointments.some(a => {
            const aptTime = new Date(a.startTime).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'});
            return aptTime === requestedTime;
          });
          
          result = {
            available: !isTaken,
            message: isTaken ? "Slot occupato." : "Slot libero."
          };
        }
        
        if (call.name === "bookAppointment") {
           const { clientName, service, time } = call.args as any;
           
           // Create new appointment object
           const today = new Date();
           const [hours, minutes] = time.split(':');
           today.setHours(parseInt(hours), parseInt(minutes), 0, 0);

           const newApt: Appointment = {
             id: Date.now().toString(),
             clientId: 'new_wa_' + Date.now(),
             clientName: clientName,
             service: service,
             startTime: today.toISOString(),
             durationMinutes: 45, // Default duration
             status: AppointmentStatus.PENDING, // Bot bookings start as pending
             price: 30, // Default price
             notes: 'Prenotato via WhatsApp Bot'
           };

           addAppointmentCallback(newApt);
           result = { success: true, appointmentId: newApt.id };
        }

        functionResponses.push({
          name: call.name,
          response: { result },
          id: call.id
        });
      }

      // Send Tool Outputs back to Gemini
      response = await botSession.sendMessage(functionResponses);
    }

    return response.text || "Non ho capito, puoi ripetere?";
  } catch (e) {
    console.error("Bot Error", e);
    return "Scusa, ho un problema tecnico momentaneo.";
  }
};