import {
  users,
  doctors,
  specializations,
  appointments,
  doctorAvailability,
  symptoms,
  diseases,
  diseaseSymptoms,
  userHealthAssessments,
  prescriptions,
  medications,
  prescriptionMedications,
  type User,
  type UpsertUser,
  type Doctor,
  type InsertDoctor,
  type DoctorWithDetails,
  type Specialization,
  type InsertSpecialization,
  type Appointment,
  type InsertAppointment,
  type AppointmentWithDetails,
  type DoctorAvailability,
  type InsertDoctorAvailability,
  type Symptom,
  type Disease,
  type DiseaseWithSymptoms,
  type UserHealthAssessment,
  type InsertUserHealthAssessment,
  type PredictionResult,
  type BMIData,
  type Prescription,
  type InsertPrescription,
  type PrescriptionWithDetails,
  type Medication,
  type InsertMedication,
  type PrescriptionMedication,
  type InsertPrescriptionMedication,
  loginSchema,
  signupSchema,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, desc, asc, like, ilike } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { mongoService } from "./mongodb";

// Interface for storage operations
export interface IStorage {
  // Authentication operations
  loginUser(email: string, password: string): Promise<User | null>;
  signupUser(userData: z.infer<typeof signupSchema>): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: UpsertUser): Promise<User>;
  
  // Specialization operations
  getSpecializations(): Promise<Specialization[]>;
  createSpecialization(specialization: InsertSpecialization): Promise<Specialization>;
  
  // Doctor operations
  getDoctors(): Promise<DoctorWithDetails[]>;
  getDoctorsBySpecialization(specializationId: number): Promise<DoctorWithDetails[]>;
  getDoctorById(id: number): Promise<DoctorWithDetails | undefined>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  updateDoctor(id: number, updates: Partial<InsertDoctor>): Promise<Doctor>;
  
  // Appointment operations
  getAppointments(): Promise<AppointmentWithDetails[]>;
  getAppointmentsByPatient(patientId: number): Promise<AppointmentWithDetails[]>;
  getAppointmentsByDoctor(doctorId: number): Promise<AppointmentWithDetails[]>;
  getUpcomingAppointments(userId: number): Promise<AppointmentWithDetails[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointmentStatus(id: number, status: string): Promise<Appointment>;
  
  // Doctor availability operations
  getDoctorAvailability(doctorId: number): Promise<DoctorAvailability[]>;
  setDoctorAvailability(availability: InsertDoctorAvailability): Promise<DoctorAvailability>;
  
  // Health assessment operations
  getSymptoms(): Promise<Symptom[]>;
  getDiseases(): Promise<Disease[]>;
  getDiseasesWithSymptoms(): Promise<DiseaseWithSymptoms[]>;
  predictDisease(symptoms: number[]): Promise<PredictionResult[]>;
  calculateBMI(height: number, weight: number, age: number, gender: string): Promise<BMIData>;
  saveHealthAssessment(assessment: InsertUserHealthAssessment): Promise<UserHealthAssessment>;

  // Prescription management operations
  getPrescriptions(): Promise<PrescriptionWithDetails[]>;
  getPrescriptionsByPatient(patientId: number): Promise<PrescriptionWithDetails[]>;
  getPrescriptionsByDoctor(doctorId: number): Promise<PrescriptionWithDetails[]>;
  getPrescriptionById(id: number): Promise<PrescriptionWithDetails | undefined>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescriptionStatus(id: number, status: string): Promise<Prescription>;
  addMedicationToPrescription(prescriptionMedication: InsertPrescriptionMedication): Promise<PrescriptionMedication>;
  
  // Medication operations
  getMedications(): Promise<Medication[]>;
  getMedicationById(id: number): Promise<Medication | undefined>;
  getMedicationsByCategory(category: string): Promise<Medication[]>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  searchMedications(query: string): Promise<Medication[]>;
}

export class DatabaseStorage implements IStorage {
  // Authentication operations
  async loginUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return null;
    
