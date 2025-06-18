import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { insertAppointmentSchema, insertDoctorSchema, insertSpecializationSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Seed database with sample data
  await seedDatabase();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Specializations routes
  app.get('/api/specializations', async (req, res) => {
    try {
      const specializations = await storage.getSpecializations();
      res.json(specializations);
    } catch (error) {
      console.error("Error fetching specializations:", error);
      res.status(500).json({ message: "Failed to fetch specializations" });
    }
  });

  app.post('/api/specializations', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertSpecializationSchema.parse(req.body);
      const specialization = await storage.createSpecialization(validatedData);
      res.status(201).json(specialization);
    } catch (error) {
      console.error("Error creating specialization:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create specialization" });
      }
    }
  });

  // Doctors routes
  app.get('/api/doctors', async (req, res) => {
    try {
      const { specialization } = req.query;
      let doctors;
      
      if (specialization && typeof specialization === 'string') {
        const specializationId = parseInt(specialization);
        doctors = await storage.getDoctorsBySpecialization(specializationId);
      } else {
        doctors = await storage.getDoctors();
      }
      
      res.json(doctors);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      res.status(500).json({ message: "Failed to fetch doctors" });
    }
  });

  app.get('/api/doctors/:id', async (req, res) => {
    try {
      const doctorId = parseInt(req.params.id);
      const doctor = await storage.getDoctorById(doctorId);
      
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      
      res.json(doctor);
    } catch (error) {
      console.error("Error fetching doctor:", error);
      res.status(500).json({ message: "Failed to fetch doctor" });
    }
  });

  app.post('/api/doctors', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertDoctorSchema.parse({
        ...req.body,
        userId,
      });
      
      const doctor = await storage.createDoctor(validatedData);
      res.status(201).json(doctor);
    } catch (error) {
      console.error("Error creating doctor profile:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create doctor profile" });
      }
    }
  });

  // Appointments routes
  app.get('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const appointments = await storage.getAppointmentsByPatient(userId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.get('/api/appointments/upcoming', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const appointments = await storage.getUpcomingAppointments(userId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching upcoming appointments:", error);
      res.status(500).json({ message: "Failed to fetch upcoming appointments" });
    }
  });

  app.post('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertAppointmentSchema.parse({
        ...req.body,
        patientId: userId,
      });
      
      // Check for appointment conflicts
      const existingAppointments = await storage.getAppointmentsByDoctor(validatedData.doctorId);
      const hasConflict = existingAppointments.some(apt => 
        apt.appointmentDate === validatedData.appointmentDate &&
        apt.appointmentTime === validatedData.appointmentTime &&
        apt.status !== 'cancelled'
      );
      
      if (hasConflict) {
        return res.status(409).json({ message: "This time slot is already booked" });
      }
      
      const appointment = await storage.createAppointment(validatedData);
      res.status(201).json(appointment);
    } catch (error) {
      console.error("Error creating appointment:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create appointment" });
      }
    }
  });

  app.patch('/api/appointments/:id/status', isAuthenticated, async (req, res) => {
    try {
      const appointmentId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const appointment = await storage.updateAppointmentStatus(appointmentId, status);
      res.json(appointment);
    } catch (error) {
      console.error("Error updating appointment status:", error);
      res.status(500).json({ message: "Failed to update appointment status" });
    }
  });

  // Doctor availability routes
  app.get('/api/doctors/:id/availability', async (req, res) => {
    try {
      const doctorId = parseInt(req.params.id);
      const availability = await storage.getDoctorAvailability(doctorId);
      res.json(availability);
    } catch (error) {
      console.error("Error fetching doctor availability:", error);
      res.status(500).json({ message: "Failed to fetch doctor availability" });
    }
  });

  // MongoDB users endpoint
  app.get('/api/mongodb/users', async (req, res) => {
    try {
      const { mongoService } = await import("./mongodb");
      const users = await mongoService.getAllUsers();
      res.json({
        connected: mongoService.isConnected(),
        userCount: users.length,
        users: users.map(user => ({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }))
      });
    } catch (error) {
      console.error("Error fetching MongoDB users:", error);
      res.status(500).json({ message: "Failed to fetch MongoDB users", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Health assessment routes
  app.get('/api/symptoms', async (req, res) => {
    try {
      const symptoms = await storage.getSymptoms();
      res.json(symptoms);
    } catch (error) {
      console.error("Error fetching symptoms:", error);
      res.status(500).json({ message: "Failed to fetch symptoms" });
    }
  });

  app.post('/api/health/predict-disease', isAuthenticated, async (req: any, res) => {
    try {
      const { symptoms: symptomIds } = req.body;
      
      if (!Array.isArray(symptomIds) || symptomIds.length === 0) {
        return res.status(400).json({ message: "Invalid symptoms array" });
      }

      const predictions = await storage.predictDisease(symptomIds);
      
      // Save assessment to database only if user is authenticated
      if (req.user && req.user.id) {
        await storage.saveHealthAssessment({
          userId: req.user.id,
          symptoms: symptomIds,
          predictedDiseases: predictions,
          bmiData: null,
        });
      }

      res.json({ predictions });
    } catch (error) {
      console.error("Error predicting disease:", error);
      res.status(500).json({ message: "Failed to predict disease" });
    }
  });

  app.post('/api/health/calculate-bmi', isAuthenticated, async (req: any, res) => {
    try {
      const { height, weight, age, gender } = req.body;
      
      if (!height || !weight || !age || !gender) {
        return res.status(400).json({ message: "Missing required BMI parameters" });
      }

      const bmiData = await storage.calculateBMI(height, weight, age, gender);
      
      // Save BMI data to database only if user is authenticated
      if (req.user && req.user.id) {
        await storage.saveHealthAssessment({
          userId: req.user.id,
          symptoms: [],
          predictedDiseases: null,
          bmiData,
        });
      }

      res.json({ bmiData });
    } catch (error) {
      console.error("Error calculating BMI:", error);
      res.status(500).json({ message: "Failed to calculate BMI" });
    }
  });

  // Prescription management routes
  app.get('/api/prescriptions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const prescriptions = await storage.getPrescriptionsByPatient(userId);
      res.json(prescriptions);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.get('/api/prescriptions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const prescriptionId = parseInt(req.params.id);
      const prescription = await storage.getPrescriptionById(prescriptionId);
      
      if (!prescription) {
        return res.status(404).json({ message: "Prescription not found" });
      }

      // Check if user has access to this prescription
      const userId = req.user.claims.sub;
      if (prescription.patientId !== userId && prescription.doctor.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(prescription);
    } catch (error) {
      console.error("Error fetching prescription:", error);
      res.status(500).json({ message: "Failed to fetch prescription" });
    }
  });

  app.post('/api/prescriptions', isAuthenticated, async (req: any, res) => {
    try {
      const { patientId, doctorId, appointmentId, diagnosis, notes, medications, validUntil } = req.body;
      
      if (!patientId || !doctorId || !diagnosis || !medications || !Array.isArray(medications)) {
        return res.status(400).json({ message: "Missing required prescription data" });
      }

      // Create prescription
      const prescription = await storage.createPrescription({
        patientId,
        doctorId,
        appointmentId: appointmentId || null,
        diagnosis,
        notes: notes || null,
        validUntil: validUntil ? new Date(validUntil) : null,
      });

      // Add medications to prescription
      for (const med of medications) {
        await storage.addMedicationToPrescription({
          prescriptionId: prescription.id,
          medicationId: med.medicationId,
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration,
          instructions: med.instructions || null,
          quantity: med.quantity,
          refills: med.refills || 0,
        });
      }

      // Return complete prescription with medications
      const completePrescription = await storage.getPrescriptionById(prescription.id);
      res.json(completePrescription);
    } catch (error) {
      console.error("Error creating prescription:", error);
      res.status(500).json({ message: "Failed to create prescription" });
    }
  });

  app.patch('/api/prescriptions/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const prescriptionId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!['active', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const prescription = await storage.updatePrescriptionStatus(prescriptionId, status);
      res.json(prescription);
    } catch (error) {
      console.error("Error updating prescription status:", error);
      res.status(500).json({ message: "Failed to update prescription status" });
    }
  });

  // Medication routes
  app.get('/api/medications', async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let medications;
      if (search) {
        medications = await storage.searchMedications(search as string);
      } else if (category) {
        medications = await storage.getMedicationsByCategory(category as string);
      } else {
        medications = await storage.getMedications();
      }
      
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.get('/api/medications/:id', async (req, res) => {
    try {
      const medicationId = parseInt(req.params.id);
      const medication = await storage.getMedicationById(medicationId);
      
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      
      res.json(medication);
    } catch (error) {
      console.error("Error fetching medication:", error);
      res.status(500).json({ message: "Failed to fetch medication" });
    }
  });

  app.post('/api/medications', isAuthenticated, async (req: any, res) => {
    try {
      const medicationData = req.body;
      
      if (!medicationData.name || !medicationData.category || !medicationData.dosageForm) {
        return res.status(400).json({ message: "Missing required medication data" });
      }
      
      const medication = await storage.createMedication(medicationData);
      res.json(medication);
    } catch (error) {
      console.error("Error creating medication:", error);
      res.status(500).json({ message: "Failed to create medication" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
