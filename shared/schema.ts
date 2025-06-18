import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  date,
  time,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with independent authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type").notNull().default("patient"), // "patient" or "doctor"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const specializations = pgTable("specializations", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  specializationId: integer("specialization_id").notNull().references(() => specializations.id),
  licenseNumber: varchar("license_number").notNull().unique(),
  experience: integer("experience"), // years of experience
  rating: integer("rating").default(0), // out of 5, stored as integer (e.g., 45 = 4.5)
  location: varchar("location"),
  bio: text("bio"),
  isAvailable: boolean("is_available").default(true),
  consultationFee: integer("consultation_fee"), // in cents
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => users.id),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id),
  appointmentDate: date("appointment_date").notNull(),
  appointmentTime: time("appointment_time").notNull(),
  status: varchar("status").notNull().default("pending"), // "pending", "confirmed", "completed", "cancelled"
  reason: text("reason"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const doctorAvailability = pgTable("doctor_availability", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  isActive: boolean("is_active").default(true),
});

// Disease prediction tables
export const symptoms = pgTable("symptoms", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const diseases = pgTable("diseases", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  severity: varchar("severity", { length: 50 }),
  recommendedSpecialization: varchar("recommended_specialization", { length: 100 }),
  precautions: text("precautions").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const diseaseSymptoms = pgTable("disease_symptoms", {
  id: serial("id").primaryKey(),
  diseaseId: integer("disease_id").references(() => diseases.id).notNull(),
  symptomId: integer("symptom_id").references(() => symptoms.id).notNull(),
  weight: varchar("weight", { length: 10 }).default("1.0"), // symptom importance weight
});

export const userHealthAssessments = pgTable("user_health_assessments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  symptoms: integer("symptoms").array().notNull(),
  predictedDiseases: jsonb("predicted_diseases"), // array of {diseaseId, probability, confidence}
  bmiData: jsonb("bmi_data"), // {height, weight, bmi, category}
  assessmentDate: timestamp("assessment_date").defaultNow(),
  notes: text("notes"),
});

// Prescription management tables
export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id, { onDelete: "cascade" }),
  appointmentId: integer("appointment_id").references(() => appointments.id, { onDelete: "set null" }),
  diagnosis: text("diagnosis").notNull(),
  notes: text("notes"),
  status: varchar("status", { length: 50 }).notNull().default("active"), // active, completed, cancelled
  prescribedDate: timestamp("prescribed_date").defaultNow(),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  genericName: varchar("generic_name", { length: 255 }),
  category: varchar("category", { length: 100 }).notNull(),
  dosageForm: varchar("dosage_form", { length: 100 }).notNull(), // tablet, capsule, syrup, injection
  strength: varchar("strength", { length: 100 }),
  manufacturer: varchar("manufacturer", { length: 255 }),
  description: text("description"),
  sideEffects: text("side_effects"),
  contraindications: text("contraindications"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const prescriptionMedications = pgTable("prescription_medications", {
  id: serial("id").primaryKey(),
  prescriptionId: integer("prescription_id").notNull().references(() => prescriptions.id, { onDelete: "cascade" }),
  medicationId: integer("medication_id").notNull().references(() => medications.id, { onDelete: "cascade" }),
  dosage: varchar("dosage", { length: 100 }).notNull(),
  frequency: varchar("frequency", { length: 100 }).notNull(),
  duration: varchar("duration", { length: 100 }).notNull(),
  instructions: text("instructions"),
  quantity: integer("quantity").notNull(),
  refills: integer("refills").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  doctorProfile: many(doctors),
  appointments: many(appointments),
}));

export const specializationsRelations = relations(specializations, ({ many }) => ({
  doctors: many(doctors),
}));

export const doctorsRelations = relations(doctors, ({ one, many }) => ({
  user: one(users, {
    fields: [doctors.userId],
    references: [users.id],
  }),
  specialization: one(specializations, {
    fields: [doctors.specializationId],
    references: [specializations.id],
  }),
  appointments: many(appointments),
  availability: many(doctorAvailability),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  patient: one(users, {
    fields: [appointments.patientId],
    references: [users.id],
  }),
  doctor: one(doctors, {
    fields: [appointments.doctorId],
    references: [doctors.id],
  }),
}));

export const doctorAvailabilityRelations = relations(doctorAvailability, ({ one }) => ({
  doctor: one(doctors, {
    fields: [doctorAvailability.doctorId],
    references: [doctors.id],
  }),
}));

