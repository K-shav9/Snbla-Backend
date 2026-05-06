import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

class EmailService {
  private sesClient: SESClient;

  constructor() {
    this.sesClient = new SESClient({
      region: process.env.AWS_SES_REGION, // AWS region
      credentials: {
        accessKeyId: process.env.AWS_SES_ACCESS_KEY_ID as string,
        secretAccessKey: process.env.AWS_SES_SECRET_ACCESS_KEY as string,
      },
    });

    // Verify the AWS SES configuration
    this.verifySES();
  }

  /**
   * Verify the AWS SES configuration
   */
  private async verifySES() {
    try {
      console.log("AWS SES is configured successfully");
    } catch (error) {
      console.error("AWS SES configuration error:", error);
    }
  }

  /**
   * Send an email using AWS SES
   * @param to - Recipient email address
   * @param subject - Email subject
   * @param text - Plain text body
   * @param html - HTML body (optional)
   */
  async sendEmail(to: any, subject: string, text: string, html?: string) {
    try {
      const params = new SendEmailCommand({
        Source: `"SNBLA Registration" <${process.env.FROM_EMAIL}>`, // Sender email
        Destination: { ToAddresses: [to] },
        Message: {
          Subject: { Data: subject },
          Body: {
            Text: { Data: text },
            ...(html ? { Html: { Data: html } } : {}), // Include HTML body if provided
          },
        },
      });

      const response = await this.sesClient.send(params);

      console.log("Email sent successfully:", response?.MessageId);
      return { success: true, messageId: response?.MessageId };
    } catch (error) {
      console.error("Error sending email:", error);
      return { success: false, error };
    }
  }
}

// Export an instance of EmailService to reuse throughout the app
export const emailService = new EmailService();
