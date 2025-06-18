import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Activity, Calculator, Brain, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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

interface Symptom {
  id: number;
  name: string;
  description: string;
  category: string;
}

interface PredictionResult {
  diseaseId: number;
  diseaseName: string;
  probability: number;
  confidence: number;
  recommendedSpecialization?: string;
  precautions: string[];
}

interface BMIData {
  height: number;
  weight: number;
  bmi: number;
  category: string;
}

const bmiSchema = z.object({
  height: z.coerce.number().min(100, "Height must be at least 100cm").max(250, "Height must be at most 250cm"),
  weight: z.coerce.number().min(20, "Weight must be at least 20kg").max(300, "Weight must be at most 300kg"),
  age: z.coerce.number().min(1, "Age must be at least 1").max(120, "Age must be at most 120"),
  gender: z.enum(["male", "female"], { required_error: "Please select a gender" }),
});

type BMIFormData = z.infer<typeof bmiSchema>;

export default function HealthAssessment() {
  const { toast } = useToast();
  const [selectedSymptoms, setSelectedSymptoms] = useState<number[]>([]);
  const [predictionResults, setPredictionResults] = useState<PredictionResult[]>([]);
  const [bmiResults, setBMIResults] = useState<BMIData | null>(null);
  const [activeTab, setActiveTab] = useState("symptoms");

  const { data: symptoms = [], isLoading: symptomsLoading } = useQuery<Symptom[]>({
    queryKey: ['/api/symptoms'],
    retry: false,
  });

  const form = useForm<BMIFormData>({
    resolver: zodResolver(bmiSchema),
    defaultValues: {
      height: 170,
      weight: 70,
      age: 25,
      gender: "male",
    },
  });

  const diseasePredictionMutation = useMutation({
    mutationFn: async (symptomIds: number[]) => {
      return await apiRequest("POST", "/api/health/predict-disease", { symptoms: symptomIds });
    },
    onSuccess: (data: any) => {
      const predictions = data.predictions || [];
      setPredictionResults(predictions);
      setActiveTab("results");
      toast({
        title: "Disease Prediction Complete",
        description: `Found ${predictions.length} potential conditions based on your symptoms.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Prediction Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const bmiCalculationMutation = useMutation({
    mutationFn: async (data: BMIFormData) => {
      return await apiRequest("POST", "/api/health/calculate-bmi", data);
    },
    onSuccess: (data: any) => {
      setBMIResults(data.bmiData);
      setActiveTab("insights"); // Switch to insights tab to show results
      toast({
        title: "BMI Calculated",
        description: `Your BMI is ${data.bmiData.bmi.toFixed(1)} (${data.bmiData.category})`,
      });
    },
    onError: (error) => {
      toast({
        title: "BMI Calculation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSymptomToggle = (symptomId: number) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptomId) 
        ? prev.filter(id => id !== symptomId)
        : [...prev, symptomId]
    );
  };

  const handlePredictDisease = () => {
    if (selectedSymptoms.length === 0) {
      toast({
        title: "No Symptoms Selected",
        description: "Please select at least one symptom to get predictions.",
        variant: "destructive",
      });
      return;
    }
    diseasePredictionMutation.mutate(selectedSymptoms);
  };

  const onBMISubmit = (data: BMIFormData) => {
    console.log("BMI form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    bmiCalculationMutation.mutate(data);
  };

  const getBMIColor = (category: string) => {
    switch (category) {
      case 'Underweight': return 'bg-blue-100 text-blue-800';
      case 'Normal weight': return 'bg-green-100 text-green-800';
      case 'Overweight': return 'bg-yellow-100 text-yellow-800';
      case 'Obese': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Medical Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="medical-cross" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <g fill="#3B82F6">
                <rect x="8" y="2" width="4" height="16"/>
                <rect x="2" y="8" width="16" height="4"/>
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#medical-cross)"/>
        </svg>
      </div>

      <div className="relative bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Health Assessment Center</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/" className="text-sm text-gray-600 hover:text-gray-900">← Back to Home</a>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 relative">
            <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white py-12 px-8 rounded-2xl shadow-lg mb-8">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Brain className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-4xl font-bold mb-3">AI Health Assessment</h1>
              <p className="text-blue-100 text-lg">Advanced disease prediction and BMI analysis powered by machine learning</p>
              <div className="flex items-center justify-center mt-6 space-x-8">
                <div className="text-center">
                  <div className="text-2xl font-bold">20+</div>
                  <div className="text-sm text-blue-100">Symptoms</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">8</div>
                  <div className="text-sm text-blue-100">Diseases</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">AI</div>
                  <div className="text-sm text-blue-100">Powered</div>
                </div>
              </div>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="symptoms" className="flex items-center gap-2">
                <Brain className="w-4 h-4" />
                Symptoms ({selectedSymptoms.length})
              </TabsTrigger>
              <TabsTrigger value="bmi" className="flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                BMI Calculator
              </TabsTrigger>
              <TabsTrigger value="results" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Results ({predictionResults.length})
              </TabsTrigger>
              <TabsTrigger value="insights" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Health Insights
              </TabsTrigger>
            </TabsList>

            <TabsContent value="symptoms" className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 border-b">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-gray-900">Select Your Symptoms</CardTitle>
                      <CardDescription className="text-gray-600">
                        Choose the symptoms you're experiencing. Our AI will analyze them and provide potential diagnoses.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {symptoms.map((symptom) => (
                        <div
                          key={symptom.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            selectedSymptoms.includes(symptom.id)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleSymptomToggle(symptom.id)}
                        >
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              checked={selectedSymptoms.includes(symptom.id)}
                              onChange={() => handleSymptomToggle(symptom.id)}
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">{symptom.name}</div>
                              <div className="text-xs text-gray-500">{symptom.description}</div>
                              <Badge variant="outline" className="text-xs mt-1">
                                {symptom.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {selectedSymptoms.length > 0 && (
                      <div className="mt-6">
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            You have selected {selectedSymptoms.length} symptoms. Click below to get AI-powered disease predictions.
                          </AlertDescription>
                        </Alert>
                        <Button
                          onClick={handlePredictDisease}
                          disabled={diseasePredictionMutation.isPending}
                          className="w-full mt-4"
                        >
                          {diseasePredictionMutation.isPending ? "Analyzing..." : "Predict Diseases"}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bmi" className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 border-b">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                      <Calculator className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-gray-900">BMI Calculator</CardTitle>
                      <CardDescription className="text-gray-600">
                        Calculate your Body Mass Index and get personalized health recommendations.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onBMISubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="height"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Height (cm)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  value={field.value || ""}
                                  onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="weight"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Weight (kg)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  value={field.value || ""}
                                  onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="age"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Age</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  value={field.value || ""}
                                  onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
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
                      <Button type="submit" disabled={bmiCalculationMutation.isPending} className="w-full">
                        {bmiCalculationMutation.isPending ? "Calculating..." : "Calculate BMI"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {bmiResults && (
                <Card className="overflow-hidden border-2 border-green-200">
                  <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <CardTitle className="text-xl">Your BMI Results</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="text-center space-y-6">
                      <div className="relative">
                        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-green-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-gray-800">
                              {bmiResults.bmi.toFixed(1)}
                            </div>
                            <div className="text-sm text-gray-600">BMI</div>
                          </div>
                        </div>
                      </div>
                      <Badge className={`${getBMIColor(bmiResults.category)} text-lg px-4 py-2`} variant="secondary">
                        {bmiResults.category}
                      </Badge>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <p><strong>Height:</strong> {bmiResults.height} cm</p>
                        <p><strong>Weight:</strong> {bmiResults.weight} kg</p>
                      </div>

                      <div className={`p-4 rounded-lg ${
                        bmiResults.category === 'Normal weight' ? 'bg-green-50' :
                        bmiResults.category === 'Overweight' || bmiResults.category === 'Obese' ? 'bg-red-50' :
                        bmiResults.category === 'Underweight' ? 'bg-blue-50' : 'bg-yellow-50'
                      }`}>
                        <p className="text-sm">
                          Your BMI of {bmiResults.bmi.toFixed(1)} indicates you are in the "{bmiResults.category}" category.
                          {bmiResults.category === 'Normal weight' && " Keep up the good work with a balanced diet and regular exercise!"}
                          {bmiResults.category === 'Underweight' && " Consider consulting a nutritionist to achieve a healthier weight."}
                          {(bmiResults.category === 'Overweight' || bmiResults.category === 'Obese') && " Consider lifestyle changes including diet and exercise modifications."}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="results" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Disease Prediction Results
                  </CardTitle>
                  <CardDescription>
                    AI-powered analysis based on your selected symptoms
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {predictionResults.length === 0 ? (
                    <div className="text-center py-8">
                      <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No predictions available yet. Please select symptoms and run the analysis.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {predictionResults.map((result, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-lg">{result.diseaseName}</h3>
                            <Badge variant={result.probability > 0.7 ? "destructive" : result.probability > 0.4 ? "default" : "secondary"}>
                              {(result.probability * 100).toFixed(1)}% match
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600 mb-3">
                            <p><strong>Confidence:</strong> {(result.confidence * 100).toFixed(1)}%</p>
                            {result.recommendedSpecialization && (
                              <p><strong>Recommended Specialist:</strong> {result.recommendedSpecialization}</p>
                            )}
                          </div>
                          {result.precautions.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2">Recommended Precautions:</h4>
                              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                                {result.precautions.map((precaution, idx) => (
                                  <li key={idx}>{precaution}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Health Insights & Recommendations
                  </CardTitle>
                  <CardDescription>
                    General health tips and personalized recommendations based on your assessments.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {(predictionResults.length > 0 || bmiResults) && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Your Health Summary</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {predictionResults.length > 0 && (
                          <div className="bg-blue-50 p-4 rounded-lg">
                            <h4 className="font-medium mb-2">Symptom Analysis</h4>
                            <p className="text-sm text-gray-600">
                              Based on {selectedSymptoms.length} symptoms, we found {predictionResults.length} potential conditions.
                              Consider consulting the recommended specialists for proper evaluation.
                            </p>
                          </div>
                        )}
                        {bmiResults && (
                          <div className="bg-green-50 p-4 rounded-lg">
                            <h4 className="font-medium mb-2">BMI Assessment</h4>
                            <p className="text-sm text-gray-600">
                              Your BMI is {bmiResults.bmi.toFixed(1)} ({bmiResults.category}).
                              {bmiResults.category === 'Normal weight' && " Maintain your current lifestyle for optimal health."}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-lg mb-3">General Health Tips</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Regular Check-ups</h4>
                        <p className="text-sm text-gray-600">
                          Schedule regular health screenings and consultations with healthcare professionals.
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Balanced Diet</h4>
                        <p className="text-sm text-gray-600">
                          Maintain a balanced diet rich in fruits, vegetables, and whole grains.
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Regular Exercise</h4>
                        <p className="text-sm text-gray-600">
                          Engage in at least 150 minutes of moderate aerobic activity per week.
                        </p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Emergency Situations</h4>
                        <p className="text-sm text-gray-600">
                          Seek immediate medical attention for severe symptoms or emergency situations.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}