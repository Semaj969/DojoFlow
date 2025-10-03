import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { requirePermission, requireRole, getCurrentUserRole } from "./rbac";
import {
  insertStudentSchema,
  insertGuardianSchema,
  insertProgramSchema,
  insertRankSchema,
  insertClassSchema,
  insertEnrollmentSchema,
  insertAttendanceSchema,
  insertMembershipPlanSchema,
  insertEventSchema,
  insertRegistrationSchema,
  insertAnnouncementSchema,
  insertTenantSettingsSchema,
  users,
} from "@shared/schema";
import { z } from "zod";
import Stripe from "stripe";
import { eq, and } from "drizzle-orm";
import { db } from "./db";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found. Billing features will be disabled.');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-09-30.clover" as any,
}) : null;

// Helper to get tenant ID from request
function getTenantId(req: any): string {
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString();
  const subdomain = host.split(".")[0];
  if (!subdomain || subdomain === "www") {
    throw new Error("Tenant not resolved from subdomain");
  }
  return subdomain;
}

// Helper to get user's tenant
async function getUserTenant(req: any): Promise<string> {
  const user = req.user as any;
  if (!user?.claims?.sub) {
    throw new Error("User not authenticated");
  }
  
  const userRecord = await storage.getUser(user.claims.sub);
  if (!userRecord?.tenantId) {
    throw new Error("User not associated with tenant");
  }
  
  return userRecord.tenantId;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard analytics
  app.get('/api/dashboard/stats', isAuthenticated, requirePermission('viewBasicReports'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const stats = await storage.getDashboardStats(tenantId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Student routes
  app.get('/api/students', isAuthenticated, requirePermission('viewStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;
      
      const students = await storage.getStudents(tenantId, limit, offset);
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.post('/api/students', isAuthenticated, requirePermission('manageStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const studentData = insertStudentSchema.parse({ ...req.body, tenantId });
      
      // Generate PIN if not provided
      if (!studentData.pin) {
        studentData.pin = Math.floor(1000 + Math.random() * 9000).toString();
      }
      
      // Create guardian if provided
      let guardianId = undefined;
      if (req.body.guardian && req.body.guardian.firstName) {
        const guardianData = insertGuardianSchema.parse({ ...req.body.guardian, tenantId });
        const guardian = await storage.createGuardian(guardianData);
        guardianId = guardian.id;
      }
      
      const student = await storage.createStudent({
        ...studentData,
        guardianId,
      });
      
      res.json(student);
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(500).json({ message: "Failed to create student" });
    }
  });

  app.get('/api/students/:id', isAuthenticated, requirePermission('viewStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const student = await storage.getStudent(tenantId, req.params.id);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      console.error("Error fetching student:", error);
      res.status(500).json({ message: "Failed to fetch student" });
    }
  });

  app.patch('/api/students/:id', isAuthenticated, requirePermission('manageStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const updates = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(tenantId, req.params.id, updates);
      res.json(student);
    } catch (error) {
      console.error("Error updating student:", error);
      res.status(500).json({ message: "Failed to update student" });
    }
  });

  app.delete('/api/students/:id', isAuthenticated, requirePermission('manageStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      await storage.deleteStudent(tenantId, req.params.id);
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  app.post('/api/students/import', isAuthenticated, requirePermission('manageStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { students } = req.body;
      
      if (!Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ message: "Invalid import data" });
      }

      let imported = 0;
      const errors = [];

      for (const studentData of students) {
        try {
          const validatedData = insertStudentSchema.parse({ ...studentData, tenantId });
          await storage.createStudent(validatedData);
          imported++;
        } catch (error: any) {
          errors.push({ student: studentData, error: error.message });
        }
      }

      res.json({ 
        imported, 
        total: students.length, 
        errors: errors.length > 0 ? errors : undefined 
      });
    } catch (error) {
      console.error("Error importing students:", error);
      res.status(500).json({ message: "Failed to import students" });
    }
  });

  // Program routes
  app.get('/api/programs', isAuthenticated, requirePermission('viewPrograms'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const programs = await storage.getPrograms(tenantId);
      res.json(programs);
    } catch (error) {
      console.error("Error fetching programs:", error);
      res.status(500).json({ message: "Failed to fetch programs" });
    }
  });

  app.post('/api/programs', isAuthenticated, requirePermission('managePrograms'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const programData = insertProgramSchema.parse({ ...req.body, tenantId });
      const program = await storage.createProgram(programData);
      res.json(program);
    } catch (error) {
      console.error("Error creating program:", error);
      res.status(500).json({ message: "Failed to create program" });
    }
  });

  // Rank routes
  app.get('/api/ranks', isAuthenticated, requirePermission('viewPrograms'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const programId = req.query.programId as string;
      const ranks = await storage.getRanks(tenantId, programId);
      res.json(ranks);
    } catch (error) {
      console.error("Error fetching ranks:", error);
      res.status(500).json({ message: "Failed to fetch ranks" });
    }
  });

  app.post('/api/ranks', isAuthenticated, requirePermission('managePrograms'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const rankData = insertRankSchema.parse({ ...req.body, tenantId });
      const rank = await storage.createRank(rankData);
      res.json(rank);
    } catch (error) {
      console.error("Error creating rank:", error);
      res.status(500).json({ message: "Failed to create rank" });
    }
  });

  app.post('/api/students/:studentId/promote', isAuthenticated, requirePermission('managePrograms'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const userId = req.user.claims.sub;
      const { rankId, notes } = req.body;
      
      const promotion = await storage.promoteStudent(tenantId, req.params.studentId, rankId, userId, notes);
      res.json(promotion);
    } catch (error) {
      console.error("Error promoting student:", error);
      res.status(500).json({ message: "Failed to promote student" });
    }
  });
  
  app.get('/api/students/:studentId/rank-history', isAuthenticated, requirePermission('viewStudents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const history = await storage.getStudentRankHistory(tenantId, req.params.studentId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching rank history:", error);
      res.status(500).json({ message: "Failed to fetch rank history" });
    }
  });
  
  app.get('/api/ranks/belt-distribution', isAuthenticated, requirePermission('viewBasicReports'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const programId = req.query.programId as string;
      const distribution = await storage.getBeltDistribution(tenantId, programId);
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching belt distribution:", error);
      res.status(500).json({ message: "Failed to fetch belt distribution" });
    }
  });

  // Class routes
  app.get('/api/classes', isAuthenticated, requirePermission('viewClasses'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const startDate = req.query.from ? new Date(req.query.from as string) : undefined;
      const endDate = req.query.to ? new Date(req.query.to as string) : undefined;
      
      const classes = await storage.getClasses(tenantId, startDate, endDate);
      res.json(classes);
    } catch (error) {
      console.error("Error fetching classes:", error);
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.post('/api/classes', isAuthenticated, requirePermission('manageClasses'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const classData = insertClassSchema.parse({ ...req.body, tenantId });
      const newClass = await storage.createClass(classData);
      res.json(newClass);
    } catch (error) {
      console.error("Error creating class:", error);
      res.status(500).json({ message: "Failed to create class" });
    }
  });

  app.post('/api/classes/:classId/enroll', isAuthenticated, requirePermission('manageClasses'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { studentId } = req.body;
      
      const enrollment = await storage.enrollStudent({
        tenantId,
        classId: req.params.classId,
        studentId,
        status: "enrolled",
      });
      
      res.json(enrollment);
    } catch (error) {
      console.error("Error enrolling student:", error);
      res.status(500).json({ message: "Failed to enroll student" });
    }
  });

  app.get('/api/classes/:classId/enrollments', isAuthenticated, requirePermission('viewClasses'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const enrollments = await storage.getClassEnrollments(tenantId, req.params.classId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // Attendance routes
  app.post('/api/attendance/checkin', async (req, res) => {
    try {
      const { pin, barcode, classId, tenantSlug, method = 'kiosk' } = req.body;
      
      if (!tenantSlug) {
        return res.status(400).json({ message: "Tenant slug is required" });
      }
      
      const tenant = await storage.getTenant(tenantSlug);
      if (!tenant) {
        return res.status(404).json({ message: "Tenant not found" });
      }
      
      let student;
      if (pin) {
        student = await storage.getStudentByPin(tenant.id, pin);
      } else if (barcode) {
        student = await storage.getStudentByBarcode(tenant.id, barcode);
      }
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      
      const attendance = await storage.checkInStudent({
        tenantId: tenant.id,
        classId,
        studentId: student.id,
        method,
      });
      
      res.json({
        success: true,
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
        },
        checkInTime: attendance.checkInAt,
      });
    } catch (error) {
      console.error("Error checking in student:", error);
      res.status(500).json({ message: "Failed to check in student" });
    }
  });

  app.get('/api/classes/:classId/attendance', isAuthenticated, requirePermission('viewAttendance'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const attendance = await storage.getClassAttendance(tenantId, req.params.classId);
      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  // Membership plan routes
  app.get('/api/membership-plans', isAuthenticated, requirePermission('viewMemberships'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const plans = await storage.getMembershipPlans(tenantId);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching membership plans:", error);
      res.status(500).json({ message: "Failed to fetch membership plans" });
    }
  });

  app.post('/api/membership-plans', isAuthenticated, requirePermission('manageMemberships'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const planData = insertMembershipPlanSchema.parse({ ...req.body, tenantId });
      const plan = await storage.createMembershipPlan(planData);
      res.json(plan);
    } catch (error) {
      console.error("Error creating membership plan:", error);
      res.status(500).json({ message: "Failed to create membership plan" });
    }
  });

  // Stripe billing routes
  if (stripe) {
    app.post('/api/billing/create-subscription', isAuthenticated, requirePermission('manageBilling'), async (req: any, res) => {
      try {
        const tenantId = await getUserTenant(req);
        const { studentId, priceId } = req.body;
        
        const student = await storage.getStudent(tenantId, studentId);
        if (!student || !student.email) {
          return res.status(400).json({ message: "Student not found or missing email" });
        }
        
        // Create or get Stripe customer
        let customerId = student.barcode; // Use barcode as customer ID if available
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: student.email,
            name: `${student.firstName} ${student.lastName}`,
          });
          customerId = customer.id;
        }
        
        // Create subscription
        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId }],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        });
        
        // Save membership to database
        await storage.createMembership({
          tenantId,
          studentId,
          planId: req.body.planId, // Should be provided
          stripeSubscriptionId: subscription.id,
          stripeCustomerId: customerId,
          currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
          currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
        });
        
        const invoice = subscription.latest_invoice as Stripe.Invoice;
        const paymentIntent = (invoice as any).payment_intent as Stripe.PaymentIntent;
        
        res.json({
          subscriptionId: subscription.id,
          clientSecret: paymentIntent.client_secret,
        });
      } catch (error) {
        console.error("Error creating subscription:", error);
        res.status(500).json({ message: "Failed to create subscription" });
      }
    });

    app.post('/api/webhooks/stripe', async (req, res) => {
      try {
        const sig = req.headers['stripe-signature'];
        if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
          return res.status(400).json({ message: "Missing signature" });
        }
        
        const event = stripe.webhooks.constructEvent(
          req.rawBody as Buffer,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET
        );
        
        switch (event.type) {
          case 'invoice.payment_succeeded': {
            const invoice = event.data.object as Stripe.Invoice;
            // Update invoice status in database
            // This would require looking up the invoice by stripe_invoice_id
            break;
          }
          case 'customer.subscription.updated': {
            const subscription = event.data.object as Stripe.Subscription;
            // Update membership status
            break;
          }
        }
        
        res.json({ received: true });
      } catch (error) {
        console.error("Stripe webhook error:", error);
        res.status(400).json({ message: "Webhook error" });
      }
    });
  }

  // Event routes
  app.get('/api/events', isAuthenticated, requirePermission('viewEvents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const upcoming = req.query.upcoming === 'true';
      const events = await storage.getEvents(tenantId, upcoming);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post('/api/events', isAuthenticated, requirePermission('manageEvents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const eventData = insertEventSchema.parse({ ...req.body, tenantId });
      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.post('/api/events/:eventId/register', isAuthenticated, requirePermission('viewEvents'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { studentId } = req.body;
      
      const registration = await storage.registerForEvent({
        tenantId,
        eventId: req.params.eventId,
        studentId,
        status: "registered",
      });
      
      res.json(registration);
    } catch (error) {
      console.error("Error registering for event:", error);
      res.status(500).json({ message: "Failed to register for event" });
    }
  });

  // Announcement routes
  app.get('/api/announcements', isAuthenticated, requirePermission('viewAnnouncements'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const limit = parseInt(req.query.limit as string) || 20;
      const announcements = await storage.getAnnouncements(tenantId, limit);
      res.json(announcements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Failed to fetch announcements" });
    }
  });

  app.post('/api/announcements', isAuthenticated, requirePermission('manageAnnouncements'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const userId = req.user.claims.sub;
      const announcementData = insertAnnouncementSchema.parse({ 
        ...req.body, 
        tenantId,
        createdBy: userId,
        publishedAt: new Date(),
      });
      
      const announcement = await storage.createAnnouncement(announcementData);
      
      // TODO: Send actual emails/SMS based on channels and target audience
      // This would integrate with Azure Communication Services or similar
      
      res.json(announcement);
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(500).json({ message: "Failed to create announcement" });
    }
  });

  // User management routes
  app.get('/api/users', isAuthenticated, requirePermission('viewUsers'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const allUsers = await db.select().from(users).where(eq(users.tenantId, tenantId));
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/users/:userId/role', isAuthenticated, requirePermission('manageUsers'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { userId } = req.params;
      const { role } = req.body;
      
      if (!['owner', 'admin', 'instructor', 'front_desk'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      const [updatedUser] = await db
        .update(users)
        .set({ role, updatedAt: new Date() })
        .where(and(eq(users.id, userId), eq(users.tenantId, tenantId)))
        .returning();
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Settings routes
  app.get('/api/settings', isAuthenticated, requirePermission('viewSettings'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const settings = await storage.getTenantSettings(tenantId);
      res.json(settings || {});
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post('/api/settings', isAuthenticated, requirePermission('manageSettings'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const settingsData = insertTenantSettingsSchema.parse({ ...req.body, tenantId });
      const settings = await storage.upsertTenantSettings(settingsData);
      res.json(settings);
    } catch (error) {
      console.error("Error saving settings:", error);
      res.status(500).json({ message: "Failed to save settings" });
    }
  });

  // AI Suggestions routes
  app.post('/api/ai/curriculum', isAuthenticated, requirePermission('managePrograms'), async (req: any, res) => {
    try {
      console.log('[AI] Curriculum request received:', req.body);
      const { programName, ageGroup, skillLevel, weeks } = req.body;
      
      if (!programName || !ageGroup || !skillLevel) {
        console.log('[AI] Missing required fields');
        return res.status(400).json({ message: "Missing required fields" });
      }

      console.log('[AI] Generating curriculum suggestions...');
      const { generateCurriculumSuggestions } = await import('./openai');
      const suggestions = await generateCurriculumSuggestions(
        programName,
        ageGroup,
        skillLevel,
        weeks || 4
      );
      
      console.log('[AI] Curriculum suggestions generated successfully');
      res.json(suggestions);
    } catch (error: any) {
      console.error("[AI] Error generating curriculum suggestions:", error.message || error);
      res.status(500).json({ message: "Failed to generate curriculum suggestions", error: error.message });
    }
  });

  app.post('/api/ai/revenue', isAuthenticated, requirePermission('viewReports'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { studentCount, programs, avgMonthlyRevenue, location } = req.body;
      
      const { generateRevenueSuggestions } = await import('./openai');
      const suggestions = await generateRevenueSuggestions({
        studentCount: studentCount || 0,
        programs: programs || [],
        avgMonthlyRevenue,
        location,
      });
      
      res.json(suggestions);
    } catch (error) {
      console.error("Error generating revenue suggestions:", error);
      res.status(500).json({ message: "Failed to generate revenue suggestions" });
    }
  });

  app.post('/api/ai/advice', isAuthenticated, requirePermission('viewBasicReports'), async (req: any, res) => {
    try {
      const tenantId = await getUserTenant(req);
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ message: "Query is required" });
      }

      const settings = await storage.getTenantSettings(tenantId);
      const stats = await storage.getDashboardStats(tenantId);
      const programs = await storage.getPrograms(tenantId);
      
      const { generatePersonalizedAdvice } = await import('./openai');
      const advice = await generatePersonalizedAdvice(query, {
        schoolName: settings?.schoolName || undefined,
        studentCount: stats?.activeStudents || 0,
        programs: programs.map(p => p.name),
      });
      
      res.json({ advice });
    } catch (error) {
      console.error("Error generating personalized advice:", error);
      res.status(500).json({ message: "Failed to generate advice" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
