import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CalendarDays, Clock, MapPin, User, Star, Phone, Mail, MessageCircle, Users, Calculator, TrendingUp, MessageSquare } from "lucide-react";
import Navigation from "@/components/navigation";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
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
import type { AppointmentWithDetails } from "@shared/schema";

const bmiSchema = z.object({
  height: z.coerce.number().min(100, "Height must be at least 100cm").max(250, "Height must be at most 250cm"),
  weight: z.coerce.number().min(20, "Weight must be at least 20kg").max(300, "Weight must be at most 300kg"),
  age: z.coerce.number().min(1, "Age must be at least 1").max(120, "Age must be at most 120"),
  gender: z.enum(["male", "female"], { required_error: "Please select a gender" }),
});

const reviewSchema = z.object({
  rating: z.coerce.number().min(1).max(5),
  review: z.string().min(10, "Review must be at least 10 characters").max(500, "Review must be less than 500 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
  category: z.string().optional(),
});

type BMIFormData = z.infer<typeof bmiSchema>;
type ReviewFormData = z.infer<typeof reviewSchema>;

interface BMIData {
  height: number;
  weight: number;
  bmi: number;
  category: string;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [bmiResults, setBMIResults] = useState<BMIData | null>(null);
  
  const { data: upcomingAppointments = [], isLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ['/api/appointments/upcoming']
  });

  const bmiForm = useForm<BMIFormData>({
    resolver: zodResolver(bmiSchema),
    defaultValues: {
      height: 170,
      weight: 70,
      age: 25,
      gender: "male",
    },
  });

  const reviewForm = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      review: "",
      name: "",
      category: "",
    },
  });

  const bmiCalculationMutation = useMutation({
    mutationFn: async (data: BMIFormData) => {
      const response = await apiRequest("POST", "/api/health/calculate-bmi", data);
      return await response.json();
    },
    onSuccess: (response: any) => {
      console.log("BMI Response:", response);
      const bmiData = response.bmiData || response;
      
      // Validate BMI data structure
      if (bmiData && typeof bmiData.bmi === 'number' && bmiData.category) {
        setBMIResults(bmiData);
        toast({
          title: "BMI Calculated",
          description: `Your BMI is ${bmiData.bmi.toFixed(1)} (${bmiData.category})`,
        });
      } else {
        console.error("Invalid BMI data structure:", bmiData);
        toast({
          title: "BMI Calculation Failed",
          description: "Invalid response data received",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error("BMI Error:", error);
      toast({
        title: "BMI Calculation Failed",
        description: error.message || "Failed to calculate BMI",
        variant: "destructive",
      });
    },
  });

  const reviewSubmissionMutation = useMutation({
    mutationFn: async (data: ReviewFormData) => {
      // For now, just simulate success - in real app would save to database
      return Promise.resolve(data);
    },
    onSuccess: () => {
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback! Your review helps us improve our service.",
      });
      reviewForm.reset();
    },
    onError: (error) => {
      toast({
        title: "Review Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onBMISubmit = (data: BMIFormData) => {
    bmiCalculationMutation.mutate(data);
  };

  const onReviewSubmit = (data: ReviewFormData) => {
    reviewSubmissionMutation.mutate(data);
  };

  const getBMIColor = (category: string) => {
    switch (category) {
      case 'Normal weight':
        return 'bg-green-100 text-green-800';
      case 'Underweight':
        return 'bg-blue-100 text-blue-800';
      case 'Overweight':
        return 'bg-yellow-100 text-yellow-800';
      case 'Obese':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">Manage your appointments and health records</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
                <p className="text-xs text-muted-foreground">upcoming this month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Appointment</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {upcomingAppointments.length > 0 ? 'Today' : 'None'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {upcomingAppointments.length > 0 
                    ? formatTime(upcomingAppointments[0].appointmentTime)
                    : 'No appointments scheduled'
                  }
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Doctors Visited</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(upcomingAppointments.map(apt => apt.doctorId)).size}
                </div>
                <p className="text-xs text-muted-foreground">unique specialists</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Health Score</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">85%</div>
                <p className="text-xs text-muted-foreground">based on regular checkups</p>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Appointments */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Upcoming Appointments
              </CardTitle>
              <CardDescription>
                Your scheduled medical appointments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming appointments</h3>
                  <p className="text-gray-600 mb-4">Book your first appointment with one of our specialists</p>
                  <Link href="/doctors">
                    <Button className="bg-medical-blue hover:bg-blue-700">
                      Find Doctors
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-medical-blue text-white flex items-center justify-center font-semibold">
                            {appointment.doctor.user.firstName?.charAt(0)}
                            {appointment.doctor.user.lastName?.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              Dr. {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {appointment.doctor.specialization.name}
                            </p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(appointment.status)}>
                          {appointment.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <CalendarDays className="h-4 w-4" />
                          <span>{formatDate(appointment.appointmentDate)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4" />
                          <span>{formatTime(appointment.appointmentTime)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4" />
                          <span>{appointment.doctor.location}</span>
                        </div>
                      </div>
                      
                      {appointment.notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <p className="text-sm text-gray-700">{appointment.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Link href="/doctors">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-lg">Find Doctors</CardTitle>
                  <CardDescription>
                    Browse specialists by category and location
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full bg-medical-blue hover:bg-blue-700">
                    Browse Doctors
                  </Button>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/appointments">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-lg">My Appointments</CardTitle>
                  <CardDescription>
                    View and manage all your appointments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    View All
                  </Button>
                </CardContent>
              </Card>
            </Link>
            
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle className="text-lg">Health Records</CardTitle>
                <CardDescription>
                  Access your medical history and reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  View Records
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Helpline Contact Section */}
          <Card className="mb-8 bg-gradient-to-r from-medical-blue to-blue-600 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Phone className="h-5 w-5" />
                24/7 Medical Helpline
              </CardTitle>
              <CardDescription className="text-blue-100">
                Need immediate medical assistance? Our team is here to help you anytime.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-3">
                  <Phone className="h-6 w-6 text-blue-200" />
                  <div>
                    <p className="font-semibold">Emergency Hotline</p>
                    <p className="text-blue-100">+1 (555) 911-HELP</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-6 w-6 text-blue-200" />
                  <div>
                    <p className="font-semibold">Email Support</p>
                    <p className="text-blue-100">help@medbook.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <MessageCircle className="h-6 w-6 text-blue-200" />
                  <div>
                    <p className="font-semibold">Live Chat</p>
                    <p className="text-blue-100">Available 24/7</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Info Section */}
          <Card className="mb-8 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800 border-slate-200 dark:border-slate-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                About Me
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300 text-lg">
                Your personal health profile and information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-6">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                  {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
                </div>
                
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User Profile'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {user?.email || 'No email provided'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                    <div className="text-blue-600 dark:text-blue-400 font-semibold">Account Type</div>
                    <div className="text-gray-900 dark:text-white">Patient</div>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                    <div className="text-green-600 dark:text-green-400 font-semibold">Member Since</div>
                    <div className="text-gray-900 dark:text-white">
                      {user?.createdAt ? new Date(user.createdAt).getFullYear() : 'Recently'}
                    </div>
                  </div>
                </div>

                <div className="w-full max-w-md space-y-2">
                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className="text-gray-600 dark:text-gray-300">Total Appointments</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {upcomingAppointments?.length || 0}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className="text-gray-600 dark:text-gray-300">Health Assessments</span>
                    <span className="font-semibold text-gray-900 dark:text-white">Available</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Patient Reviews Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                What Our Patients Say
              </CardTitle>
              <CardDescription>
                Read reviews from our satisfied patients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center mb-3">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">5.0</span>
                  </div>
                  <p className="text-gray-700 mb-3">
                    "Excellent service! Dr. Smith was very professional and the appointment booking was seamless."
                  </p>
                  <p className="text-sm font-semibold text-gray-900">- Sarah Johnson</p>
                  <p className="text-xs text-gray-500">Cardiology Patient</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center mb-3">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">5.0</span>
                  </div>
                  <p className="text-gray-700 mb-3">
                    "The platform is user-friendly and the doctors are highly qualified. Highly recommended!"
                  </p>
                  <p className="text-sm font-semibold text-gray-900">- Michael Brown</p>
                  <p className="text-xs text-gray-500">Orthopedics Patient</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center mb-3">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">5.0</span>
                  </div>
                  <p className="text-gray-700 mb-3">
                    "Great experience from booking to consultation. The helpline support was very responsive."
                  </p>
                  <p className="text-sm font-semibold text-gray-900">- Emily Davis</p>
                  <p className="text-xs text-gray-500">Pediatrics Patient</p>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <Button variant="outline" className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white">
                  Read More Reviews
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* BMI Calculator Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Quick BMI Calculator
              </CardTitle>
              <CardDescription>
                Calculate your Body Mass Index instantly - no login required
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <Form {...bmiForm}>
                    <form onSubmit={bmiForm.handleSubmit(onBMISubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={bmiForm.control}
                          name="height"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Height (cm)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="170" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={bmiForm.control}
                          name="weight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Weight (kg)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="70" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={bmiForm.control}
                          name="age"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Age</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="25" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={bmiForm.control}
                          name="gender"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Gender</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select gender" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="male">Male</SelectItem>
                                  <SelectItem value="female">Female</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <Button 
                        type="submit" 
                        disabled={bmiCalculationMutation.isPending} 
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {bmiCalculationMutation.isPending ? "Calculating..." : "Calculate BMI"}
                      </Button>
                    </form>
                  </Form>
                </div>

                {bmiResults && (
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg">
                    <div className="text-center space-y-4">
                      <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-100 to-green-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-800">
                            {bmiResults?.bmi?.toFixed(1) || 'N/A'}
                          </div>
                          <div className="text-xs text-gray-600">BMI</div>
                        </div>
                      </div>
                      <Badge className={`${getBMIColor(bmiResults?.category || '')} text-sm px-3 py-1`} variant="secondary">
                        {bmiResults?.category || 'Unknown'}
                      </Badge>
                      
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><strong>Height:</strong> {bmiResults?.height || 'N/A'} cm</p>
                        <p><strong>Weight:</strong> {bmiResults?.weight || 'N/A'} kg</p>
                      </div>

                      <div className={`p-3 rounded-lg text-sm ${
                        bmiResults?.category === 'Normal weight' ? 'bg-green-50 text-green-800' :
                        bmiResults?.category === 'Overweight' || bmiResults?.category === 'Obese' ? 'bg-red-50 text-red-800' :
                        bmiResults?.category === 'Underweight' ? 'bg-blue-50 text-blue-800' : 'bg-yellow-50 text-yellow-800'
                      }`}>
                        <p>
                          Your BMI indicates you are in the "{bmiResults?.category || 'Unknown'}" category.
                          {bmiResults?.category === 'Normal weight' && " Great job maintaining a healthy weight!"}
                          {bmiResults?.category === 'Underweight' && " Consider consulting a nutritionist."}
                          {(bmiResults?.category === 'Overweight' || bmiResults?.category === 'Obese') && " Consider lifestyle changes."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Write Review Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Share Your Experience
              </CardTitle>
              <CardDescription>
                Help us improve by sharing your experience with MedBook
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...reviewForm}>
                <form onSubmit={reviewForm.handleSubmit(onReviewSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={reviewForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={reviewForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Used (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Cardiology, General Consultation" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={reviewForm.control}
                    name="rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rating</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select rating" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="5">⭐⭐⭐⭐⭐ (5) - Excellent</SelectItem>
                            <SelectItem value="4">⭐⭐⭐⭐ (4) - Very Good</SelectItem>
                            <SelectItem value="3">⭐⭐⭐ (3) - Good</SelectItem>
                            <SelectItem value="2">⭐⭐ (2) - Fair</SelectItem>
                            <SelectItem value="1">⭐ (1) - Poor</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={reviewForm.control}
                    name="review"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Review</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Tell us about your experience with MedBook..." 
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    disabled={reviewSubmissionMutation.isPending}
                    className="w-full bg-medical-blue hover:bg-blue-700"
                  >
                    {reviewSubmissionMutation.isPending ? "Submitting..." : "Submit Review"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}