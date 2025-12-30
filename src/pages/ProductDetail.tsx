import { MarketplaceLayout } from "@/components/layouts/MarketplaceLayout";
import { Card, CardContent } from "@/components/ui/card";

export default function ProductDetail() {
  return (
    <MarketplaceLayout>
      <div className="container mx-auto px-4 py-8">
        <Card><CardContent className="p-12 text-center">
          <p className="text-muted-foreground">Product detail page - Coming soon</p>
        </CardContent></Card>
      </div>
    </MarketplaceLayout>
  );
}
