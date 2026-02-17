import { Resend } from "resend";
import { ENV } from "./env";

const resend = new Resend(ENV.resendApiKey);

export async function sendContactNotificationEmail(
  lawyerEmail: string,
  contactData: {
    name: string;
    email: string;
    phone?: string | null;
    message: string;
  }
) {
  if (!ENV.resendApiKey) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping email notification");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: "Advocacia Tributária <noreply@advocacia-tributaria.com>",
      to: lawyerEmail,
      subject: `Novo Contato: ${contactData.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0F4C75;">Novo Contato Recebido</h2>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Nome:</strong> ${escapeHtml(contactData.name)}</p>
            <p><strong>Email:</strong> <a href="mailto:${escapeHtml(contactData.email)}">${escapeHtml(contactData.email)}</a></p>
            ${contactData.phone ? `<p><strong>Telefone:</strong> <a href="tel:${escapeHtml(contactData.phone)}">${escapeHtml(contactData.phone)}</a></p>` : ""}
            <p><strong>Mensagem:</strong></p>
            <p style="white-space: pre-wrap; background-color: white; padding: 10px; border-radius: 4px;">
              ${escapeHtml(contactData.message)}
            </p>
          </div>

          <div style="background-color: #E8714F; color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <a href="https://advocacia-tributaria.manus.space/admin/contacts" style="color: white; text-decoration: none; font-weight: bold;">
              Ver no Painel Administrativo
            </a>
          </div>

          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            Este é um email automático. Não responda a este email.
          </p>
        </div>
      `,
    });

    if (result.error) {
      console.error("[Email] Failed to send notification:", result.error);
      return { success: false, error: result.error.message };
    }

    console.log("[Email] Notification sent successfully:", result.data?.id);
    return { success: true, messageId: result.data?.id };
  } catch (error) {
    console.error("[Email] Error sending notification:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m] || m);
}