export const symptomsRelations = relations(symptoms, ({ many }) => ({
  diseaseSymptoms: many(diseaseSymptoms),
}));

export const diseasesRelations = relations(diseases, ({ many }) => ({
  diseaseSymptoms: many(diseaseSymptoms),
}));

export const diseaseSymptomsRelations = relations(diseaseSymptoms, ({ one }) => ({
  disease: one(diseases, {
    fields: [diseaseSymptoms.diseaseId],
    references: [diseases.id],
  }),
  symptom: one(symptoms, {
    fields: [diseaseSymptoms.symptomId],
    references: [symptoms.id],
  }),
}));

export const userHealthAssessmentsRelations = relations(userHealthAssessments, ({ one }) => ({
  user: one(users, {
    fields: [userHealthAssessments.userId],
    references: [users.id],
  }),
}));

// Prescription relations
export const prescriptionsRelations = relations(prescriptions, ({ one, many }) => ({
  patient: one(users, {
    fields: [prescriptions.patientId],
    references: [users.id],
  }),
  doctor: one(doctors, {
    fields: [prescriptions.doctorId],
    references: [doctors.id],
  }),
  appointment: one(appointments, {
    fields: [prescriptions.appointmentId],
    references: [appointments.id],
  }),
  medications: many(prescriptionMedications),
}));

export const medicationsRelations = relations(medications, ({ many }) => ({
  prescriptions: many(prescriptionMedications),
}));

export const prescriptionMedicationsRelations = relations(prescriptionMedications, ({ one }) => ({
  prescription: one(prescriptions, {
    fields: [prescriptionMedications.prescriptionId],
    references: [prescriptions.id],
  }),
  medication: one(medications, {
    fields: [prescriptionMedications.medicationId],
    references: [medications.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = insertUserSchema.extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const insertSpecializationSchema = createInsertSchema(specializations).omit({
  id: true,
  createdAt: true,
});

export const insertDoctorSchema = createInsertSchema(doctors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDoctorAvailabilitySchema = createInsertSchema(doctorAvailability).omit({
  id: true,
});

// Prescription insert schemas
export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPrescriptionMedicationSchema = createInsertSchema(prescriptionMedications).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Specialization = typeof specializations.$inferSelect;
export type InsertSpecialization = z.infer<typeof insertSpecializationSchema>;
export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type DoctorAvailability = typeof doctorAvailability.$inferSelect;
export type InsertDoctorAvailability = z.infer<typeof insertDoctorAvailabilitySchema>;

// Prescription types
export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type PrescriptionMedication = typeof prescriptionMedications.$inferSelect;
export type InsertPrescriptionMedication = z.infer<typeof insertPrescriptionMedicationSchema>;

// Extended types for API responses
export type DoctorWithDetails = Doctor & {
  user: User;
  specialization: Specialization;
  availability?: DoctorAvailability[];
};

export type AppointmentWithDetails = Appointment & {
  patient: User;
  doctor: Doctor & {
    user: User;
    specialization: Specialization;
  };
};

// Prescription extended types
export type PrescriptionWithDetails = Prescription & {
  patient: User;
  doctor: Doctor & {
    user: User;
    specialization: Specialization;
  };
  appointment?: Appointment;
  medications: (PrescriptionMedication & {
    medication: Medication;
  })[];
};

export type MedicationWithPrescriptions = Medication & {
  prescriptions: (PrescriptionMedication & {
    prescription: Prescription;
  })[];
};

// ML Disease Detection Types
export type Symptom = typeof symptoms.$inferSelect;
export type InsertSymptom = typeof symptoms.$inferInsert;
export type Disease = typeof diseases.$inferSelect;
export type InsertDisease = typeof diseases.$inferInsert;
export type DiseaseSymptom = typeof diseaseSymptoms.$inferSelect;
export type InsertDiseaseSymptom = typeof diseaseSymptoms.$inferInsert;
export type UserHealthAssessment = typeof userHealthAssessments.$inferSelect;
export type InsertUserHealthAssessment = typeof userHealthAssessments.$inferInsert;

export type DiseaseWithSymptoms = Disease & {
  diseaseSymptoms: (DiseaseSymptom & {
    symptom: Symptom;
  })[];
};

export type PredictionResult = {
  diseaseId: number;
  diseaseName: string;
  probability: number;
  confidence: number;
  recommendedSpecialization?: string;
  precautions: string[];
};

export type BMIData = {
  height: number; // in cm
  weight: number; // in kg
  bmi: number;
  category: string;
};
