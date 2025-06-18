import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, MapPin } from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

interface AppointmentCardProps {
  appointment: AppointmentWithDetails;
  showActions?: boolean;
  onCancel?: (appointment: AppointmentWithDetails) => void;
  onReschedule?: (appointment: AppointmentWithDetails) => void;
}

export default function AppointmentCard({ 
  appointment, 
  showActions = false, 
  onCancel, 
  onReschedule 
}: AppointmentCardProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'D';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={appointment.doctor.user.profileImageUrl || ''} />
              <AvatarFallback>
                {getInitials(appointment.doctor.user.firstName, appointment.doctor.user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium text-gray-900">
                Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
              </h3>
              <p className="text-sm text-gray-600">{appointment.doctor.specialization.name}</p>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(appointment.appointmentDate)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatTime(appointment.appointmentTime)}</span>
                </div>
                {appointment.doctor.location && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{appointment.doctor.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(appointment.status)}>
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
            </Badge>
            {showActions && (
              <div className="flex space-x-1">
                {onReschedule && (
                  <Button size="sm" variant="outline" onClick={() => onReschedule(appointment)}>
                    Reschedule
                  </Button>
                )}
                {onCancel && (appointment.status === 'pending' || appointment.status === 'confirmed') && (
                  <Button size="sm" variant="outline" onClick={() => onCancel(appointment)}>
                    Cancel
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
        {appointment.reason && (
          <div className="mt-3 p-3 bg-gray-50 rounded-md">
            <p className="text-sm text-gray-700">
              <strong>Reason:</strong> {appointment.reason}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
