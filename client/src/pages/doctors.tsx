import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Clock } from "lucide-react";
import type { DoctorWithDetails, Specialization } from "@shared/schema";
import BookingModal from "@/components/booking-modal";

export default function Doctors() {
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [searchLocation, setSearchLocation] = useState("");
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorWithDetails | null>(null);

  const { data: doctors, isLoading: doctorsLoading } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/doctors", selectedSpecialization],
    retry: false,
  });

  const { data: specializations } = useQuery<Specialization[]>({
    queryKey: ["/api/specializations"],
    retry: false,
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'D';
  };

  const handleBookAppointment = (doctor: DoctorWithDetails) => {
    setSelectedDoctor(doctor);
    setIsBookingModalOpen(true);
  };

  const filteredDoctors = doctors?.filter(doctor => {
    const matchesSpecialization = selectedSpecialization === "all" || doctor.specializationId.toString() === selectedSpecialization;
    const matchesLocation = !searchLocation || (doctor.location?.toLowerCase().includes(searchLocation.toLowerCase()) ?? false);
    return matchesSpecialization && matchesLocation;
  }) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Find Doctors</h1>
          <p className="text-gray-600 mt-2">Search for healthcare professionals by specialization and location</p>
        </div>

        {/* Search Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                  <SelectTrigger>
                    <SelectValue placeholder="All specializations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All specializations</SelectItem>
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
                <Input 
                  placeholder="Enter city or zip code" 
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <Button className="w-full bg-medical-blue hover:bg-blue-700">
                  Search Doctors
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-6">
          {doctorsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="h-16 w-16 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredDoctors && filteredDoctors.length > 0 ? (
            <>
              <div className="flex justify-between items-center">
                <p className="text-gray-600">
                  Found {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDoctors.map((doctor) => (
                  <Card key={doctor.id} className="hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="pt-6">
                      <div className="flex items-center space-x-4 mb-4">
                        <Avatar className="h-16 w-16">
                          <AvatarImage src={doctor.user.profileImageUrl || ''} />
                          <AvatarFallback className="text-lg">
                            {getInitials(doctor.user.firstName, doctor.user.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Dr. {doctor.user.firstName} {doctor.user.lastName}
                          </h3>
                          <p className="text-medical-blue font-medium">{doctor.specialization.name}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-gray-600">{doctor.rating ? (doctor.rating / 10).toFixed(1) : '4.5'}</span>
                            <span className="text-sm text-gray-400">•</span>
                            <span className="text-sm text-gray-600">{doctor.experience} years exp.</span>
                          </div>
                        </div>
                      </div>

                      {doctor.location && (
                        <div className="flex items-center space-x-2 mb-3">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{doctor.location}</span>
                        </div>
                      )}

                      {doctor.bio && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{doctor.bio}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant={doctor.isAvailable ? "default" : "secondary"}>
                            {doctor.isAvailable ? "Available" : "Busy"}
                          </Badge>
                          {doctor.consultationFee && (
                            <span className="text-sm font-medium text-gray-900">
                              ${(doctor.consultationFee / 100).toFixed(0)}
                            </span>
                          )}
                        </div>
                        <Button 
                          onClick={() => handleBookAppointment(doctor)}
                          disabled={!doctor.isAvailable}
                          className="bg-medical-blue hover:bg-blue-700"
                        >
                          Book Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No doctors found</h3>
                  <p className="text-gray-600">
                    Try adjusting your search criteria or browse all available doctors.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)}
        selectedDoctor={selectedDoctor}
      />
    </div>
  );
}
