import {
  users,
  tenants,
  tenantSettings,
  students,
  guardians,
  programs,
  ranks,
  studentRanks,
  classes,
  enrollments,
  attendance,
  membershipPlans,
  memberships,
  invoices,
  events,
  registrations,
  media,
  announcements,
  prospects,
  type User,
  type UpsertUser,
  type Tenant,
  type TenantSettings,
  type InsertTenantSettings,
  type Student,
  type InsertStudent,
  type Guardian,
  type InsertGuardian,
  type Program,
  type InsertProgram,
  type Rank,
  type InsertRank,
  type StudentRank,
  type Class,
  type InsertClass,
  type Enrollment,
  type InsertEnrollment,
  type Attendance,
  type InsertAttendance,
  type MembershipPlan,
  type InsertMembershipPlan,
  type Membership,
  type InsertMembership,
  type Invoice,
  type Event,
  type InsertEvent,
  type Registration,
  type InsertRegistration,
  type Media,
  type InsertMedia,
  type Announcement,
  type InsertAnnouncement,
  type Prospect,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, sql } from "drizzle-orm";

// Storage interface
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Tenant operations
  getTenant(slug: string): Promise<Tenant | undefined>;
  getTenantById(id: string): Promise<Tenant | undefined>;
  createTenant(name: string, slug: string): Promise<Tenant>;
  
  // Student operations
  getStudents(tenantId: string, limit?: number, offset?: number): Promise<Student[]>;
  getStudent(tenantId: string, studentId: string): Promise<Student | undefined>;
  getStudentByPin(tenantId: string, pin: string): Promise<Student | undefined>;
  getStudentByBarcode(tenantId: string, barcode: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(tenantId: string, studentId: string, updates: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(tenantId: string, studentId: string): Promise<void>;
  
  // Guardian operations
  createGuardian(guardian: InsertGuardian): Promise<Guardian>;
  
  // Program operations
  getPrograms(tenantId: string): Promise<Program[]>;
  createProgram(program: InsertProgram): Promise<Program>;
  getProgramStudentCounts(tenantId: string): Promise<Record<string, number>>;
  
  // Rank operations
  getRanks(tenantId: string, programId?: string): Promise<Rank[]>;
  createRank(rank: InsertRank): Promise<Rank>;
  getStudentCurrentRank(tenantId: string, studentId: string): Promise<StudentRank | undefined>;
  getStudentRankHistory(tenantId: string, studentId: string): Promise<StudentRank[]>;
  promoteStudent(tenantId: string, studentId: string, rankId: string, awardedBy: string, notes?: string): Promise<StudentRank>;
  getBeltDistribution(tenantId: string, programId?: string): Promise<Array<{rankId: string, rankName: string, rankColor: string, count: number}>>;
  
  // Class operations
  getClasses(tenantId: string, startDate?: Date, endDate?: Date): Promise<Class[]>;
  getClass(tenantId: string, classId: string): Promise<Class | undefined>;
  createClass(classData: InsertClass): Promise<Class>;
  
  // Enrollment operations
  enrollStudent(enrollment: InsertEnrollment): Promise<Enrollment>;
  getClassEnrollments(tenantId: string, classId: string): Promise<Enrollment[]>;
  
  // Attendance operations
  checkInStudent(attendance: InsertAttendance): Promise<Attendance>;
  getClassAttendance(tenantId: string, classId: string): Promise<Attendance[]>;
  getStudentAttendance(tenantId: string, studentId: string, limit?: number): Promise<Attendance[]>;
  
  // Membership operations
  getMembershipPlans(tenantId: string): Promise<MembershipPlan[]>;
  createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan>;
  getStudentMembership(tenantId: string, studentId: string): Promise<Membership | undefined>;
  getPlanMemberships(tenantId: string, planId: string): Promise<Membership[]>;
  createMembership(membership: InsertMembership): Promise<Membership>;
  updateMembership(tenantId: string, membershipId: string, updates: Partial<InsertMembership>): Promise<Membership>;
  
  // Invoice operations
  getInvoices(tenantId: string, studentId?: string, limit?: number): Promise<Invoice[]>;
  createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt'>): Promise<Invoice>;
  updateInvoice(tenantId: string, invoiceId: string, updates: Partial<Invoice>): Promise<Invoice>;
  
  // Event operations
  getEvents(tenantId: string, upcoming?: boolean): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(tenantId: string, eventId: string, updates: Partial<InsertEvent>): Promise<Event>;
  registerForEvent(registration: InsertRegistration): Promise<Registration>;
  getEventRegistrations(tenantId: string, eventId: string): Promise<Registration[]>;
  
  // Media operations
  getMedia(tenantId: string, programId?: string, rankId?: string): Promise<Media[]>;
  createMedia(media: InsertMedia): Promise<Media>;
  
  // Announcement operations
  getAnnouncements(tenantId: string, limit?: number): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  
  // Settings operations
  getTenantSettings(tenantId: string): Promise<TenantSettings | undefined>;
  upsertTenantSettings(settings: InsertTenantSettings): Promise<TenantSettings>;
  
  // Dashboard analytics
  getDashboardStats(tenantId: string): Promise<{
    activeStudents: number;
    todayClasses: number;
    monthlyRevenue: number;
    upcomingEvents: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUserById = await db
      .select()
      .from(users)
      .where(eq(users.id, userData.id));
    
    if (existingUserById.length > 0) {
      const [updated] = await db
        .update(users)
        .set({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userData.id))
        .returning();
      return updated;
    }
    
    if (userData.email) {
      const existingUserByEmail = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));
      
      if (existingUserByEmail.length > 0) {
        const [updated] = await db
          .update(users)
          .set({
            id: userData.id,
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            updatedAt: new Date(),
          })
          .where(eq(users.email, userData.email))
          .returning();
        return updated;
      }
    }
    
    const existingUsersInTenant = await db
      .select()
      .from(users)
      .where(eq(users.tenantId, userData.tenantId));
    
    const isFirstUser = existingUsersInTenant.length === 0;
    const hasOwner = existingUsersInTenant.some(u => u.role === 'owner');
    const roleToUse = (isFirstUser || !hasOwner) ? 'owner' : userData.role || 'instructor';
    
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        role: roleToUse,
      })
      .returning();
    return user;
  }
  
  // Tenant operations
  async getTenant(slug: string): Promise<Tenant | undefined> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.slug, slug));
    return tenant;
  }
  
  async getTenantById(id: string): Promise<Tenant | undefined> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.id, id));
    return tenant;
  }
  
  async createTenant(name: string, slug: string): Promise<Tenant> {
    const [tenant] = await db
      .insert(tenants)
      .values({ name, slug })
      .returning();
    return tenant;
  }
  
  // Student operations
  async getStudents(tenantId: string, limit = 50, offset = 0): Promise<any[]> {
    const results = await db
      .select({
        id: students.id,
        tenantId: students.tenantId,
        firstName: students.firstName,
        lastName: students.lastName,
        email: students.email,
        phone: students.phone,
        dateOfBirth: students.dateOfBirth,
        pin: students.pin,
        barcode: students.barcode,
        guardianId: students.guardianId,
        currentRankId: students.currentRankId,
        programId: students.programId,
        status: students.status,
        emergencyContact: students.emergencyContact,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt,
        currentRank: {
          id: ranks.id,
          name: ranks.name,
          color: ranks.color,
          order: ranks.order,
        },
        program: {
          id: programs.id,
          name: programs.name,
          color: programs.color,
        },
      })
      .from(students)
      .leftJoin(ranks, eq(students.currentRankId, ranks.id))
      .leftJoin(programs, eq(students.programId, programs.id))
      .where(eq(students.tenantId, tenantId))
      .orderBy(desc(students.createdAt))
      .limit(limit)
      .offset(offset);
    
    return results;
  }
  
  async getStudent(tenantId: string, studentId: string): Promise<Student | undefined> {
    const [student] = await db
      .select()
      .from(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.id, studentId)));
    return student;
  }
  
  async getStudentByPin(tenantId: string, pin: string): Promise<Student | undefined> {
    const [student] = await db
      .select()
      .from(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.pin, pin)));
    return student;
  }
  
  async getStudentByBarcode(tenantId: string, barcode: string): Promise<Student | undefined> {
    const [student] = await db
      .select()
      .from(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.barcode, barcode)));
    return student;
  }
  
  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }
  
  async updateStudent(tenantId: string, studentId: string, updates: Partial<InsertStudent>): Promise<Student> {
    const [student] = await db
      .update(students)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(students.tenantId, tenantId), eq(students.id, studentId)))
      .returning();
    return student;
  }
  
  async deleteStudent(tenantId: string, studentId: string): Promise<void> {
    await db
      .delete(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.id, studentId)));
  }
  
  // Guardian operations
  async createGuardian(guardian: InsertGuardian): Promise<Guardian> {
    const [newGuardian] = await db.insert(guardians).values(guardian).returning();
    return newGuardian;
  }
  
  // Program operations
  async getPrograms(tenantId: string): Promise<Program[]> {
    return await db
      .select()
      .from(programs)
      .where(and(eq(programs.tenantId, tenantId), eq(programs.active, true)))
      .orderBy(programs.name);
  }
  
  async createProgram(program: InsertProgram): Promise<Program> {
    const [newProgram] = await db.insert(programs).values(program).returning();
    return newProgram;
  }

  async getProgramStudentCounts(tenantId: string): Promise<Record<string, number>> {
    const results = await db
      .select({
        programId: students.programId,
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(students)
      .where(and(
        eq(students.tenantId, tenantId),
        eq(students.status, 'active'),
        sql`${students.programId} IS NOT NULL`
      ))
      .groupBy(students.programId);
    
    const counts: Record<string, number> = {};
    for (const row of results) {
      if (row.programId) {
        counts[row.programId] = row.count;
      }
    }
    return counts;
  }
  
  // Rank operations
  async getRanks(tenantId: string, programId?: string): Promise<Rank[]> {
    const conditions = [eq(ranks.tenantId, tenantId)];
    if (programId) {
      conditions.push(eq(ranks.programId, programId));
    }
    
    return await db
      .select()
      .from(ranks)
      .where(and(...conditions))
      .orderBy(ranks.order);
  }
  
  async createRank(rank: InsertRank): Promise<Rank> {
    const [newRank] = await db.insert(ranks).values(rank).returning();
    return newRank;
  }
  
  async getStudentCurrentRank(tenantId: string, studentId: string): Promise<StudentRank | undefined> {
    const [rank] = await db
      .select()
      .from(studentRanks)
      .where(and(eq(studentRanks.tenantId, tenantId), eq(studentRanks.studentId, studentId)))
      .orderBy(desc(studentRanks.awardedAt))
      .limit(1);
    return rank;
  }
  
  async getStudentRankHistory(tenantId: string, studentId: string): Promise<StudentRank[]> {
    return await db
      .select()
      .from(studentRanks)
      .where(and(eq(studentRanks.tenantId, tenantId), eq(studentRanks.studentId, studentId)))
      .orderBy(desc(studentRanks.awardedAt));
  }
  
  async promoteStudent(tenantId: string, studentId: string, rankId: string, awardedBy: string, notes?: string): Promise<StudentRank> {
    // Verify student exists and belongs to tenant
    const [student] = await db
      .select()
      .from(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.id, studentId)))
      .limit(1);
    
    if (!student) {
      throw new Error("Student not found or does not belong to this tenant");
    }
    
    // Verify rank exists and belongs to tenant
    // Note: Cross-program promotion is allowed (students can switch programs)
    const [rank] = await db
      .select()
      .from(ranks)
      .where(and(eq(ranks.tenantId, tenantId), eq(ranks.id, rankId)))
      .limit(1);
    
    if (!rank) {
      throw new Error("Rank not found or does not belong to this tenant");
    }
    
    // Log the promotion in history
    const [promotion] = await db
      .insert(studentRanks)
      .values({ tenantId, studentId, rankId, awardedBy, notes })
      .returning();
    
    // Update student's current rank and program (program switches are allowed via promotion)
    await db
      .update(students)
      .set({ currentRankId: rankId, programId: rank.programId, updatedAt: new Date() })
      .where(and(eq(students.tenantId, tenantId), eq(students.id, studentId)));
    
    return promotion;
  }
  
  async getBeltDistribution(tenantId: string, programId?: string): Promise<Array<{rankId: string, rankName: string, rankColor: string, count: number}>> {
    const conditions = [eq(students.tenantId, tenantId)];
    if (programId) {
      conditions.push(eq(students.programId, programId));
    }
    
    const result = await db
      .select({
        rankId: ranks.id,
        rankName: ranks.name,
        rankColor: ranks.color,
        count: sql<number>`cast(count(${students.id}) as integer)`,
      })
      .from(students)
      .leftJoin(ranks, eq(students.currentRankId, ranks.id))
      .where(and(...conditions))
      .groupBy(ranks.id, ranks.name, ranks.color, ranks.order)
      .orderBy(ranks.order);
    
    return result.map(row => ({
      rankId: row.rankId || 'unranked',
      rankName: row.rankName || 'Unranked',
      rankColor: row.rankColor || '#gray',
      count: row.count,
    }));
  }
  
  // Class operations
  async getClasses(tenantId: string, startDate?: Date, endDate?: Date): Promise<Class[]> {
    const conditions = [eq(classes.tenantId, tenantId), eq(classes.active, true)];
    
    if (startDate) {
      conditions.push(sql`${classes.startTime} >= ${startDate}`);
    }
    if (endDate) {
      conditions.push(sql`${classes.startTime} <= ${endDate}`);
    }
    
    return await db
      .select()
      .from(classes)
      .where(and(...conditions))
      .orderBy(classes.startTime);
  }
  
  async getClass(tenantId: string, classId: string): Promise<Class | undefined> {
    const [classData] = await db
      .select()
      .from(classes)
      .where(and(eq(classes.tenantId, tenantId), eq(classes.id, classId)));
    return classData;
  }
  
  async createClass(classData: InsertClass): Promise<Class> {
    const [newClass] = await db.insert(classes).values(classData).returning();
    return newClass;
  }
  
  // Enrollment operations
  async enrollStudent(enrollment: InsertEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    return newEnrollment;
  }
  
  async getClassEnrollments(tenantId: string, classId: string): Promise<any[]> {
    return await db
      .select({
        id: enrollments.id,
        tenantId: enrollments.tenantId,
        classId: enrollments.classId,
        studentId: enrollments.studentId,
        status: enrollments.status,
        enrolledAt: enrollments.enrolledAt,
        student: {
          id: students.id,
          firstName: students.firstName,
          lastName: students.lastName,
        },
      })
      .from(enrollments)
      .leftJoin(students, eq(enrollments.studentId, students.id))
      .where(and(
        eq(enrollments.tenantId, tenantId),
        eq(enrollments.classId, classId),
        eq(enrollments.status, "enrolled")
      ));
  }
  
  // Attendance operations
  async checkInStudent(attendanceData: InsertAttendance): Promise<Attendance> {
    const [newAttendance] = await db.insert(attendance).values(attendanceData).returning();
    return newAttendance;
  }
  
  async getClassAttendance(tenantId: string, classId: string): Promise<any[]> {
    return await db
      .select({
        id: attendance.id,
        tenantId: attendance.tenantId,
        classId: attendance.classId,
        studentId: attendance.studentId,
        checkInAt: attendance.checkInAt,
        method: attendance.method,
        student: {
          id: students.id,
          firstName: students.firstName,
          lastName: students.lastName,
        },
      })
      .from(attendance)
      .leftJoin(students, eq(attendance.studentId, students.id))
      .where(and(eq(attendance.tenantId, tenantId), eq(attendance.classId, classId)))
      .orderBy(desc(attendance.checkInAt));
  }
  
  async getStudentAttendance(tenantId: string, studentId: string, limit = 20): Promise<Attendance[]> {
    return await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.tenantId, tenantId), eq(attendance.studentId, studentId)))
      .orderBy(desc(attendance.checkInAt))
      .limit(limit);
  }
  
  // Membership operations
  async getMembershipPlans(tenantId: string): Promise<MembershipPlan[]> {
    return await db
      .select()
      .from(membershipPlans)
      .where(and(eq(membershipPlans.tenantId, tenantId), eq(membershipPlans.active, true)))
      .orderBy(membershipPlans.priceCents);
  }
  
  async createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan> {
    const [newPlan] = await db.insert(membershipPlans).values(plan).returning();
    return newPlan;
  }
  
  async getStudentMembership(tenantId: string, studentId: string): Promise<Membership | undefined> {
    const [membership] = await db
      .select()
      .from(memberships)
      .where(and(
        eq(memberships.tenantId, tenantId),
        eq(memberships.studentId, studentId),
        eq(memberships.status, "active")
      ))
      .limit(1);
    return membership;
  }
  
  async getPlanMemberships(tenantId: string, planId: string): Promise<Membership[]> {
    return await db
      .select()
      .from(memberships)
      .where(and(
        eq(memberships.tenantId, tenantId),
        eq(memberships.planId, planId),
        eq(memberships.status, "active")
      ))
      .orderBy(memberships.createdAt);
  }
  
  async createMembership(membership: InsertMembership): Promise<Membership> {
    const [newMembership] = await db.insert(memberships).values(membership).returning();
    return newMembership;
  }
  
  async updateMembership(tenantId: string, membershipId: string, updates: Partial<InsertMembership>): Promise<Membership> {
    const [membership] = await db
      .update(memberships)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(memberships.tenantId, tenantId), eq(memberships.id, membershipId)))
      .returning();
    return membership;
  }
  
  // Invoice operations
  async getInvoices(tenantId: string, studentId?: string, limit = 50): Promise<Invoice[]> {
    const conditions = [eq(invoices.tenantId, tenantId)];
    if (studentId) {
      conditions.push(eq(invoices.studentId, studentId));
    }
    
    return await db
      .select()
      .from(invoices)
      .where(and(...conditions))
      .orderBy(desc(invoices.createdAt))
      .limit(limit);
  }
  
  async createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt'>): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }
  
  async updateInvoice(tenantId: string, invoiceId: string, updates: Partial<Invoice>): Promise<Invoice> {
    const [invoice] = await db
      .update(invoices)
      .set(updates)
      .where(and(eq(invoices.tenantId, tenantId), eq(invoices.id, invoiceId)))
      .returning();
    return invoice;
  }
  
  // Event operations
  async getEvents(tenantId: string, upcoming = false): Promise<Event[]> {
    const conditions = [eq(events.tenantId, tenantId), eq(events.active, true)];
    if (upcoming) {
      conditions.push(sql`${events.startAt} > NOW()`);
    }
    
    return await db
      .select()
      .from(events)
      .where(and(...conditions))
      .orderBy(events.startAt);
  }
  
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(tenantId: string, eventId: string, updates: Partial<InsertEvent>): Promise<Event> {
    const [event] = await db
      .update(events)
      .set(updates)
      .where(and(eq(events.tenantId, tenantId), eq(events.id, eventId)))
      .returning();
    return event;
  }
  
  async registerForEvent(registration: InsertRegistration): Promise<Registration> {
    const [newRegistration] = await db.insert(registrations).values(registration).returning();
    return newRegistration;
  }
  
  async getEventRegistrations(tenantId: string, eventId: string): Promise<Registration[]> {
    return await db
      .select()
      .from(registrations)
      .where(and(eq(registrations.tenantId, tenantId), eq(registrations.eventId, eventId)))
      .orderBy(registrations.registeredAt);
  }
  
  // Media operations
  async getMedia(tenantId: string, programId?: string, rankId?: string): Promise<Media[]> {
    const conditions = [eq(media.tenantId, tenantId)];
    if (programId) {
      conditions.push(eq(media.programId, programId));
    }
    if (rankId) {
      conditions.push(eq(media.rankId, rankId));
    }
    
    return await db
      .select()
      .from(media)
      .where(and(...conditions))
      .orderBy(desc(media.createdAt));
  }
  
  async createMedia(mediaData: InsertMedia): Promise<Media> {
    const [newMedia] = await db.insert(media).values(mediaData).returning();
    return newMedia;
  }
  
  // Announcement operations
  async getAnnouncements(tenantId: string, limit = 20): Promise<Announcement[]> {
    return await db
      .select()
      .from(announcements)
      .where(eq(announcements.tenantId, tenantId))
      .orderBy(desc(announcements.createdAt))
      .limit(limit);
  }
  
  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [newAnnouncement] = await db.insert(announcements).values(announcement).returning();
    return newAnnouncement;
  }
  
  // Settings operations
  async getTenantSettings(tenantId: string): Promise<TenantSettings | undefined> {
    const [settings] = await db
      .select()
      .from(tenantSettings)
      .where(eq(tenantSettings.tenantId, tenantId));
    return settings;
  }
  
  async upsertTenantSettings(settingsData: InsertTenantSettings): Promise<TenantSettings> {
    const [settings] = await db
      .insert(tenantSettings)
      .values(settingsData)
      .onConflictDoUpdate({
        target: tenantSettings.tenantId,
        set: {
          ...settingsData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return settings;
  }
  
  // Dashboard analytics
  async getDashboardStats(tenantId: string): Promise<{
    activeStudents: number;
    todayClasses: number;
    monthlyRevenue: number;
    upcomingEvents: number;
  }> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    const [activeStudentsResult] = await db
      .select({ count: count() })
      .from(students)
      .where(and(eq(students.tenantId, tenantId), eq(students.status, "active")));
    
    const [todayClassesResult] = await db
      .select({ count: count() })
      .from(classes)
      .where(and(
        eq(classes.tenantId, tenantId),
        eq(classes.active, true),
        sql`${classes.startTime} >= ${startOfDay}`,
        sql`${classes.startTime} < ${endOfDay}`
      ));
    
    const [monthlyRevenueResult] = await db
      .select({ total: sql<number>`COALESCE(SUM(${invoices.amountCents}), 0)` })
      .from(invoices)
      .where(and(
        eq(invoices.tenantId, tenantId),
        eq(invoices.status, "paid"),
        sql`${invoices.paidAt} >= ${startOfMonth}`
      ));
    
    const [upcomingEventsResult] = await db
      .select({ count: count() })
      .from(events)
      .where(and(
        eq(events.tenantId, tenantId),
        eq(events.active, true),
        sql`${events.startAt} > NOW()`
      ));
    
    return {
      activeStudents: activeStudentsResult.count,
      todayClasses: todayClassesResult.count,
      monthlyRevenue: monthlyRevenueResult.total / 100, // Convert cents to dollars
      upcomingEvents: upcomingEventsResult.count,
    };
  }
}

export const storage = new DatabaseStorage();
