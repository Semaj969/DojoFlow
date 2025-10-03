import type { RequestHandler } from "express";
import { storage } from "./storage";

export type UserRole = "owner" | "admin" | "instructor" | "front_desk";

// Permission hierarchy: higher roles inherit permissions from lower roles
const roleHierarchy: Record<UserRole, number> = {
  owner: 4,
  admin: 3,
  instructor: 2,
  front_desk: 1,
};

// Define permissions for different actions
export const permissions: Record<string, UserRole[]> = {
  // Settings & Configuration
  manageSettings: ["owner", "admin"],
  viewSettings: ["owner", "admin", "instructor", "front_desk"],
  
  // User Management
  manageUsers: ["owner", "admin"],
  viewUsers: ["owner", "admin", "instructor"],
  
  // Students
  manageStudents: ["owner", "admin", "instructor", "front_desk"],
  viewStudents: ["owner", "admin", "instructor", "front_desk"],
  
  // Classes & Schedules
  manageClasses: ["owner", "admin", "instructor"],
  viewClasses: ["owner", "admin", "instructor", "front_desk"],
  
  // Attendance
  recordAttendance: ["owner", "admin", "instructor", "front_desk"],
  viewAttendance: ["owner", "admin", "instructor", "front_desk"],
  
  // Programs & Ranks
  managePrograms: ["owner", "admin", "instructor"],
  viewPrograms: ["owner", "admin", "instructor", "front_desk"],
  
  // Memberships
  manageMemberships: ["owner", "admin"],
  viewMemberships: ["owner", "admin", "front_desk"],
  
  // Billing & Payments
  manageBilling: ["owner", "admin"],
  viewBilling: ["owner", "admin", "front_desk"],
  
  // Events
  manageEvents: ["owner", "admin", "instructor"],
  viewEvents: ["owner", "admin", "instructor", "front_desk"],
  
  // Announcements
  manageAnnouncements: ["owner", "admin", "instructor"],
  viewAnnouncements: ["owner", "admin", "instructor", "front_desk"],
  
  // Media Library
  manageMedia: ["owner", "admin", "instructor"],
  viewMedia: ["owner", "admin", "instructor", "front_desk"],
  
  // Reports & Analytics
  viewReports: ["owner", "admin"],
  viewBasicReports: ["owner", "admin", "instructor"],
};

export type Permission = keyof typeof permissions;

/**
 * Get user role from authenticated request
 */
async function getUserRole(req: any): Promise<UserRole | null> {
  if (!req.user?.claims?.sub) {
    console.log("No user claims in request");
    return null;
  }
  
  const userId = req.user.claims.sub;
  const user = await storage.getUserById(userId);
  
  console.log(`getUserRole: userId=${userId}, user role=${user?.role}, user exists=${!!user}`);
  
  return user?.role as UserRole || null;
}

/**
 * Check if a user role has a specific permission
 */
export function hasPermission(userRole: UserRole | null, permission: Permission): boolean {
  if (!userRole) return false;
  
  const allowedRoles = permissions[permission] || [];
  return allowedRoles.includes(userRole);
}

/**
 * Check if a user role has minimum required role level
 */
export function hasMinimumRole(userRole: UserRole | null, minimumRole: UserRole): boolean {
  if (!userRole) return false;
  
  return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}

/**
 * Middleware to require specific permission
 */
export function requirePermission(permission: Permission): RequestHandler {
  return async (req, res, next) => {
    const userRole = await getUserRole(req);
    
    if (!hasPermission(userRole, permission)) {
      return res.status(403).json({ 
        message: "Forbidden: Insufficient permissions",
        required: permission,
      });
    }
    
    next();
  };
}

/**
 * Middleware to require minimum role level
 */
export function requireRole(...allowedRoles: UserRole[]): RequestHandler {
  return async (req, res, next) => {
    const userRole = await getUserRole(req);
    
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        message: "Forbidden: Insufficient role",
        required: allowedRoles,
        current: userRole,
      });
    }
    
    next();
  };
}

/**
 * Helper to check if current user has permission (for use in route handlers)
 */
export async function checkUserPermission(req: any, permission: Permission): Promise<boolean> {
  const userRole = await getUserRole(req);
  return hasPermission(userRole, permission);
}

/**
 * Helper to get current user's role (for use in route handlers)
 */
export async function getCurrentUserRole(req: any): Promise<UserRole | null> {
  return await getUserRole(req);
}
