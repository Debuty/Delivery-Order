import "server-only";
import { getDb } from "@/lib/db";
import type { StoredUser } from "@/server/auth/types";

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

function mapRow(row: {
  UserID: number;
  FullName: string;
  PhoneNumber: string;
  Email: string | null;
  PasswordHash: string;
  UserType: StoredUser["userType"];
  CreatedDate: Date | string;
}): StoredUser {
  return {
    id: String(row.UserID),
    fullName: row.FullName,
    phoneNumber: row.PhoneNumber,
    email: row.Email,
    passwordHash: row.PasswordHash,
    userType: row.UserType,
    createdAt:
      row.CreatedDate instanceof Date
        ? row.CreatedDate.toISOString()
        : new Date(row.CreatedDate).toISOString(),
  };
}

const userSelect = `
  SELECT
    u."UserID", u."FullName", u."PhoneNumber", u."Email", u."UserType", u."CreatedDate",
    c."PasswordHash"
  FROM "Users" u
  INNER JOIN "UserCredentials" c ON c."UserID" = u."UserID"
`;

export async function findUserByPhone(
  phone: string,
): Promise<StoredUser | undefined> {
  const key = normalizePhone(phone);
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `${userSelect}
     WHERE u."PhoneNumber" = $1 AND u."IsActive" = TRUE
     LIMIT 1`,
    [key],
  );
  const row = result.rows[0];
  return row ? mapRow(row) : undefined;
}

export async function findUserByEmail(
  email: string,
): Promise<StoredUser | undefined> {
  const key = email.trim().toLowerCase();
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `${userSelect}
     WHERE LOWER(u."Email") = $1 AND u."IsActive" = TRUE
     LIMIT 1`,
    [key],
  );
  const row = result.rows[0];
  return row ? mapRow(row) : undefined;
}

export async function findUserById(
  id: string,
): Promise<StoredUser | undefined> {
  const userId = Number(id);
  if (!Number.isInteger(userId)) return undefined;
  const pool = getDb().postgres.getPool();
  const result = await pool.query(
    `${userSelect}
     WHERE u."UserID" = $1 AND u."IsActive" = TRUE
     LIMIT 1`,
    [userId],
  );
  const row = result.rows[0];
  return row ? mapRow(row) : undefined;
}

export async function insertUser(user: StoredUser): Promise<StoredUser> {
  return getDb().postgres.withTransaction(async (client) => {
    const insertUserResult = await client.query<{
      UserID: number;
      CreatedDate: Date | string;
    }>(
      `INSERT INTO "Users" ("FullName", "PhoneNumber", "Email", "UserType")
       VALUES ($1, $2, $3, $4)
       RETURNING "UserID", "CreatedDate"`,
      [user.fullName, user.phoneNumber, user.email, user.userType],
    );

    const inserted = insertUserResult.rows[0];
    if (!inserted) {
      throw new Error("Failed to insert user");
    }

    await client.query(
      `INSERT INTO "UserCredentials" ("UserID", "PasswordHash")
       VALUES ($1, $2)`,
      [inserted.UserID, user.passwordHash],
    );

    return {
      ...user,
      id: String(inserted.UserID),
      createdAt:
        inserted.CreatedDate instanceof Date
          ? inserted.CreatedDate.toISOString()
          : new Date(inserted.CreatedDate).toISOString(),
    };
  });
}

export function normalizeRegisteredPhone(phone: string): string {
  return normalizePhone(phone);
}
