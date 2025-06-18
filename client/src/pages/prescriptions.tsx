import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Pill, 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  Search, 
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Eye
} from "lucide-react";
import { format } from "date-fns";

interface Medication {
  id: number;
  name: string;
  genericName?: string;
  category: string;
  dosageForm: string;
  strength?: string;
  manufacturer?: string;
  description?: string;
}

interface PrescriptionMedication {
  id: number;
  prescriptionId: number;
  medicationId: number;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  quantity: number;
  refills: number;
  medication: Medication;
}

interface Prescription {
  id: number;
  patientId: number;
  doctorId: number;
  appointmentId?: number;
  diagnosis: string;
  notes?: string;
  status: string;
  validUntil?: string;
  prescribedDate: string;
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  doctor: {
    id: number;
    user: {
      firstName: string;
      lastName: string;
    };
    specialization: {
      name: string;
    };
  };
  medications: PrescriptionMedication[];
}

export default function Prescriptions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  // Fetch prescriptions
  const { data: prescriptions = [], isLoading } = useQuery({
    queryKey: ["/api/prescriptions"],
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to load prescriptions",
        variant: "destructive",
      });
    },
  });

  // Fetch medications
  const { data: medications = [] } = useQuery({
    queryKey: ["/api/medications"],
  });

  // Update prescription status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return await apiRequest(`/api/prescriptions/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prescriptions"] });
      toast({
        title: "Success",
        description: "Prescription status updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to update prescription status",
        variant: "destructive",
      });
    },
  });

  const filteredPrescriptions = prescriptions.filter((prescription: Prescription) => {
    const matchesSearch = 
      prescription.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prescription.doctor.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prescription.doctor.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prescription.medications.some(med => 
        med.medication.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    
    const matchesStatus = statusFilter === "all" || prescription.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Active</Badge>;
      case "completed":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge variant="outline"><AlertCircle className="h-3 w-3 mr-1" />{status}</Badge>;
    }
  };

  const isExpired = (validUntil?: string) => {
    if (!validUntil) return false;
    return new Date(validUntil) < new Date();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
            <Pill className="h-10 w-10 text-blue-600 mr-3" />
            My Prescriptions
          </h1>
          <p className="text-gray-600">View and manage your medical prescriptions and medications</p>
        </div>

        {/* Search and Filter Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search prescriptions, diagnoses, or medications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="prescriptions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="prescriptions">My Prescriptions</TabsTrigger>
            <TabsTrigger value="medications">Medication Library</TabsTrigger>
          </TabsList>

          <TabsContent value="prescriptions" className="space-y-4">
            {filteredPrescriptions.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Pill className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Prescriptions Found</h3>
                  <p className="text-gray-600">
                    {searchTerm || statusFilter !== "all" 
                      ? "Try adjusting your search or filter criteria" 
                      : "You don't have any prescriptions yet"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {filteredPrescriptions.map((prescription: Prescription) => (
                  <Card key={prescription.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl text-gray-900 flex items-center">
                            <FileText className="h-5 w-5 text-blue-600 mr-2" />
                            {prescription.diagnosis}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            <div className="flex items-center text-sm text-gray-600 space-x-4">
                              <span className="flex items-center">
                                <User className="h-4 w-4 mr-1" />
                                Dr. {prescription.doctor.user.firstName} {prescription.doctor.user.lastName}
                              </span>
                              <span className="flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                {format(new Date(prescription.prescribedDate), "MMM dd, yyyy")}
                              </span>
                            </div>
                          </CardDescription>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(prescription.status)}
                          {prescription.validUntil && isExpired(prescription.validUntil) && (
                            <Badge variant="destructive">Expired</Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Medications */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Medications</h4>
                          <div className="grid gap-2">
                            {prescription.medications.map((med) => (
                              <div key={med.id} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h5 className="font-medium text-gray-900">{med.medication.name}</h5>
                                    {med.medication.genericName && (
                                      <p className="text-sm text-gray-600">Generic: {med.medication.genericName}</p>
                                    )}
                                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                                      <span>{med.dosage}</span>
                                      <span>{med.frequency}</span>
                                      <span>{med.duration}</span>
                                    </div>
                                  </div>
                                  <div className="text-right text-sm text-gray-600">
                                    <div>Qty: {med.quantity}</div>
                                    <div>Refills: {med.refills}</div>
                                  </div>
                                </div>
                                {med.instructions && (
                                  <p className="text-sm text-gray-600 mt-2 italic">{med.instructions}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Notes */}
                        {prescription.notes && (
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                            <p className="text-gray-600 bg-blue-50 p-3 rounded-lg">{prescription.notes}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex justify-between items-center pt-4 border-t">
                          <div className="text-sm text-gray-600">
                            {prescription.validUntil && (
                              <span className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                Valid until: {format(new Date(prescription.validUntil), "MMM dd, yyyy")}
                              </span>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => setSelectedPrescription(prescription)}>
                                  <Eye className="h-4 w-4 mr-1" />
                                  View Details
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Prescription Details</DialogTitle>
                                  <DialogDescription>
                                    Complete prescription information and medication details
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedPrescription && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-700">Doctor</label>
                                        <p className="text-gray-900">
                                          Dr. {selectedPrescription.doctor.user.firstName} {selectedPrescription.doctor.user.lastName}
                                        </p>
                                        <p className="text-sm text-gray-600">{selectedPrescription.doctor.specialization.name}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-700">Prescribed Date</label>
                                        <p className="text-gray-900">
                                          {format(new Date(selectedPrescription.prescribedDate), "MMM dd, yyyy")}
                                        </p>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-700">Diagnosis</label>
                                      <p className="text-gray-900">{selectedPrescription.diagnosis}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-700">Medications</label>
                                      <div className="space-y-3 mt-2">
                                        {selectedPrescription.medications.map((med) => (
                                          <div key={med.id} className="border rounded-lg p-3">
                                            <h5 className="font-medium">{med.medication.name}</h5>
                                            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                                              <div><strong>Dosage:</strong> {med.dosage}</div>
                                              <div><strong>Frequency:</strong> {med.frequency}</div>
                                              <div><strong>Duration:</strong> {med.duration}</div>
                                              <div><strong>Quantity:</strong> {med.quantity}</div>
                                            </div>
                                            {med.instructions && (
                                              <p className="text-sm text-gray-600 mt-2"><strong>Instructions:</strong> {med.instructions}</p>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                            {prescription.status === "active" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateStatusMutation.mutate({ id: prescription.id, status: "completed" })}
                                disabled={updateStatusMutation.isPending}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Mark Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="medications" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {medications.map((medication: Medication) => (
                <Card key={medication.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{medication.name}</CardTitle>
                    {medication.genericName && (
                      <CardDescription>Generic: {medication.genericName}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Category:</span>
                        <Badge variant="outline">{medication.category}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Form:</span>
                        <span className="text-sm">{medication.dosageForm}</span>
                      </div>
                      {medication.strength && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Strength:</span>
                          <span className="text-sm">{medication.strength}</span>
                        </div>
                      )}
                      {medication.manufacturer && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Manufacturer:</span>
                          <span className="text-sm">{medication.manufacturer}</span>
                        </div>
                      )}
                    </div>
                    {medication.description && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm text-gray-600">{medication.description}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}