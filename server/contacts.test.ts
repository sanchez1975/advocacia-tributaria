import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock the database module
vi.mock("./db", () => ({
  createContact: vi.fn(),
  getContacts: vi.fn(),
  updateContactStatus: vi.fn(),
  getDb: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("contacts.create", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create a contact with valid input", async () => {
    const mockCreateContact = vi.mocked(db.createContact);
    mockCreateContact.mockResolvedValueOnce({
      insertId: 1,
      affectedRows: 1,
    } as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.create({
      name: "João Silva",
      email: "joao@example.com",
      phone: "(11) 99999-9999",
      message: "Gostaria de agendar uma consulta",
    });

    expect(result).toEqual({ success: true });
    expect(mockCreateContact).toHaveBeenCalledWith({
      name: "João Silva",
      email: "joao@example.com",
      phone: "(11) 99999-9999",
      message: "Gostaria de agendar uma consulta",
      origin: "outro",
      status: "novo",
    });
  });

  it("should create a contact without phone number", async () => {
    const mockCreateContact = vi.mocked(db.createContact);
    mockCreateContact.mockResolvedValueOnce({
      insertId: 1,
      affectedRows: 1,
    } as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.create({
      name: "Maria Santos",
      email: "maria@example.com",
      message: "Preciso de consultoria tributária",
    });

    expect(result).toEqual({ success: true });
    expect(mockCreateContact).toHaveBeenCalledWith({
      name: "Maria Santos",
      email: "maria@example.com",
      phone: null,
      message: "Preciso de consultoria tributária",
      origin: "outro",
      status: "novo",
    });
  });

  it("should reject contact with empty name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.create({
        name: "",
        email: "test@example.com",
        message: "Test message",
      })
    ).rejects.toThrow();
  });

  it("should reject contact with invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.create({
        name: "Test User",
        email: "invalid-email",
        message: "Test message",
      })
    ).rejects.toThrow();
  });

  it("should reject contact with empty message", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.create({
        name: "Test User",
        email: "test@example.com",
        message: "",
      })
    ).rejects.toThrow();
  });
});

describe("contacts.list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should list contacts for admin user", async () => {
    const mockContacts = [
      {
        id: 1,
        name: "João Silva",
        email: "joao@example.com",
        phone: "(11) 99999-9999",
        message: "Gostaria de agendar uma consulta",
        origin: "outro" as const,
        status: "novo" as const,
        scheduledAt: null,
        googleCalendarEventId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        name: "Maria Santos",
        email: "maria@example.com",
        phone: null,
        message: "Preciso de consultoria tributária",
        origin: "outro" as const,
        status: "novo" as const,
        scheduledAt: null,
        googleCalendarEventId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const mockGetContacts = vi.mocked(db.getContacts);
    mockGetContacts.mockResolvedValueOnce(mockContacts);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.list();

    expect(result).toEqual(mockContacts);
    expect(mockGetContacts).toHaveBeenCalledOnce();
    expect(mockGetContacts).toHaveBeenCalledWith(100);
  });

  it("should reject list for non-admin user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.contacts.list()).rejects.toThrow("Please login");
  });
});

describe("contacts.updateStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should update contact status for admin user", async () => {
    const mockUpdateStatus = vi.mocked(db.updateContactStatus);
    mockUpdateStatus.mockResolvedValueOnce(undefined);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.updateStatus({
      id: 1,
      status: "respondido",
    });

    expect(result).toEqual({ success: true });
    expect(mockUpdateStatus).toHaveBeenCalledOnce();
    expect(mockUpdateStatus).toHaveBeenCalledWith(1, "respondido");
  });

  it("should reject update status for non-admin user", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.updateStatus({
        id: 1,
        status: "respondido",
      })
    ).rejects.toThrow("Please login");
  });

  it("should accept valid status values", async () => {
    const mockUpdateStatus = vi.mocked(db.updateContactStatus);
    mockUpdateStatus.mockResolvedValueOnce(undefined);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const statuses = ["novo", "respondido", "arquivado"] as const;

    for (const status of statuses) {
      await caller.contacts.updateStatus({
        id: 1,
        status,
      });
    }

    expect(mockUpdateStatus).toHaveBeenCalledTimes(3);
  });
});
