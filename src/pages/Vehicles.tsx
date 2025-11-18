import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

const Vehicles = () => {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Vehicles</h1>
          <p className="text-muted-foreground">Manage vehicle records and service history</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <Construction className="h-12 w-12 mx-auto text-muted-foreground" />
            <p className="text-muted-foreground">This page is under construction</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Vehicles;
