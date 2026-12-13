import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";

interface FarmerStatsProps {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export const FarmerStats = ({ totalProducts, activeProducts, totalOrders, totalRevenue }: FarmerStatsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Jami mahsulotlar</CardTitle>
          <Package className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold tracking-tight">{totalProducts}</div>
          <p className="text-xs text-muted-foreground">{activeProducts} faol</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Buyurtmalar</CardTitle>
          <ShoppingCart className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold tracking-tight">{totalOrders}</div>
          <p className="text-xs text-muted-foreground">Jami buyurtmalar soni</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Daromad</CardTitle>
          <DollarSign className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold tracking-tight">{totalRevenue.toLocaleString()} so'm</div>
          <p className="text-xs text-muted-foreground">Jami daromad</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">O'rtacha</CardTitle>
          <TrendingUp className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold tracking-tight">
            {totalOrders > 0 ? Math.round(totalRevenue / totalOrders).toLocaleString() : 0} so'm
          </div>
          <p className="text-xs text-muted-foreground">Har bir buyurtma</p>
        </CardContent>
      </Card>
    </div>
  );
};
