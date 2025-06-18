import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
import Navigation from "@/components/navigation";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { Symptom, PredictionResult, BMIData } from "@shared/schema";

const bmiSchema = z.object({
  height: z.number().min(50, "Height must be at least 50cm").max(250, "Height must be less than 250cm"),
  weight: z.number().min(20, "Weight must be at least 20kg").max(300, "Weight must be less than 300kg"),
  age: z.number().min(1, "Age must be at least 1").max(120, "Age must be less than 120"),
  gender: z.enum(["male", "female"]),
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
      const response = await apiRequest("POST", "/api/health/predict-disease", { symptoms: symptomIds });
      return response as { predictions: PredictionResult[] };
    },
    onSuccess: (data) => {
      setPredictionResults(data.predictions);
      setActiveTab("results");
      toast({
        title: "Disease Prediction Complete",
        description: `Found ${data.predictions.length} potential conditions based on your symptoms.`,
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
      const response = await apiRequest("POST", "/api/health/calculate-bmi", data);
      return response as { bmiData: BMIData };
    },
    onSuccess: (data) => {
      setBMIResults(data.bmiData);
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
        description: "Please select at least one symptom for disease prediction.",
        variant: "destructive",
      });
      return;
    }
    diseasePredictionMutation.mutate(selectedSymptoms);
  };

  const onBMISubmit = (data: BMIFormData) => {
    bmiCalculationMutation.mutate(data);
  };

  const getBMIColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'underweight':
        return 'bg-blue-100 text-blue-800';
      case 'normal weight':
        return 'bg-green-100 text-green-800';
      case 'overweight':
        return 'bg-yellow-100 text-yellow-800';
      case 'obese':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (symptomsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="text-center">Loading health assessment tools...</div>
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
            <h1 className="text-3xl font-bold text-gray-900">Health Assessment</h1>
            <p className="mt-2 text-gray-600">
              AI-powered disease prediction and BMI calculator for better health insights
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="symptoms" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Symptoms
              </TabsTrigger>
              <TabsTrigger value="results" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                AI Prediction
              </TabsTrigger>
              <TabsTrigger value="bmi" className="flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                BMI Calculator
              </TabsTrigger>
              <TabsTrigger value="insights" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Health Insights
              </TabsTrigger>
            </TabsList>

            {/* Symptom Selection Tab */}
            <TabsContent value="symptoms">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Select Your Symptoms
                  </CardTitle>
                  <CardDescription>
                    Choose all symptoms you are currently experiencing. Our AI will analyze them to predict potential health conditions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {symptoms.map((symptom) => (
                      <div
                        key={symptom.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedSymptoms.includes(symptom.id)
                            ? 'border-medical-blue bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => handleSymptomToggle(symptom.id)}
                      >
                        <Checkbox
                          checked={selectedSymptoms.includes(symptom.id)}
                          readOnly
                        />
                        <div>
                          <p className="font-medium text-gray-900">{symptom.name}</p>
                          {symptom.description && (
                            <p className="text-xs text-gray-600">{symptom.description}</p>
                          )}
                          {symptom.category && (
                            <Badge variant="outline" className="mt-1 text-xs">
                              {symptom.category}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Selected: {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''}
                    </p>
                    <Button
                      onClick={handlePredictDisease}
                      disabled={selectedSymptoms.length === 0 || diseasePredictionMutation.isPending}
                      className="bg-medical-blue hover:bg-blue-700"
                    >
                      {diseasePredictionMutation.isPending ? "Analyzing..." : "Predict Diseases"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Prediction Results Tab */}
            <TabsContent value="results">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    AI Disease Prediction Results
                  </CardTitle>
                  <CardDescription>
                    Based on your selected symptoms, here are the potential health conditions identified by our AI model.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {predictionResults.length === 0 ? (
                    <div className="text-center py-8">
                      <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No predictions yet. Select symptoms and run the analysis first.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Disclaimer:</strong> This AI prediction is for informational purposes only and should not replace professional medical advice. Please consult with a healthcare provider for proper diagnosis and treatment.
                        </AlertDescription>
                      </Alert>

                      {predictionResults.map((result, index) => (
                        <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-lg text-gray-900">{result.diseaseName}</h3>
                            <div className="flex items-center space-x-2">
                              <Badge className={getSeverityColor(result.confidence > 0.8 ? 'high' : result.confidence > 0.5 ? 'medium' : 'low')}>
                                {Math.round(result.probability * 100)}% Match
                              </Badge>
                              <Badge variant="outline">
                                Confidence: {Math.round(result.confidence * 100)}%
                              </Badge>
                            </div>
                          </div>

                          {result.recommendedSpecialization && (
                            <p className="text-sm text-medical-blue font-medium mb-2">
                              Recommended Specialist: {result.recommendedSpecialization}
                            </p>
                          )}

                          {result.precautions.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">Recommended Precautions:</p>
                              <ul className="text-sm text-gray-600 space-y-1">
                                {result.precautions.map((precaution, idx) => (
                                  <li key={idx} className="flex items-start">
                                    <span className="mr-2">•</span>
                                    {precaution}
                                  </li>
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

            {/* BMI Calculator Tab */}
            <TabsContent value="bmi">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="h-5 w-5" />
                      BMI Calculator
                    </CardTitle>
                    <CardDescription>
                      Calculate your Body Mass Index to assess if you're at a healthy weight.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onBMISubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="height"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Height (cm)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    placeholder="170"
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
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
                                    placeholder="70"
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="age"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Age</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    placeholder="25"
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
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
                                <FormControl>
                                  <select
                                    {...field}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                  </select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <Button
                          type="submit"
                          className="w-full bg-medical-blue hover:bg-blue-700"
                          disabled={bmiCalculationMutation.isPending}
                        >
                          {bmiCalculationMutation.isPending ? "Calculating..." : "Calculate BMI"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>

                {bmiResults && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Your BMI Results</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center space-y-4">
                        <div className="text-4xl font-bold text-medical-blue">
                          {bmiResults.bmi.toFixed(1)}
                        </div>
                        <Badge className={getBMIColor(bmiResults.category)} variant="secondary">
                          {bmiResults.category}
                        </Badge>
                        
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><strong>Height:</strong> {bmiResults.height} cm</p>
                          <p><strong>Weight:</strong> {bmiResults.weight} kg</p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg text-left">
                          <p className="text-sm font-medium text-gray-700 mb-2">BMI Categories:</p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            <li>• Underweight: Below 18.5</li>
                            <li>• Normal weight: 18.5–24.9</li>
                            <li>• Overweight: 25–29.9</li>
                            <li>• Obese: 30 or greater</li>
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Health Insights Tab */}
            <TabsContent value="insights">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Health Insights & Recommendations
                  </CardTitle>
                  <CardDescription>
                    Personalized health recommendations based on your assessment results.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {predictionResults.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-lg mb-3">Disease Risk Assessment</h3>
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <p className="text-sm text-blue-800">
                            Based on your symptoms, we've identified {predictionResults.length} potential condition(s). 
                            Consider consulting with a healthcare provider for proper evaluation and diagnosis.
                          </p>
                        </div>
                      </div>
                    )}

                    {bmiResults && (
                      <div>
                        <h3 className="font-semibold text-lg mb-3">BMI Assessment</h3>
                        <div className={`p-4 rounded-lg ${
                          bmiResults.category === 'Normal weight' ? 'bg-green-50' : 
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
                    )}

                    <div>
                      <h3 className="font-semibold text-lg mb-3">General Health Tips</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Regular Check-ups</h4>
                          <p className="text-sm text-gray-600">
                            Schedule regular health screenings and follow up with healthcare providers for preventive care.
                          </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Healthy Lifestyle</h4>
                          <p className="text-sm text-gray-600">
                            Maintain a balanced diet, regular exercise routine, and adequate sleep for optimal health.
                          </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Mental Health</h4>
                          <p className="text-sm text-gray-600">
                            Don't neglect mental wellness. Practice stress management and seek support when needed.
                          </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Emergency Care</h4>
                          <p className="text-sm text-gray-600">
                            Seek immediate medical attention for severe symptoms or emergency situations.
                          </p>
                        </div>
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