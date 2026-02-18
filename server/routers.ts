import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { createContact, getContacts, updateContactStatus, createEmailTemplate, getEmailTemplates, getEmailTemplateById, updateEmailTemplate, deleteEmailTemplate } from "./db";
import { sendContactNotificationEmail } from "./_core/email";
import { ENV } from "./_core/env";
import { createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } from "./_core/googleCalendar";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  contacts: router({
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          message: z.string().min(1),
          origin: z.enum(["google", "linkedin", "indicacao", "redes-sociais", "outro"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createContact({
          name: input.name,
          email: input.email,
          phone: input.phone || null,
          message: input.message,
          origin: input.origin || "outro",
          status: "novo",
        });
        
        if (ENV.resendApiKey) {
          await sendContactNotificationEmail("sanchez.pereira@adv.oabsp.org.br", {
            name: input.name,
            email: input.email,
            phone: input.phone,
            message: input.message,
          });
        }
        
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Acesso negado");
      }
      return await getContacts(100);
    }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["novo", "respondido", "arquivado"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        await updateContactStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  schedule: router({
    createAppointment: protectedProcedure
      .input(
        z.object({
          contactId: z.number(),
          contactName: z.string(),
          contactEmail: z.string().email(),
          title: z.string(),
          description: z.string(),
          startTime: z.date(),
          endTime: z.date(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        
        const result = await createCalendarEvent({
          title: input.title,
          description: input.description,
          startTime: input.startTime,
          endTime: input.endTime,
          attendeeEmail: input.contactEmail,
        });
        
        return result;
      }),

    updateAppointment: protectedProcedure
      .input(
        z.object({
          eventId: z.string(),
          title: z.string().optional(),
          description: z.string().optional(),
          startTime: z.date().optional(),
          endTime: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        
        const result = await updateCalendarEvent({
          eventId: input.eventId,
          title: input.title,
          description: input.description,
          startTime: input.startTime,
          endTime: input.endTime,
        });
        
        return result;
      }),

    deleteAppointment: protectedProcedure
      .input(z.object({ eventId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        
        const result = await deleteCalendarEvent({
          eventId: input.eventId,
        });
        
        return result;
      }),
  }),

  templates: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Acesso negado");
      }
      return await getEmailTemplates();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        return await getEmailTemplateById(input.id);
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          subject: z.string().min(1),
          body: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        await createEmailTemplate(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          subject: z.string().min(1).optional(),
          body: z.string().min(1).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        const { id, ...updates } = input;
        await updateEmailTemplate(id, updates);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Acesso negado");
        }
        await deleteEmailTemplate(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