    return user;
  }

  async signupUser(userData: z.infer<typeof signupSchema>): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [user] = await db
      .insert(users)
      .values({
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        userType: userData.userType || "patient",
        profileImageUrl: userData.profileImageUrl,
      })
      .returning();
    
    // Also save to MongoDB for dual storage
    try {
      await mongoService.saveUser({
        id: user.id.toString(),
        email: user.email,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        profileImageUrl: user.profileImageUrl || undefined,
        hashedPassword: hashedPassword,
      });
    } catch (error) {
      console.error('Failed to save user to MongoDB:', error);
      // Continue with PostgreSQL user creation even if MongoDB fails
    }
    
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Specialization operations
  async getSpecializations(): Promise<Specialization[]> {
    return await db.select().from(specializations).orderBy(asc(specializations.name));
  }

  async createSpecialization(specialization: InsertSpecialization): Promise<Specialization> {
    const [newSpec] = await db
      .insert(specializations)
      .values(specialization)
      .returning();
    return newSpec;
  }

  // Doctor operations
  async getDoctors(): Promise<DoctorWithDetails[]> {
    return await db
      .select()
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(eq(doctors.isAvailable, true))
      .then(rows => 
        rows.map(row => ({
          ...row.doctors,
          user: row.users!,
          specialization: row.specializations!,
        }))
      );
  }

  async getDoctorsBySpecialization(specializationId: number): Promise<DoctorWithDetails[]> {
    return await db
      .select()
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(and(
        eq(doctors.specializationId, specializationId),
        eq(doctors.isAvailable, true)
      ))
      .then(rows => 
        rows.map(row => ({
          ...row.doctors,
          user: row.users!,
          specialization: row.specializations!,
        }))
      );
  }

  async getDoctorById(id: number): Promise<DoctorWithDetails | undefined> {
    const rows = await db
      .select()
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(eq(doctors.id, id));
    
    if (rows.length === 0) return undefined;
    
    const row = rows[0];
    return {
      ...row.doctors,
      user: row.users!,
      specialization: row.specializations!,
    };
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const [newDoctor] = await db
      .insert(doctors)
      .values(doctor)
      .returning();
    return newDoctor;
  }

  async updateDoctor(id: number, updates: Partial<InsertDoctor>): Promise<Doctor> {
    const [updatedDoctor] = await db
      .update(doctors)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(doctors.id, id))
      .returning();
    return updatedDoctor;
  }

  // Appointment operations
  async getAppointments(): Promise<AppointmentWithDetails[]> {
    return await db
      .select()
      .from(appointments)
      .leftJoin(users, eq(appointments.patientId, users.id))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime))
      .then(rows => 
        rows.map(row => ({
          ...row.appointments,
          patient: row.users!,
          doctor: {
            ...row.doctors!,
            user: { ...row.users! }, // This will be the doctor's user info
            specialization: row.specializations!,
          },
        }))
      );
  }

  async getAppointmentsByPatient(patientId: number): Promise<AppointmentWithDetails[]> {
    const rows = await db
      .select({
        appointment: appointments,
        patient: users,
        doctor: doctors,
        specialization: specializations,
      })
      .from(appointments)
      .leftJoin(users, eq(appointments.patientId, users.id))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(eq(appointments.patientId, patientId))
      .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime));

    // Get doctor user info separately
    const appointmentIds = rows.map(row => row.appointment.doctorId);
    const doctorUsers = await db
      .select({
        doctorId: doctors.id,
        user: users,
      })
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id));

    const doctorUserMap = new Map();
    for (const du of doctorUsers) {
      doctorUserMap.set(du.doctorId, du.user);
    }

    return rows.map(row => ({
      ...row.appointment,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: doctorUserMap.get(row.doctor!.id) || row.patient!, // Fallback, should be proper doctor user
        specialization: row.specialization!,
      },
    }));
  }

  async getAppointmentsByDoctor(doctorId: number): Promise<AppointmentWithDetails[]> {
    const rows = await db
      .select({
        appointment: appointments,
        patient: users,
        doctor: doctors,
        specialization: specializations,
      })
      .from(appointments)
      .leftJoin(users, eq(appointments.patientId, users.id))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(eq(appointments.doctorId, doctorId))
      .orderBy(desc(appointments.appointmentDate), desc(appointments.appointmentTime));

    // Get doctor user info
    const [doctorUserRow] = await db
      .select({
        user: users,
      })
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id))
      .where(eq(doctors.id, doctorId));

    return rows.map(row => ({
      ...row.appointment,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: doctorUserRow?.user || row.patient!, // Fallback
        specialization: row.specialization!,
      },
    }));
  }

  async getUpcomingAppointments(userId: number): Promise<AppointmentWithDetails[]> {
    const today = new Date().toISOString().split('T')[0];
    
    const rows = await db
      .select({
        appointment: appointments,
        patient: users,
        doctor: doctors,
        specialization: specializations,
      })
      .from(appointments)
      .leftJoin(users, eq(appointments.patientId, users.id))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .where(and(
        eq(appointments.patientId, userId),
        gte(appointments.appointmentDate, today)
      ))
      .orderBy(asc(appointments.appointmentDate), asc(appointments.appointmentTime));

    // Get all doctor user info for these appointments
    const doctorIds = Array.from(new Set(rows.map(row => row.doctor!.id)));
    const doctorUsersRows = await db
      .select({
        doctorId: doctors.id,
        user: users,
      })
      .from(doctors)
      .leftJoin(users, eq(doctors.userId, users.id));

    const doctorUserMap = new Map();
    for (const du of doctorUsersRows) {
      doctorUserMap.set(du.doctorId, du.user);
    }

    return rows.map(row => ({
      ...row.appointment,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: doctorUserMap.get(row.doctor!.id) || row.patient!, // Fallback
        specialization: row.specialization!,
      },
    }));
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db
      .insert(appointments)
      .values(appointment)
      .returning();
    return newAppointment;
  }

  async updateAppointmentStatus(id: number, status: string): Promise<Appointment> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set({ status, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  // Doctor availability operations
  async getDoctorAvailability(doctorId: number): Promise<DoctorAvailability[]> {
    return await db
      .select()
      .from(doctorAvailability)
      .where(and(
        eq(doctorAvailability.doctorId, doctorId),
        eq(doctorAvailability.isActive, true)
      ))
      .orderBy(asc(doctorAvailability.dayOfWeek), asc(doctorAvailability.startTime));
  }

  async setDoctorAvailability(availability: InsertDoctorAvailability): Promise<DoctorAvailability> {
    const [newAvailability] = await db
      .insert(doctorAvailability)
      .values(availability)
      .returning();
    return newAvailability;
  }

  // Health assessment operations
  async getSymptoms(): Promise<Symptom[]> {
    return await db.select().from(symptoms).orderBy(asc(symptoms.category), asc(symptoms.name));
  }

  async getDiseases(): Promise<Disease[]> {
    return await db.select().from(diseases).orderBy(asc(diseases.name));
  }

  async getDiseasesWithSymptoms(): Promise<DiseaseWithSymptoms[]> {
    const result = await db
      .select()
      .from(diseases)
      .leftJoin(diseaseSymptoms, eq(diseases.id, diseaseSymptoms.diseaseId))
      .leftJoin(symptoms, eq(diseaseSymptoms.symptomId, symptoms.id));

    const diseasesMap = new Map<number, DiseaseWithSymptoms>();
    
    for (const row of result) {
      const disease = row.diseases;
      if (!diseasesMap.has(disease.id)) {
        diseasesMap.set(disease.id, {
          ...disease,
          diseaseSymptoms: []
        });
      }
      
      if (row.disease_symptoms && row.symptoms) {
        diseasesMap.get(disease.id)!.diseaseSymptoms.push({
          ...row.disease_symptoms,
          symptom: row.symptoms
        });
      }
    }
    
    return Array.from(diseasesMap.values());
  }

  async predictDisease(symptomIds: number[]): Promise<PredictionResult[]> {
    // Enhanced ML algorithm with weighted symptom matching
    const diseasesWithSymptoms = await this.getDiseasesWithSymptoms();
    const predictions: PredictionResult[] = [];

    console.log(`Predicting for symptom IDs: ${symptomIds.join(', ')}`);
    console.log(`Found ${diseasesWithSymptoms.length} diseases with symptoms`);

    for (const disease of diseasesWithSymptoms) {
      const diseaseSymptomIds = disease.diseaseSymptoms.map(ds => ds.symptomId);
      const matchedSymptoms = symptomIds.filter(id => diseaseSymptomIds.includes(id));
      const matchCount = matchedSymptoms.length;
      
      console.log(`Disease: ${disease.name}, Symptoms: [${diseaseSymptomIds.join(', ')}], Matches: ${matchCount}`);
      
      if (matchCount > 0) {
        // Calculate weighted probability using symptom weights
        let weightedScore = 0;
        let totalPossibleWeight = 0;
        
        for (const diseaseSymptom of disease.diseaseSymptoms) {
          const weight = parseFloat(diseaseSymptom.weight || "0.5");
          totalPossibleWeight += weight;
          
          if (symptomIds.includes(diseaseSymptom.symptomId)) {
            weightedScore += weight;
            console.log(`  Matched symptom ${diseaseSymptom.symptomId} with weight ${weight}`);
          }
        }
        
        const probability = weightedScore / totalPossibleWeight;
        const confidence = matchCount / diseaseSymptomIds.length;
        
        console.log(`  ${disease.name}: probability=${probability.toFixed(3)}, confidence=${confidence.toFixed(3)}`);
        
        // Include diseases with any symptom match
        if (probability > 0.05) { // Lower threshold to catch more matches
          predictions.push({
            diseaseId: disease.id,
            diseaseName: disease.name,
            probability,
            confidence,
            recommendedSpecialization: disease.recommendedSpecialization || undefined,
            precautions: disease.precautions || []
          });
        }
      }
    }

    console.log(`Final predictions: ${predictions.length} diseases found`);
    // Sort by probability descending
    return predictions.sort((a, b) => b.probability - a.probability).slice(0, 8);
  }

  async calculateBMI(height: number, weight: number, age: number, gender: string): Promise<BMIData> {
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    
    let category: string;
    if (bmi < 18.5) {
      category = "Underweight";
    } else if (bmi < 25) {
      category = "Normal weight";
    } else if (bmi < 30) {
      category = "Overweight";
    } else {
      category = "Obese";
    }

    return {
      height,
      weight,
      bmi,
      category
    };
  }

  async saveHealthAssessment(assessment: InsertUserHealthAssessment): Promise<UserHealthAssessment> {
    const [result] = await db.insert(userHealthAssessments).values(assessment).returning();
    return result;
  }

  // Prescription management operations
  async getPrescriptions(): Promise<PrescriptionWithDetails[]> {
    const rows = await db
      .select({
        prescription: prescriptions,
        patient: users,
        doctor: doctors,
        doctorUser: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
        specialization: specializations,
        appointment: appointments,
      })
      .from(prescriptions)
      .leftJoin(users, eq(prescriptions.patientId, users.id))
      .leftJoin(doctors, eq(prescriptions.doctorId, doctors.id))
      .leftJoin(users as any, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .leftJoin(appointments, eq(prescriptions.appointmentId, appointments.id))
      .orderBy(desc(prescriptions.prescribedDate));

    // Get medications for each prescription
    const prescriptionIds = rows.map(row => row.prescription.id);
    const medicationsData = await db
      .select({
        prescriptionMedication: prescriptionMedications,
        medication: medications,
      })
      .from(prescriptionMedications)
      .leftJoin(medications, eq(prescriptionMedications.medicationId, medications.id))
      .where(eq(prescriptionMedications.prescriptionId, prescriptionIds[0] || 0));

    return rows.map(row => ({
      ...row.prescription,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: row.doctorUser!,
        specialization: row.specialization!,
      },
      appointment: row.appointment,
      medications: medicationsData
        .filter(med => med.prescriptionMedication.prescriptionId === row.prescription.id)
        .map(med => ({
          ...med.prescriptionMedication,
          medication: med.medication!,
        })),
    }));
  }

  async getPrescriptionsByPatient(patientId: number): Promise<PrescriptionWithDetails[]> {
    // First get prescriptions with patient info
    const prescriptionRows = await db
      .select({
        prescription: prescriptions,
        patient: users,
      })
      .from(prescriptions)
      .leftJoin(users, eq(prescriptions.patientId, users.id))
      .where(eq(prescriptions.patientId, patientId))
      .orderBy(desc(prescriptions.prescribedDate));

    // Then get doctor info separately to avoid alias conflicts
    const enrichedRows = [];
    for (const row of prescriptionRows) {
      const doctorInfo = await db
        .select({
          doctor: doctors,
          doctorUser: users,
          specialization: specializations,
        })
        .from(doctors)
        .leftJoin(users, eq(doctors.userId, users.id))
        .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
        .where(eq(doctors.id, row.prescription.doctorId))
        .limit(1);

      const appointmentInfo = row.prescription.appointmentId 
        ? await db
            .select()
            .from(appointments)
            .where(eq(appointments.id, row.prescription.appointmentId))
            .limit(1)
        : [];

      enrichedRows.push({
        prescription: row.prescription,
        patient: row.patient,
        doctor: doctorInfo[0]?.doctor || null,
        doctorUser: doctorInfo[0]?.doctorUser || null,
        specialization: doctorInfo[0]?.specialization || null,
        appointment: appointmentInfo[0] || null,
      });
    }

    return this.enrichPrescriptionsWithMedications(enrichedRows);
  }

  async getPrescriptionsByDoctor(doctorId: number): Promise<PrescriptionWithDetails[]> {
    const rows = await db
      .select({
        prescription: prescriptions,
        patient: users,
        doctor: doctors,
        doctorUser: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
        specialization: specializations,
        appointment: appointments,
      })
      .from(prescriptions)
      .leftJoin(users, eq(prescriptions.patientId, users.id))
      .leftJoin(doctors, eq(prescriptions.doctorId, doctors.id))
      .leftJoin(users as any, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .leftJoin(appointments, eq(prescriptions.appointmentId, appointments.id))
      .where(eq(prescriptions.doctorId, doctorId))
      .orderBy(desc(prescriptions.prescribedDate));

    return this.enrichPrescriptionsWithMedications(rows);
  }

  async getPrescriptionById(id: number): Promise<PrescriptionWithDetails | undefined> {
    const [row] = await db
      .select({
        prescription: prescriptions,
        patient: users,
        doctor: doctors,
        doctorUser: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
        specialization: specializations,
        appointment: appointments,
      })
      .from(prescriptions)
      .leftJoin(users, eq(prescriptions.patientId, users.id))
      .leftJoin(doctors, eq(prescriptions.doctorId, doctors.id))
      .leftJoin(users as any, eq(doctors.userId, users.id))
      .leftJoin(specializations, eq(doctors.specializationId, specializations.id))
      .leftJoin(appointments, eq(prescriptions.appointmentId, appointments.id))
      .where(eq(prescriptions.id, id));

    if (!row) return undefined;

    const medicationsData = await db
      .select({
        prescriptionMedication: prescriptionMedications,
        medication: medications,
      })
      .from(prescriptionMedications)
      .leftJoin(medications, eq(prescriptionMedications.medicationId, medications.id))
      .where(eq(prescriptionMedications.prescriptionId, id));

    return {
      ...row.prescription,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: row.doctorUser!,
        specialization: row.specialization!,
      },
      appointment: row.appointment,
      medications: medicationsData.map(med => ({
        ...med.prescriptionMedication,
        medication: med.medication!,
      })),
    };
  }

  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const [newPrescription] = await db
      .insert(prescriptions)
      .values(prescription)
      .returning();
    return newPrescription;
  }

  async updatePrescriptionStatus(id: number, status: string): Promise<Prescription> {
    const [updatedPrescription] = await db
      .update(prescriptions)
      .set({ status, updatedAt: new Date() })
      .where(eq(prescriptions.id, id))
      .returning();
    return updatedPrescription;
  }

  async addMedicationToPrescription(prescriptionMedication: InsertPrescriptionMedication): Promise<PrescriptionMedication> {
    const [newMedication] = await db
      .insert(prescriptionMedications)
      .values(prescriptionMedication)
      .returning();
    return newMedication;
  }

  // Medication operations
  async getMedications(): Promise<Medication[]> {
    return await db.select().from(medications).orderBy(asc(medications.category), asc(medications.name));
  }

  async getMedicationById(id: number): Promise<Medication | undefined> {
    const [medication] = await db.select().from(medications).where(eq(medications.id, id));
    return medication;
  }

  async getMedicationsByCategory(category: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(eq(medications.category, category))
      .orderBy(asc(medications.name));
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [newMedication] = await db
      .insert(medications)
      .values(medication)
      .returning();
    return newMedication;
  }

  async searchMedications(query: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(
        and(
          ilike(medications.name, `%${query}%`),
          ilike(medications.genericName, `%${query}%`)
        )
      )
      .orderBy(asc(medications.name));
  }

  private async enrichPrescriptionsWithMedications(rows: any[]): Promise<PrescriptionWithDetails[]> {
    if (rows.length === 0) return [];

    const prescriptionIds = rows.map(row => row.prescription.id);
    const medicationsData = await db
      .select({
        prescriptionMedication: prescriptionMedications,
        medication: medications,
      })
      .from(prescriptionMedications)
      .leftJoin(medications, eq(prescriptionMedications.medicationId, medications.id))
      .where(eq(prescriptionMedications.prescriptionId, prescriptionIds[0] || 0));

    return rows.map(row => ({
      ...row.prescription,
      patient: row.patient!,
      doctor: {
        ...row.doctor!,
        user: row.doctorUser!,
        specialization: row.specialization!,
      },
      appointment: row.appointment,
      medications: medicationsData
        .filter(med => med.prescriptionMedication.prescriptionId === row.prescription.id)
        .map(med => ({
          ...med.prescriptionMedication,
          medication: med.medication!,
        })),
    }));
  }
}

export const storage = new DatabaseStorage();
