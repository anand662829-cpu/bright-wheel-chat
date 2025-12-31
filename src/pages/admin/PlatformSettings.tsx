import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

const PlatformSettings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["platform-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("platform_settings").select("*");
      const settingsMap: Record<string, any> = {};
      data?.forEach(s => {
        settingsMap[s.key] = s.value;
      });
      return settingsMap;
    },
  });

  const updateSetting = useMutation({
    mutationFn: async ({ key, value, description }: { key: string; value: any; description?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("platform_settings")
        .upsert({
          key,
          value,
          description,
          updated_by: user?.id,
        }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform-settings"] });
      toast({ title: "Setting updated" });
    },
  });

  const [formValues, setFormValues] = useState<Record<string, any>>({});

  const handleSave = (key: string, description?: string) => {
    const value = formValues[key] ?? settings?.[key];
    updateSetting.mutate({ key, value, description });
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Settings</h1>
          <p className="text-muted-foreground">Configure global platform settings</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic platform configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Platform Name</label>
                <div className="flex gap-2">
                  <Input
                    value={formValues.platform_name ?? settings?.platform_name ?? ""}
                    onChange={(e) => setFormValues({ ...formValues, platform_name: e.target.value })}
                    placeholder="B2B Marketplace"
                  />
                  <Button onClick={() => handleSave("platform_name", "Platform display name")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Support Email</label>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    value={formValues.support_email ?? settings?.support_email ?? ""}
                    onChange={(e) => setFormValues({ ...formValues, support_email: e.target.value })}
                    placeholder="support@example.com"
                  />
                  <Button onClick={() => handleSave("support_email", "Platform support email")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Support Phone</label>
                <div className="flex gap-2">
                  <Input
                    value={formValues.support_phone ?? settings?.support_phone ?? ""}
                    onChange={(e) => setFormValues({ ...formValues, support_phone: e.target.value })}
                    placeholder="+91 9999999999"
                  />
                  <Button onClick={() => handleSave("support_phone", "Platform support phone")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lead Settings</CardTitle>
              <CardDescription>Configure lead distribution and expiry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Lead Expiry Days</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formValues.lead_expiry_days ?? settings?.lead_expiry_days ?? 7}
                    onChange={(e) => setFormValues({ ...formValues, lead_expiry_days: parseInt(e.target.value) })}
                  />
                  <Button onClick={() => handleSave("lead_expiry_days", "Days before a lead expires")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Max Leads Per Seller Per Day</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formValues.max_leads_per_day ?? settings?.max_leads_per_day ?? 50}
                    onChange={(e) => setFormValues({ ...formValues, max_leads_per_day: parseInt(e.target.value) })}
                  />
                  <Button onClick={() => handleSave("max_leads_per_day", "Maximum leads a seller can receive per day")}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable platform features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Seller Registration</p>
                  <p className="text-sm text-muted-foreground">Allow new sellers to register</p>
                </div>
                <Switch
                  checked={formValues.enable_seller_registration ?? settings?.enable_seller_registration ?? true}
                  onCheckedChange={(checked) => {
                    setFormValues({ ...formValues, enable_seller_registration: checked });
                    updateSetting.mutate({ 
                      key: "enable_seller_registration", 
                      value: checked,
                      description: "Allow new seller registrations"
                    });
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Buyer Requirements</p>
                  <p className="text-sm text-muted-foreground">Allow buyers to post requirements</p>
                </div>
                <Switch
                  checked={formValues.enable_requirements ?? settings?.enable_requirements ?? true}
                  onCheckedChange={(checked) => {
                    setFormValues({ ...formValues, enable_requirements: checked });
                    updateSetting.mutate({ 
                      key: "enable_requirements", 
                      value: checked,
                      description: "Allow buyers to post requirements"
                    });
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Maintenance Mode</p>
                  <p className="text-sm text-muted-foreground">Show maintenance page to users</p>
                </div>
                <Switch
                  checked={formValues.maintenance_mode ?? settings?.maintenance_mode ?? false}
                  onCheckedChange={(checked) => {
                    setFormValues({ ...formValues, maintenance_mode: checked });
                    updateSetting.mutate({ 
                      key: "maintenance_mode", 
                      value: checked,
                      description: "Platform maintenance mode"
                    });
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PlatformSettings;
