import bcrypt from "bcryptjs";
import session from "express-session";
import type { Express, Request, Response, NextFunction, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 30;

export function getSession() {
  const sessionTtl = 20 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl / 1000,
    tableName: "sessions",
  });
  const isProduction = process.env.NODE_ENV === "production";
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "strict" : "lax",
      maxAge: sessionTtl,
    },
  });
}

declare module "express-session" {
  interface SessionData {
    userId: string;
    role: string;
    department: string | null;
    employeeId: string | null;
    roles: { role: string; department: string | null }[];
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);

      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      if (!user.isActive) {
        return res.status(403).json({ error: "Account is inactive. Contact administrator." });
      }

      if (user.lockedUntil && new Date() < user.lockedUntil) {
        const remainingMinutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
        return res.status(423).json({ 
          error: `Account is locked. Try again in ${remainingMinutes} minutes.` 
        });
      }

      if (!user.passwordHash) {
        return res.status(401).json({ error: "Password not set. Contact administrator." });
      }

      const isValidPassword = await bcrypt.compare(password, user.passwordHash);

      if (!isValidPassword) {
        const newAttempts = (user.failedAttempts || 0) + 1;
        
        if (newAttempts >= MAX_FAILED_ATTEMPTS) {
          const lockoutUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
          await storage.updateUser(user.id, { 
            failedAttempts: newAttempts, 
            lockedUntil: lockoutUntil 
          });
          return res.status(423).json({ 
            error: `Too many failed attempts. Account locked for ${LOCKOUT_DURATION_MINUTES} minutes.` 
          });
        }
        
        await storage.updateUser(user.id, { failedAttempts: newAttempts });
        return res.status(401).json({ error: "Invalid username or password" });
      }

      await storage.updateUser(user.id, { 
        failedAttempts: 0, 
        lockedUntil: null,
        lastLogin: new Date() 
      });

      let userRolesList = await storage.getUserRoles(user.id);
      if (userRolesList.length === 0) {
        await storage.setUserRoles(user.id, [{ role: user.role, department: user.department || null }]);
        userRolesList = await storage.getUserRoles(user.id);
      }
      const rolesArray = userRolesList.map((r) => ({ role: r.role, department: r.department || null }));

      req.session.userId = user.id;
      req.session.role = rolesArray[0]?.role || user.role;
      req.session.department = rolesArray[0]?.department || null;
      req.session.employeeId = user.employeeId;
      req.session.roles = rolesArray;

      const safeUser = {
        id: user.id,
        username: user.username,
        role: rolesArray[0]?.role || user.role,
        department: rolesArray[0]?.department || null,
        roles: rolesArray,
        employeeId: user.employeeId,
        mustChangePassword: user.mustChangePassword,
      };

