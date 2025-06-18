import { db } from "./db";
import { users, specializations, doctors, symptoms, diseases, diseaseSymptoms } from "@shared/schema";
import bcrypt from "bcryptjs";

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...");

    // Check if data already exists
    const existingSpecs = await db.select().from(specializations).limit(1);
    if (existingSpecs.length > 0) {
      console.log("Database already seeded, skipping...");
      return;
    }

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

    const createdSpecs = await db.insert(specializations).values(specializationsData).returning();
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

    const createdDoctors = await db.insert(doctors).values(doctorsData).returning();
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

    console.log("Database seeding completed successfully!");
    console.log("\nSample login credentials:");
    console.log("Patient: patient@example.com / password123");
    console.log("Doctor: dr.smith@medbook.com / password123");

  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}