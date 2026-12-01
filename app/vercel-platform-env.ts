export const env = process.env as unknown as {
  LEAD_ASSESSMENT_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  PIPEDRIVE_COMPANY_DOMAIN?: string;
  PIPEDRIVE_API_TOKEN?: string;
  CAL_WEBHOOK_SECRET?: string;
};