      res.json({ 
        message: "Login successful", 
        user: safeUser,
        mustChangePassword: user.mustChangePassword 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/session", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ authenticated: false });
    }

    try {
      const user = await storage.getUser(req.session.userId);
      if (!user || !user.isActive) {
        req.session.destroy(() => {});
        return res.status(401).json({ authenticated: false });
      }

      let userRolesList = await storage.getUserRoles(user.id);
      if (userRolesList.length === 0) {
        await storage.setUserRoles(user.id, [{ role: user.role, department: user.department || null }]);
        userRolesList = await storage.getUserRoles(user.id);
      }
      const rolesArray = userRolesList.map((r) => ({ role: r.role, department: r.department || null }));

      const safeUser = {
        id: user.id,
        username: user.username,
        role: rolesArray[0]?.role || user.role,
        department: rolesArray[0]?.department || null,
        roles: rolesArray,
        employeeId: user.employeeId,
        mustChangePassword: user.mustChangePassword,
      };

      res.json({ 
        authenticated: true, 
        user: safeUser 
      });
    } catch (error) {
      console.error("Session check error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/change-password", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Current and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user || !user.passwordHash) {
        return res.status(401).json({ error: "User not found" });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      const saltRounds = 10;
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

      await storage.updateUser(user.id, { 
        passwordHash: newPasswordHash,
        mustChangePassword: false 
      });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
};

export const requireRole = (...roles: string[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const sessionRoles = req.session.roles || [{ role: req.session.role || "", department: null }];
    const hasMatch = sessionRoles.some((r) => roles.includes(r.role));
    if (!hasMatch) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};

export const requirePermission = (module: string, action: string): RequestHandler => {
  const { hasPermissionMultiRole } = require("../shared/permissions");
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const sessionRoles = req.session.roles || [{ role: req.session.role || "", department: null }];
    if (!hasPermissionMultiRole(sessionRoles, module, action)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function createAdminUser(): Promise<void> {
  interface SeedUser {
    username: string;
    password: string;
    roles: { role: string; department?: string | null }[];
  }

  const seedUsers: SeedUser[] = [
    { username: "admin", password: "admin123", roles: [{ role: "ADMIN" }] },
    { username: "director", password: "director123", roles: [{ role: "DIRECTOR" }] },
    { username: "marketing", password: "marketing123", roles: [{ role: "MARKETING" }] },
    { username: "design", password: "design123", roles: [{ role: "DESIGN" }] },
    { username: "toolroom", password: "toolroom123", roles: [{ role: "TOOL_ROOM" }] },
    { username: "metallurgy", password: "metallurgy123", roles: [{ role: "METALLURGY" }] },
    { username: "forging_mgr", password: "forging123", roles: [{ role: "PRODUCTION_MANAGER", department: "FORGING" }] },
    { username: "forging_sup", password: "forging123", roles: [{ role: "SUPERVISOR", department: "FORGING" }] },
    { username: "warehouse", password: "warehouse123", roles: [{ role: "WAREHOUSE_MANAGER" }] },
    { username: "purchase", password: "purchase123", roles: [{ role: "PURCHASE_MANAGER" }] },
    { username: "quality", password: "quality123", roles: [{ role: "QUALITY_MANAGER" }] },
    { username: "inspector1", password: "inspector123", roles: [{ role: "INSPECTOR" }] },
    { username: "finance", password: "finance123", roles: [{ role: "FINANCE_MANAGER" }] },
    { username: "maintenance", password: "maintenance123", roles: [{ role: "MAINTENANCE_MANAGER" }] },
    {
      username: "porchelian",
      password: "porchelian123",
      roles: [
        { role: "QUALITY_MANAGER" },
        { role: "METALLURGY" },
        { role: "PRODUCTION_MANAGER", department: "HEAT_TREATMENT" },
      ],
    },
  ];

  for (const seed of seedUsers) {
    const existing = await storage.getUserByUsername(seed.username);
    if (!existing) {
      const passwordHash = await hashPassword(seed.password);
      const primaryRole = seed.roles[0];
      const user = await storage.createUser({
        username: seed.username,
        passwordHash,
        role: primaryRole.role,
        department: primaryRole.department || null,
        mustChangePassword: true,
      });
      await storage.setUserRoles(user.id, seed.roles.map((r) => ({ role: r.role, department: r.department || null })));
      const roleDesc = seed.roles.map((r) => `${r.role}${r.department ? `/${r.department}` : ""}`).join(", ");
      console.log(`Seed user created: ${seed.username} (${roleDesc})`);
    } else {
      const existingRoles = await storage.getUserRoles(existing.id);
      if (existingRoles.length === 0) {
        await storage.setUserRoles(existing.id, seed.roles.map((r) => ({ role: r.role, department: r.department || null })));
        console.log(`Migrated roles for: ${existing.username}`);
      }
    }
  }
}

export async function createDefaultPlant(): Promise<void> {
  const plants = await storage.getPlants();
  if (plants.length === 0) {
    await storage.createPlant({
      plantCode: "PLT-001",
      plantName: "Ommi Forge - Main Plant",
      address: "Industrial Area, Belgaum",
      city: "Belgaum",
      state: "Karnataka",
      pincode: "590001",
      country: "India",
      isHeadOffice: true,
      isActive: true,
    });
    console.log("Default plant created: PLT-001 - Ommi Forge Main Plant");
  }
}
