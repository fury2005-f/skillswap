import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, CreditCard, Star, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BuyPointsDialogProps {
  children: React.ReactNode;
}

const BuyPointsDialog = ({ children }: BuyPointsDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const pointsPackages = [
    {
      id: "starter",
      name: "Starter Pack",
      points: 500,
      price: 4.99,
      description: "Perfect for a few learning sessions",
      icon: <Trophy className="h-6 w-6 text-blue-500" />,
      popular: false
    },
    {
      id: "popular",
      name: "Popular Pack",
      points: 1200,
      price: 9.99,
      description: "Most chosen by learners",
      icon: <Star className="h-6 w-6 text-yellow-500" />,
      popular: true
    },
    {
      id: "premium",
      name: "Premium Pack",
      points: 2500,
      price: 19.99,
      description: "For serious skill development",
      icon: <Crown className="h-6 w-6 text-purple-500" />,
      popular: false
    }
  ];

  const handlePurchase = async (packageId: string) => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsOpen(false);
      toast({
        title: "Demo only",
        description: "No payment was taken and no points were added.",
      });
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-2xl">
            <CreditCard className="h-6 w-6 text-primary" />
            <span>Buy Points</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {pointsPackages.map((pkg) => (
            <Card 
              key={pkg.id} 
              className={`relative transition-all hover:shadow-lg ${
                pkg.popular ? 'border-primary shadow-primary/20' : ''
              }`}
            >
              {pkg.popular && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary">
                  Most Popular
                </Badge>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-3">
                  {pkg.icon}
                </div>
                <CardTitle className="text-xl">{pkg.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{pkg.description}</p>
              </CardHeader>
              
              <CardContent className="text-center">
                <div className="mb-4">
                  <div className="text-3xl font-bold text-primary">
                    {pkg.points.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">points</div>
                </div>
                
                <div className="mb-6">
                  <div className="text-2xl font-bold text-foreground">
                    ${pkg.price}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ${(pkg.price / pkg.points * 100).toFixed(2)} per 100 points
                  </div>
                </div>
                
                <Button 
                  className="w-full"
                  variant={pkg.popular ? "default" : "outline"}
                  onClick={() => handlePurchase(pkg.id)}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Purchase"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-8 p-4 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">💡 Why buy points?</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Access premium mentoring sessions</li>
            <li>• Learn from experts in your field</li>
            <li>• Get personalized guidance and feedback</li>
            <li>• Support the SkillSwap community</li>
          </ul>
        </div>
        
        <div className="mt-4 text-center text-xs text-muted-foreground">
          Demo only: payments are not connected.
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BuyPointsDialog;