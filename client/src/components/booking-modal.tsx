import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { DoctorWithDetails, Specialization } from "@shared/schema";

const bookingSchema = z.object({
  doctorId: z.string().min(1, "Please select a doctor"),
  appointmentDate: z.string().min(1, "Please select a date"),
  appointmentTime: z.string().min(1, "Please select a time"),
  reason: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDoctor?: DoctorWithDetails | null;
}

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
];

export default function BookingModal({ isOpen, onClose, selectedDoctor }: BookingModalProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);

  const { data: doctors } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/doctors"],
    enabled: isOpen && !selectedDoctor,
    retry: false,
  });

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      doctorId: selectedDoctor?.id.toString() || "",
      appointmentDate: "",
      appointmentTime: "",
      reason: "",
    },
  });

  // Update form when selectedDoctor changes
  useEffect(() => {
    if (selectedDoctor) {
      form.setValue("doctorId", selectedDoctor.id.toString());
    }
  }, [selectedDoctor, form]);

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      await apiRequest("POST", "/api/appointments", {
        doctorId: parseInt(data.doctorId),
        appointmentDate: data.appointmentDate,
        appointmentTime: data.appointmentTime,
        reason: data.reason || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments/upcoming"] });
      toast({
        title: "Appointment Booked",
        description: "Your appointment has been successfully scheduled.",
      });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to book appointment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    onClose();
    setStep(1);
    form.reset();
  };

  const onSubmit = (data: BookingFormData) => {
    console.log("Form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    
    if (step === 1) {
      // Validate required fields for step 1
      const errors = form.formState.errors;
      if (errors.doctorId || errors.appointmentDate || errors.appointmentTime) {
        toast({
          title: "Form Validation Error",
          description: "Please fix the errors in the form",
          variant: "destructive",
        });
        return;
      }
      
      if (!data.doctorId || !data.appointmentDate || !data.appointmentTime) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }
      setStep(2);
    } else {
      bookingMutation.mutate(data);
    }
  };

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || 'D';
  };

  const selectedDoctorId = form.watch("doctorId");
  const currentDoctor = selectedDoctor || doctors?.find(d => d.id.toString() === selectedDoctorId);

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];
  
  // Get maximum date (3 months from now)
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);
  const maxDateString = maxDate.toISOString().split('T')[0];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Select Doctor & Date" : "Confirm Appointment"}
          </DialogTitle>
          <DialogDescription>
            {step === 1 
              ? "Choose your preferred doctor and appointment date"
              : "Review your appointment details before confirming"
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {step === 1 ? (
              <>
                {!selectedDoctor && (
                  <FormField
                    control={form.control}
                    name="doctorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Doctor</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a doctor" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {doctors?.map((doctor) => (
                              <SelectItem key={doctor.id} value={doctor.id.toString()}>
                                Dr. {doctor.user.firstName} {doctor.user.lastName} - {doctor.specialization.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="appointmentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            min={today}
                            max={maxDateString}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="appointmentTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>
                                {(() => {
                                  const [hours, minutes] = time.split(':');
                                  const hour = parseInt(hours);
                                  const ampm = hour >= 12 ? 'PM' : 'AM';
                                  const displayHour = hour % 12 || 12;
                                  return `${displayHour}:${minutes} ${ampm}`;
                                })()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for visit (optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description of your concern..."
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            ) : (
              <>
                {/* Confirmation Step */}
                {currentDoctor && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <Avatar>
                        <AvatarImage src={currentDoctor.user.profileImageUrl || ''} />
                        <AvatarFallback>
                          {getInitials(currentDoctor.user.firstName, currentDoctor.user.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">
                          Dr. {currentDoctor.user.firstName} {currentDoctor.user.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{currentDoctor.specialization.name}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="font-medium">
                          {new Date(form.getValues("appointmentDate")).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium">
                          {(() => {
                            const time = form.getValues("appointmentTime");
                            const [hours, minutes] = time.split(':');
                            const hour = parseInt(hours);
                            const ampm = hour >= 12 ? 'PM' : 'AM';
                            const displayHour = hour % 12 || 12;
                            return `${displayHour}:${minutes} ${ampm}`;
                          })()}
                        </span>
                      </div>
                      {form.getValues("reason") && (
                        <div className="pt-2 border-t">
                          <span className="text-gray-600">Reason:</span>
                          <p className="mt-1">{form.getValues("reason")}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            <DialogFooter className="flex-col sm:flex-row gap-2">
              {step === 2 && (
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
              )}
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-medical-blue hover:bg-blue-700"
                disabled={bookingMutation.isPending}
              >
                {bookingMutation.isPending 
                  ? "Booking..." 
                  : step === 1 
                  ? "Continue" 
                  : "Book Appointment"
                }
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
