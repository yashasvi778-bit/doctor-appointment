import { db } from "./db";
import { users, specializations, doctors, symptoms, diseases, diseaseSymptoms, medications, prescriptions, prescriptionMedications } from "@shared/schema";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...");

    // Check if data already exists
    const existingSpecs = await db.select().from(specializations).limit(1);
    const existingSymptoms = await db.select().from(symptoms).limit(1);
    if (existingSpecs.length > 0 && existingSymptoms.length > 0) {
      console.log("Database already seeded, skipping...");
      return;
    }

    // Skip creating specializations and doctors if they already exist
    let createdSpecs = existingSpecs;
    let createdDoctors = [];
    
    if (existingSpecs.length === 0) {

    // Create specializations
    const specializationsData = [
      { name: "Cardiology", description: "Heart and cardiovascular system diseases" },
      { name: "Dermatology", description: "Skin, hair, and nail conditions" },
      { name: "Orthopedics", description: "Bone, joint, and muscle disorders" },
      { name: "Pediatrics", description: "Medical care for infants, children, and adolescents" },
      { name: "Neurology", description: "Nervous system disorders" },
      { name: "General Medicine", description: "Primary healthcare and general medical conditions" },
      { name: "Psychiatry", description: "Mental health and behavioral disorders" },
      { name: "Ophthalmology", description: "Eye and vision care" },
      { name: "ENT", description: "Ear, nose, and throat conditions" },
      { name: "Gastroenterology", description: "Digestive system disorders" },
    ];

    createdSpecs = await db.insert(specializations).values(specializationsData).returning();
    console.log(`Created ${createdSpecs.length} specializations`);

    // Create doctor users
    const doctorUsersData = [
      {
        email: "dr.smith@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "John",
        lastName: "Smith",
        userType: "doctor",
      },
      {
        email: "dr.johnson@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Sarah",
        lastName: "Johnson",
        userType: "doctor",
      },
      {
        email: "dr.williams@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Michael",
        lastName: "Williams",
        userType: "doctor",
      },
      {
        email: "dr.brown@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Emily",
        lastName: "Brown",
        userType: "doctor",
      },
      {
        email: "dr.davis@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "David",
        lastName: "Davis",
        userType: "doctor",
      },
      {
        email: "dr.wilson@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Lisa",
        lastName: "Wilson",
        userType: "doctor",
      },
      {
        email: "dr.taylor@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Robert",
        lastName: "Taylor",
        userType: "doctor",
      },
      {
        email: "dr.anderson@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Jennifer",
        lastName: "Anderson",
        userType: "doctor",
      },
      {
        email: "dr.thomas@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Christopher",
        lastName: "Thomas",
        userType: "doctor",
      },
      {
        email: "dr.jackson@medbook.com",
        password: await bcrypt.hash("password123", 10),
        firstName: "Amanda",
        lastName: "Jackson",
        userType: "doctor",
      },
    ];

    const createdDoctorUsers = await db.insert(users).values(doctorUsersData).returning();
    console.log(`Created ${createdDoctorUsers.length} doctor users`);

    // Create doctors with specializations
    const doctorsData = [
      {
        userId: createdDoctorUsers[0].id,
        specializationId: createdSpecs.find(s => s.name === "Cardiology")!.id,
        licenseNumber: "MD001234",
        experience: 15,
        rating: 47,
        location: "New York, NY",
        bio: "Experienced cardiologist specializing in heart disease prevention and treatment. Board-certified with over 15 years of practice.",
        consultationFee: 20000, // $200
      },
      {
        userId: createdDoctorUsers[1].id,
        specializationId: createdSpecs.find(s => s.name === "Dermatology")!.id,
        licenseNumber: "MD001235",
        experience: 12,
        rating: 45,
        location: "Los Angeles, CA",
        bio: "Dermatologist with expertise in skin cancer detection and cosmetic dermatology. Published researcher in dermatological treatments.",
        consultationFee: 15000, // $150
      },
      {
        userId: createdDoctorUsers[2].id,
        specializationId: createdSpecs.find(s => s.name === "Orthopedics")!.id,
        licenseNumber: "MD001236",
        experience: 18,
        rating: 48,
        location: "Chicago, IL",
        bio: "Orthopedic surgeon specializing in sports medicine and joint replacement. Former team physician for professional athletes.",
        consultationFee: 25000, // $250
      },
      {
        userId: createdDoctorUsers[3].id,
        specializationId: createdSpecs.find(s => s.name === "Pediatrics")!.id,
        licenseNumber: "MD001237",
        experience: 10,
        rating: 46,
        location: "Houston, TX",
        bio: "Pediatrician dedicated to comprehensive child healthcare. Specializes in developmental pediatrics and childhood immunizations.",
        consultationFee: 12000, // $120
      },
      {
        userId: createdDoctorUsers[4].id,
        specializationId: createdSpecs.find(s => s.name === "Neurology")!.id,
        licenseNumber: "MD001238",
        experience: 20,
        rating: 49,
        location: "Boston, MA",
        bio: "Neurologist with extensive experience in treating epilepsy, stroke, and neurodegenerative diseases. Research focus on Alzheimer's disease.",
        consultationFee: 30000, // $300
      },
      {
        userId: createdDoctorUsers[5].id,
        specializationId: createdSpecs.find(s => s.name === "General Medicine")!.id,
        licenseNumber: "MD001239",
        experience: 8,
        rating: 44,
        location: "Phoenix, AZ",
        bio: "Family medicine physician providing comprehensive primary care for patients of all ages. Focus on preventive medicine.",
        consultationFee: 10000, // $100
      },
      {
        userId: createdDoctorUsers[6].id,
        specializationId: createdSpecs.find(s => s.name === "Psychiatry")!.id,
        licenseNumber: "MD001240",
        experience: 14,
        rating: 46,
        location: "Seattle, WA",
        bio: "Psychiatrist specializing in anxiety, depression, and cognitive behavioral therapy. Advocate for mental health awareness.",
        consultationFee: 18000, // $180
      },
      {
        userId: createdDoctorUsers[7].id,
        specializationId: createdSpecs.find(s => s.name === "Ophthalmology")!.id,
        licenseNumber: "MD001241",
        experience: 16,
        rating: 47,
        location: "Miami, FL",
        bio: "Ophthalmologist with expertise in cataract surgery and retinal diseases. Pioneer in minimally invasive eye surgery techniques.",
        consultationFee: 22000, // $220
      },
      {
        userId: createdDoctorUsers[8].id,
        specializationId: createdSpecs.find(s => s.name === "ENT")!.id,
        licenseNumber: "MD001242",
        experience: 11,
        rating: 45,
        location: "Denver, CO",
        bio: "ENT specialist focused on sinus disorders, hearing loss, and voice disorders. Advanced training in endoscopic sinus surgery.",
        consultationFee: 17000, // $170
      },
      {
        userId: createdDoctorUsers[9].id,
        specializationId: createdSpecs.find(s => s.name === "Gastroenterology")!.id,
        licenseNumber: "MD001243",
        experience: 13,
        rating: 46,
        location: "San Francisco, CA",
        bio: "Gastroenterologist specializing in inflammatory bowel disease and liver disorders. Expert in diagnostic endoscopy procedures.",
        consultationFee: 19000, // $190
      },
    ];

    createdDoctors = await db.insert(doctors).values(doctorsData).returning();
    console.log(`Created ${createdDoctors.length} doctors`);

    // Create a sample patient user
    const patientData = {
      email: "patient@example.com",
      password: await bcrypt.hash("password123", 10),
      firstName: "John",
      lastName: "Doe",
      userType: "patient",
    };

    const [createdPatient] = await db.insert(users).values(patientData).returning();
    console.log(`Created sample patient: ${createdPatient.email}`);
    
    } else {
      // Get existing specs for disease relationships
      createdSpecs = await db.select().from(specializations);
    }

    // Create symptoms for ML disease detection
    const symptomsData = [
      { name: "Fever", description: "Body temperature above normal", category: "General" },
      { name: "Headache", description: "Pain in the head or neck area", category: "Neurological" },
      { name: "Cough", description: "Sudden expulsion of air from lungs", category: "Respiratory" },
      { name: "Shortness of breath", description: "Difficulty breathing", category: "Respiratory" },
      { name: "Chest pain", description: "Pain in the chest area", category: "Cardiovascular" },
      { name: "Nausea", description: "Feeling of sickness and urge to vomit", category: "Gastrointestinal" },
      { name: "Vomiting", description: "Forceful expulsion of stomach contents", category: "Gastrointestinal" },
      { name: "Diarrhea", description: "Frequent loose watery bowel movements", category: "Gastrointestinal" },
      { name: "Fatigue", description: "Extreme tiredness or exhaustion", category: "General" },
      { name: "Muscle aches", description: "Pain in muscles", category: "Musculoskeletal" },
      { name: "Joint pain", description: "Pain in joints", category: "Musculoskeletal" },
      { name: "Rash", description: "Skin irritation or eruption", category: "Dermatological" },
      { name: "Dizziness", description: "Feeling unsteady or lightheaded", category: "Neurological" },
      { name: "Sore throat", description: "Pain in the throat", category: "Respiratory" },
      { name: "Runny nose", description: "Nasal discharge", category: "Respiratory" },
      { name: "Loss of appetite", description: "Reduced desire to eat", category: "General" },
      { name: "Weight loss", description: "Unintended reduction in body weight", category: "General" },
      { name: "Night sweats", description: "Excessive sweating during sleep", category: "General" },
      { name: "Blurred vision", description: "Unclear or fuzzy vision", category: "Ophthalmological" },
      { name: "Frequent urination", description: "Increased frequency of urination", category: "Urological" },
    ];

    const createdSymptoms = await db.insert(symptoms).values(symptomsData).returning();
    console.log(`Created ${createdSymptoms.length} symptoms`);

    // Create diseases with their associated symptoms
    const diseasesData = [
      {
        name: "Diabetes Type 2",
        description: "Metabolic disorder characterized by high blood sugar levels",
        severity: "High",
        recommendedSpecialization: "Endocrinology",
        precautions: ["Monitor blood sugar regularly", "Follow diabetic diet plan", "Exercise regularly", "Take prescribed medications", "Regular medical checkups"]
      },
      {
        name: "Tuberculosis (TB)",
        description: "Bacterial infection primarily affecting the lungs",
        severity: "High",
        recommendedSpecialization: "Pulmonology",
        precautions: ["Complete full course of antibiotics", "Isolate until non-infectious", "Wear mask in public", "Improve ventilation", "Regular follow-up tests"]
      },
      {
        name: "Lung Cancer",
        description: "Malignant tumor in lung tissue",
        severity: "Very High",
        recommendedSpecialization: "Oncology",
        precautions: ["Immediate medical evaluation", "Avoid smoking and secondhand smoke", "Follow treatment plan strictly", "Regular imaging studies", "Palliative care if needed"]
      },
      {
        name: "Breast Cancer",
        description: "Malignant tumor in breast tissue",
        severity: "Very High",
        recommendedSpecialization: "Oncology",
        precautions: ["Immediate oncology consultation", "Regular mammograms", "Follow treatment protocol", "Emotional support", "Lifestyle modifications"]
      },
      {
        name: "Viral Fever",
        description: "Fever caused by viral infections",
        severity: "Medium",
        recommendedSpecialization: "General Medicine",
        precautions: ["Rest and hydration", "Monitor temperature", "Take antipyretics if needed", "Avoid contact with others", "Seek care if fever persists"]
      },
      {
        name: "Malaria",
        description: "Parasitic disease transmitted by mosquitoes",
        severity: "High",
        recommendedSpecialization: "Infectious Disease",
        precautions: ["Immediate antimalarial treatment", "Use mosquito nets", "Eliminate standing water", "Take prophylaxis in endemic areas", "Monitor for complications"]
      },
      {
        name: "Pneumonia",
        description: "Infection causing inflammation in lung air sacs",
        severity: "High",
        recommendedSpecialization: "Pulmonology",
        precautions: ["Complete antibiotic course", "Rest and hydration", "Monitor breathing", "Vaccination for prevention", "Immediate care for severe symptoms"]
      },
      {
        name: "Heart Disease",
        description: "Cardiovascular conditions affecting heart function",
        severity: "High",
        recommendedSpecialization: "Cardiology",
        precautions: ["Regular cardiac monitoring", "Heart-healthy diet", "Regular exercise", "Medication compliance", "Stress management"]
      },
      {
        name: "Bronchitis",
        description: "Inflammation of the bronchial tubes",
        severity: "Medium",
        recommendedSpecialization: "Pulmonology",
        precautions: ["Rest and avoid exertion", "Stay hydrated", "Use humidifier", "Avoid smoking and irritants"]
      },
    ];

    const createdDiseases = await db.insert(diseases).values(diseasesData).returning();
    console.log(`Created ${createdDiseases.length} diseases`);

    // Create disease-symptom relationships for real diseases
    const diseaseSymptomRelations = [
      // Diabetes Type 2
      { diseaseId: createdDiseases[0].id, symptomId: createdSymptoms.find(s => s.name === "Frequent urination")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[0].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[0].id, symptomId: createdSymptoms.find(s => s.name === "Weight loss")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[0].id, symptomId: createdSymptoms.find(s => s.name === "Blurred vision")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[0].id, symptomId: createdSymptoms.find(s => s.name === "Loss of appetite")!.id, weight: "0.6" },

      // Tuberculosis (TB)
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Cough")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Fever")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Weight loss")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Night sweats")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[1].id, symptomId: createdSymptoms.find(s => s.name === "Chest pain")!.id, weight: "0.6" },

      // Lung Cancer
      { diseaseId: createdDiseases[2].id, symptomId: createdSymptoms.find(s => s.name === "Cough")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[2].id, symptomId: createdSymptoms.find(s => s.name === "Shortness of breath")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[2].id, symptomId: createdSymptoms.find(s => s.name === "Chest pain")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[2].id, symptomId: createdSymptoms.find(s => s.name === "Weight loss")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[2].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.7" },

      // Breast Cancer
      { diseaseId: createdDiseases[3].id, symptomId: createdSymptoms.find(s => s.name === "Weight loss")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[3].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[3].id, symptomId: createdSymptoms.find(s => s.name === "Loss of appetite")!.id, weight: "0.6" },

      // Viral Fever
      { diseaseId: createdDiseases[4].id, symptomId: createdSymptoms.find(s => s.name === "Fever")!.id, weight: "1.0" },
      { diseaseId: createdDiseases[4].id, symptomId: createdSymptoms.find(s => s.name === "Headache")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[4].id, symptomId: createdSymptoms.find(s => s.name === "Muscle aches")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[4].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[4].id, symptomId: createdSymptoms.find(s => s.name === "Loss of appetite")!.id, weight: "0.6" },

      // Malaria
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Fever")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Headache")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Muscle aches")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Nausea")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[5].id, symptomId: createdSymptoms.find(s => s.name === "Vomiting")!.id, weight: "0.6" },

      // Pneumonia
      { diseaseId: createdDiseases[6].id, symptomId: createdSymptoms.find(s => s.name === "Fever")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[6].id, symptomId: createdSymptoms.find(s => s.name === "Cough")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[6].id, symptomId: createdSymptoms.find(s => s.name === "Shortness of breath")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[6].id, symptomId: createdSymptoms.find(s => s.name === "Chest pain")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[6].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.7" },

      // Heart Disease
      { diseaseId: createdDiseases[7].id, symptomId: createdSymptoms.find(s => s.name === "Chest pain")!.id, weight: "0.9" },
      { diseaseId: createdDiseases[7].id, symptomId: createdSymptoms.find(s => s.name === "Shortness of breath")!.id, weight: "0.8" },
      { diseaseId: createdDiseases[7].id, symptomId: createdSymptoms.find(s => s.name === "Fatigue")!.id, weight: "0.7" },
      { diseaseId: createdDiseases[7].id, symptomId: createdSymptoms.find(s => s.name === "Dizziness")!.id, weight: "0.6" },
    ];

    await db.insert(diseaseSymptoms).values(diseaseSymptomRelations);
    console.log(`Created ${diseaseSymptomRelations.length} disease-symptom relationships`);

    // Create sample medications
    const medicationsData = [
      {
        name: "Amoxicillin",
        genericName: "Amoxicillin",
        category: "Antibiotic",
        dosageForm: "Capsule",
        strength: "500mg",
        manufacturer: "Generic Pharma",
        description: "Penicillin-type antibiotic used to treat bacterial infections"
      },
      {
        name: "Ibuprofen",
        genericName: "Ibuprofen",
        category: "NSAID",
        dosageForm: "Tablet",
        strength: "200mg",
        manufacturer: "Advil",
        description: "Anti-inflammatory pain reliever and fever reducer"
      },
      {
        name: "Acetaminophen",
        genericName: "Acetaminophen",
        category: "Analgesic",
        dosageForm: "Tablet",
        strength: "500mg",
        manufacturer: "Tylenol",
        description: "Pain reliever and fever reducer"
      },
      {
        name: "Lisinopril",
        genericName: "Lisinopril",
        category: "ACE Inhibitor",
        dosageForm: "Tablet",
        strength: "10mg",
        manufacturer: "Zestril",
        description: "Blood pressure medication"
      },
      {
        name: "Metformin",
        genericName: "Metformin HCl",
        category: "Antidiabetic",
        dosageForm: "Tablet",
        strength: "500mg",
        manufacturer: "Glucophage",
        description: "Diabetes medication to control blood sugar"
      },
      {
        name: "Omeprazole",
        genericName: "Omeprazole",
        category: "Proton Pump Inhibitor",
        dosageForm: "Capsule",
        strength: "20mg",
        manufacturer: "Prilosec",
        description: "Acid reflux and stomach ulcer medication"
      },
      {
        name: "Atorvastatin",
        genericName: "Atorvastatin Calcium",
        category: "Statin",
        dosageForm: "Tablet",
        strength: "20mg",
        manufacturer: "Lipitor",
        description: "Cholesterol-lowering medication"
      },
      {
        name: "Albuterol",
        genericName: "Albuterol Sulfate",
        category: "Bronchodilator",
        dosageForm: "Inhaler",
        strength: "90mcg",
        manufacturer: "ProAir",
        description: "Asthma and COPD rescue inhaler"
      },
      {
        name: "Amlodipine",
        genericName: "Amlodipine Besylate",
        category: "Calcium Channel Blocker",
        dosageForm: "Tablet",
        strength: "5mg",
        manufacturer: "Norvasc",
        description: "Blood pressure and chest pain medication"
      },
      {
        name: "Sertraline",
        genericName: "Sertraline HCl",
        category: "SSRI",
        dosageForm: "Tablet",
        strength: "50mg",
        manufacturer: "Zoloft",
        description: "Antidepressant medication"
      }
    ];

    const createdMedications = await db.insert(medications).values(medicationsData).returning();
    console.log(`Created ${createdMedications.length} medications`);

    console.log("Database seeding completed successfully!");
    console.log("\nSample login credentials:");
    console.log("Patient: patient@example.com / password123");
    console.log("Doctor: dr.smith@medbook.com / password123");

  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}