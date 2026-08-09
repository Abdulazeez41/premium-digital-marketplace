import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/lib/db";

const settingMeta: Record<string, { label: string; description: string; sensitive?: boolean }> = {
  currency: {
    label: "Default currency",
    description: "Currency used for product prices and order totals.",
  },
  paystack_public_key: {
    label: "Paystack public key",
    description: "Public checkout key used by the payment experience.",
    sensitive: true,
  },
  site_name: {
    label: "Platform name",
    description: "Display name used across the marketplace experience.",
  },
  support_email: {
    label: "Support email",
    description: "Customer-facing email for purchase and account support.",
  },
};

function formatSettingValue(key: string, value: string) {
  if (settingMeta[key]?.sensitive && value.length > 12) {
    return `${value.slice(0, 8)}••••••${value.slice(-4)}`;
  }

  return value;
}

export default async function AdminSettingsPage() {
  const settings = await db.siteSetting.findMany({ orderBy: { key: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7A1F2B]">
          Platform controls
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Admin settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-[#666666]">
          Review core platform configuration. Payment secrets should remain in
          environment variables, not visible dashboard content.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {settings.map((setting) => {
          const meta = settingMeta[setting.key] || {
            label: setting.key.replaceAll("_", " "),
            description: "Platform configuration value.",
          };

          return (
            <Card key={setting.id}>
              <CardContent className="space-y-3 p-6">
                <div>
                  <p className="text-sm font-semibold text-[#1F1F1F]">
                    {meta.label}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#666666]">
                    {meta.description}
                  </p>
                </div>
                <p className="break-all rounded-2xl border border-[#ECECEC] bg-white/55 px-4 py-3 font-mono text-sm text-[#1F1F1F]">
                  {formatSettingValue(setting.key, setting.value)}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}