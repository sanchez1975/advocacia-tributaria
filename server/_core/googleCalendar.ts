import { google } from "googleapis";
import { ENV } from "./env";

/**
 * Helper para integração com Google Calendar
 * Nota: Para usar em produção, configure as credenciais do Google Calendar
 * no painel de administração do Manus
 */

export async function createCalendarEvent(options: {
  clientEmail?: string;
  privateKey?: string;
  calendarId?: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  attendeeEmail: string;
}) {
  // Se as credenciais não estiverem configuradas, apenas log
  if (!options.clientEmail || !options.privateKey || !options.calendarId) {
    console.warn("[Google Calendar] Credenciais não configuradas. Agendamento simulado.");
    return {
      success: true,
      eventId: `simulated-${Date.now()}`,
      message: "Agendamento simulado (configure Google Calendar para ativar)",
    };
  }

  try {
    const auth = new google.auth.JWT({
      email: options.clientEmail,
      key: options.privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });

    const calendar = google.calendar({ version: "v3", auth });

    const event = {
      summary: options.title,
      description: options.description,
      start: {
        dateTime: options.startTime.toISOString(),
        timeZone: "America/Sao_Paulo",
      },
      end: {
        dateTime: options.endTime.toISOString(),
        timeZone: "America/Sao_Paulo",
      },
      attendees: [
        { email: options.attendeeEmail },
        { email: options.clientEmail },
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 }, // 1 dia antes
          { method: "popup", minutes: 30 }, // 30 minutos antes
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: options.calendarId,
      requestBody: event,
    });

    console.log("[Google Calendar] Evento criado:", response.data.id);
    return {
      success: true,
      eventId: response.data.id,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    console.error("[Google Calendar] Erro ao criar evento:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}

export async function updateCalendarEvent(options: {
  clientEmail?: string;
  privateKey?: string;
  calendarId?: string;
  eventId: string;
  title?: string;
  description?: string;
  startTime?: Date;
  endTime?: Date;
}) {
  if (!options.clientEmail || !options.privateKey || !options.calendarId) {
    console.warn("[Google Calendar] Credenciais não configuradas. Atualização simulada.");
    return { success: true, message: "Atualização simulada" };
  }

  try {
    const auth = new google.auth.JWT({
      email: options.clientEmail,
      key: options.privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });

    const calendar = google.calendar({ version: "v3", auth });

    const updates: Record<string, any> = {};
    if (options.title) updates.summary = options.title;
    if (options.description) updates.description = options.description;
    if (options.startTime) {
      updates.start = {
        dateTime: options.startTime.toISOString(),
        timeZone: "America/Sao_Paulo",
      };
    }
    if (options.endTime) {
      updates.end = {
        dateTime: options.endTime.toISOString(),
        timeZone: "America/Sao_Paulo",
      };
    }

    await calendar.events.update({
      calendarId: options.calendarId,
      eventId: options.eventId,
      requestBody: updates,
    });

    console.log("[Google Calendar] Evento atualizado:", options.eventId);
    return { success: true };
  } catch (error) {
    console.error("[Google Calendar] Erro ao atualizar evento:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}

export async function deleteCalendarEvent(options: {
  clientEmail?: string;
  privateKey?: string;
  calendarId?: string;
  eventId: string;
}) {
  if (!options.clientEmail || !options.privateKey || !options.calendarId) {
    console.warn("[Google Calendar] Credenciais não configuradas. Exclusão simulada.");
    return { success: true, message: "Exclusão simulada" };
  }

  try {
    const auth = new google.auth.JWT({
      email: options.clientEmail,
      key: options.privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar"],
    });

    const calendar = google.calendar({ version: "v3", auth });

    await calendar.events.delete({
      calendarId: options.calendarId,
      eventId: options.eventId,
    });

    console.log("[Google Calendar] Evento deletado:", options.eventId);
    return { success: true };
  } catch (error) {
    console.error("[Google Calendar] Erro ao deletar evento:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}
