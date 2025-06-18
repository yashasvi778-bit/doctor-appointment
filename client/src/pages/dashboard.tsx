import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Search, FileText, Clock, CheckCircle, AlertCircle } from "lucide-react";
import BookingModal from "@/components/booking-modal";
import { useState } from "react";
import type { AppointmentWithDetails, DoctorWithDetails, Specialization } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: upcomingAppointments, isLoading: appointmentsLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments/upcoming"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: featuredDoctors, isLoading: doctorsLoading } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/doctors"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: specializations, isLoading: specializationsLoading } = useQuery<Specialization[]>({
    queryKey: ["/api/specializations"],
    enabled: isAuthenticated,
    retry: false,
  });

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">Loading...</div>
    </div>;
  }

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'U';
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
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Welcome back, {user?.firstName || 'there'}
          </h1>
          <p className="text-gray-600">Manage your appointments and health information</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Button
            onClick={() => setIsBookingModalOpen(true)}
            className="bg-medical-blue text-white p-6 rounded-lg shadow-sm hover:bg-blue-700 transition-colors duration-200 h-auto flex-col items-center justify-center space-y-3"
          >
            <Calendar className="h-8 w-8" />
            <div className="text-center">
              <h3 className="text-lg font-medium">Book Appointment</h3>
              <p className="text-blue-100 text-sm mt-1">Schedule with a doctor</p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 h-auto flex-col items-center justify-center space-y-3"
          >
            <Search className="h-8 w-8 text-gray-600" />
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Find Doctors</h3>
              <p className="text-gray-600 text-sm mt-1">Search by specialization</p>
            </div>
          </Button>

          <Button
            variant="outline"
            className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 h-auto flex-col items-center justify-center space-y-3"
          >
            <FileText className="h-8 w-8 text-gray-600" />
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900">Medical Records</h3>
              <p className="text-gray-600 text-sm mt-1">View your history</p>
            </div>
          </Button>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming Appointments */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse flex items-center space-x-4 p-4 border border-gray-100 rounded-lg">
                      <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : upcomingAppointments && upcomingAppointments.length > 0 ? (
                <div className="space-y-4">
                  {upcomingAppointments.slice(0, 3).map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Avatar>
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
                          <p className="text-sm text-gray-600">
                            {formatDate(appointment.appointmentDate)} at {formatTime(appointment.appointmentTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(appointment.status)}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full">
                    View All Appointments
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No upcoming appointments</p>
                  <Button 
                    onClick={() => setIsBookingModalOpen(true)}
                    className="mt-4 bg-medical-blue hover:bg-blue-700"
                  >
                    Book Your First Appointment
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Doctor Search & Booking */}
          <Card>
            <CardHeader>
              <CardTitle>Find a Doctor</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select specialization" />
                    </SelectTrigger>
                    <SelectContent>
                      {specializations?.map((spec) => (
                        <SelectItem key={spec.id} value={spec.id.toString()}>
                          {spec.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <Input placeholder="Enter city or zip code" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date</label>
                  <Input type="date" />
                </div>

                <Button className="w-full bg-medical-blue hover:bg-blue-700">
                  Search Doctors
                </Button>
              </div>

              {/* Featured Doctors */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Featured Doctors</h3>
                
                {doctorsLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="animate-pulse flex items-center justify-between py-3">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                          <div className="space-y-1">
                            <div className="h-4 bg-gray-200 rounded w-24"></div>
                            <div className="h-3 bg-gray-200 rounded w-20"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : featuredDoctors && featuredDoctors.length > 0 ? (
                  <div className="space-y-3">
                    {featuredDoctors.slice(0, 3).map((doctor) => (
                      <div key={doctor.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={doctor.user.profileImageUrl || ''} />
                            <AvatarFallback>
                              {getInitials(doctor.user.firstName, doctor.user.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              Dr. {doctor.user.firstName} {doctor.user.lastName}
                            </h4>
                            <p className="text-xs text-gray-600">
                              {doctor.specialization.name} • {(doctor.rating / 10).toFixed(1)}★
                            </p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline" className="text-medical-blue hover:text-blue-700">
                          Book
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-sm">No doctors available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flow-root">
              <ul className="-mb-8">
                {upcomingAppointments && upcomingAppointments.length > 0 ? (
                  upcomingAppointments.slice(0, 3).map((appointment, index) => (
                    <li key={appointment.id}>
                      <div className="relative pb-8">
                        {index !== upcomingAppointments.slice(0, 3).length - 1 && (
                          <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                        )}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                              appointment.status === 'confirmed' ? 'bg-green-500' : 
                              appointment.status === 'pending' ? 'bg-yellow-500' : 
                              'bg-blue-500'
                            }`}>
                              {appointment.status === 'confirmed' ? (
                                <CheckCircle className="h-4 w-4 text-white" />
                              ) : appointment.status === 'pending' ? (
                                <AlertCircle className="h-4 w-4 text-white" />
                              ) : (
                                <Calendar className="h-4 w-4 text-white" />
                              )}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-sm text-gray-900">
                                Appointment with{' '}
                                <span className="font-medium">
                                  Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
                                </span>{' '}
                                {appointment.status === 'confirmed' ? 'confirmed' : 
                                 appointment.status === 'pending' ? 'pending' : 'scheduled'}
                              </p>
                            </div>
                            <div className="text-right text-sm whitespace-nowrap text-gray-500">
                              <time>{formatDate(appointment.appointmentDate)}</time>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="text-center py-8 text-gray-600">No recent activity</li>
                )}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
      />
    </div>
  );
}
