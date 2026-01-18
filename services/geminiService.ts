import { GoogleGenAI } from "@google/genai";
import { Appointment } from "../types";
import { mcpService } from "./mcpService";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeSchedule = async (appointments: Appointment[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Chiave API mancante. Impossibile analizzare l'agenda.";

  const today = new Date().toLocaleDateString('it-IT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  const prompt = `
    Sei un assistente virtuale intelligente per un parrucchiere professionista.
    Oggi è: ${today}.
    
    Analizza i seguenti appuntamenti del giorno (in formato JSON) e fornisci un breve riassunto "Executive Summary" per il parrucchiere.
    
    Regole:
    1. Identifica eventuali "buchi" (gaps) significativi nell'orario dove si potrebbe inserire un cliente last-minute.
    2. Segnala clienti con note particolari (es. allergie).
    3. Calcola il totale stimato dell'incasso.
    4. Usa un tono professionale ma amichevole, in Italiano.
    5. Non usare markdown complesso, usa solo testo semplice e liste puntate.

    Dati Appuntamenti:
    ${JSON.stringify(appointments)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Non sono riuscito ad analizzare l'agenda.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Errore durante l'analisi dell'agenda. Verifica la connessione.";
  }
};

// Maintains a simple in-memory history for this session demo
let chatSession: any = null;

export const chatWithAssistant = async (historyMessages: any[], newMessage: string, contextData: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Servizio AI non disponibile.";

  const systemInstruction = `
    Sei l'assistente digitale di un salone di bellezza "SalonSync".
    
    HAI ACCESSO AI SEGUENTI STRUMENTI (via MCP/n8n):
    1. Controllo disponibilità calendario.
    2. Aggiornamento stato appuntamenti.
    
    Quando l'utente chiede di verificare orari o modificare appuntamenti, USA GLI STRUMENTI FORNITI.
    
    Contesto Appuntamenti di oggi:
    ${contextData}
  `;

  // Get tools from our MCP Bridge
  const mcpTools = mcpService.getTools();
  
  // Format for Gemini
  const toolsConfig = [{
    functionDeclarations: mcpTools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters
    }))
  }];

  try {
    // Re-create chat session if needed to ensure fresh config/system instruction
    if (!chatSession) {
      chatSession = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: { 
          systemInstruction,
          tools: toolsConfig
        }
      });
    }

    // 1. Send user message
    let response = await chatSession.sendMessage({ message: newMessage });
    
    // 2. Loop to handle function calls (MCP Tools)
    // Gemini 2.5/3 models may return multiple function calls in sequence
    while (response.functionCalls && response.functionCalls.length > 0) {
      const functionResponses = [];
      
      for (const call of response.functionCalls) {
        // Call the MCP Service (n8n bridge)
        const result = await mcpService.callTool(call.name, call.args);
        
        functionResponses.push({
          name: call.name,
          response: { result: result },
          id: call.id
        });
      }

      // Send the tool results back to Gemini
      response = await chatSession.sendMessage(functionResponses);
    }

    return response.text || "Nessuna risposta generata.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    // Reset session on error
    chatSession = null;
    return "Ho riscontrato un errore di connessione con gli strumenti MCP.";
  }
};