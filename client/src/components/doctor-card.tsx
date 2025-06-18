import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Star } from "lucide-react";
import type { DoctorWithDetails } from "@shared/schema";

interface DoctorCardProps {
  doctor: DoctorWithDetails;
  onBook?: (doctor: DoctorWithDetails) => void;
  showFullDetails?: boolean;
}

export default function DoctorCard({ doctor, onBook, showFullDetails = true }: DoctorCardProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'D';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-4">
          <Avatar className={showFullDetails ? "h-16 w-16" : "h-12 w-12"}>
            <AvatarImage src={doctor.user.profileImageUrl || ''} />
            <AvatarFallback className={showFullDetails ? "text-lg" : "text-sm"}>
              {getInitials(doctor.user.firstName, doctor.user.lastName)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className={`font-semibold text-gray-900 ${showFullDetails ? 'text-lg' : 'text-base'}`}>
                Dr. {doctor.user.firstName} {doctor.user.lastName}
              </h3>
              {onBook && (
                <Button 
                  size="sm" 
                  onClick={() => onBook(doctor)}
                  disabled={!doctor.isAvailable}
                  className="bg-medical-blue hover:bg-blue-700"
                >
                  Book
                </Button>
              )}
            </div>
            
            <p className="text-medical-blue font-medium mb-2">{doctor.specialization.name}</p>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span>{(doctor.rating / 10).toFixed(1)}</span>
              </div>
              <span>{doctor.experience} years exp.</span>
              {doctor.consultationFee && (
                <span className="font-medium">${(doctor.consultationFee / 100).toFixed(0)}</span>
              )}
            </div>
            
            {doctor.location && showFullDetails && (
              <div className="flex items-center space-x-2 mb-3">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">{doctor.location}</span>
              </div>
            )}
            
            {doctor.bio && showFullDetails && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{doctor.bio}</p>
            )}
            
            <div className="flex items-center justify-between">
              <Badge variant={doctor.isAvailable ? "default" : "secondary"}>
                {doctor.isAvailable ? "Available" : "Busy"}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
