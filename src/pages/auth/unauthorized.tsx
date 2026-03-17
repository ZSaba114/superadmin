import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowLeft } from "lucide-react";

interface UnauthorizedProps {
  message?: string;
  showBackButton?: boolean;
}

const Unauthorized = ({ 
  message = "You don't have permission to access this resource.", 
  showBackButton = true 
}: UnauthorizedProps) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-red-100 rounded-full">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-stone-900 mb-2">
          Access Denied
        </h1>
        
        <p className="text-stone-600 mb-6">
          {message}
        </p>
        
        {showBackButton && (
          <Button 
            onClick={() => navigate(-1)}
            variant="outline"
            className="w-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        )}
      </Card>
    </div>
  );
};

export default Unauthorized;
