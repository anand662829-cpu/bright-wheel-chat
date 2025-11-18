import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

const JobCards = () => {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Job Cards</h1>
          <p className="text-muted-foreground">Track service workflow and job progress</p>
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

export default JobCards;
