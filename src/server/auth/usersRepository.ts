import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";
import type { StoredUser } from "@/server/auth/types";
import { UserType } from "@/features/auth/types";

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

let initPromise: Promise<void> | null = null;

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

async function ensureAuthSchema(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const pool = await getDb().sqlServer.getPool();
      await pool.request().query(`IF OBJECT_ID('dbo.Users', 'U') IS NULL
BEGIN
  THROW 50001, 'dbo.Users table is missing. Run delivery-marketplace-schema.sql first.', 1;
END;

IF OBJECT_ID('dbo.UserCredentials', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.UserCredentials (
    UserID INT NOT NULL PRIMARY KEY,
    PasswordHash NVARCHAR(200) NOT NULL,
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_UserCredentials_User FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID) ON DELETE CASCADE
  );
END`);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

export async function findUserByPhone(
  phone: string,
): Promise<StoredUser | undefined> {
  await ensureAuthSchema();
  const key = normalizePhone(phone);
  const pool = await getDb().sqlServer.getPool();
  const result = await pool
    .request()
    .input("phoneNumber", sql.NVarChar(20), key).query(`SELECT TOP (1)
              u.UserID, u.FullName, u.PhoneNumber, u.Email, u.UserType, u.CreatedDate, c.PasswordHash
            FROM dbo.Users u
            INNER JOIN dbo.UserCredentials c ON c.UserID = u.UserID
            WHERE u.PhoneNumber = @phoneNumber AND u.IsActive = 1`);
  const row = result.recordset[0];
  return row ? mapRow(row) : undefined;
}

export async function findUserByEmail(
  email: string,
): Promise<StoredUser | undefined> {
  await ensureAuthSchema();
  const key = email.trim().toLowerCase();
  const pool = await getDb().sqlServer.getPool();
  const result = await pool.request().input("email", sql.NVarChar(100), key)
    .query(`SELECT TOP (1)
              u.UserID, u.FullName, u.PhoneNumber, u.Email, u.UserType, u.CreatedDate, c.PasswordHash
            FROM dbo.Users u
            INNER JOIN dbo.UserCredentials c ON c.UserID = u.UserID
            WHERE LOWER(u.Email) = @email AND u.IsActive = 1`);
  const row = result.recordset[0];
  return row ? mapRow(row) : undefined;
}

export async function findUserById(
  id: string,
): Promise<StoredUser | undefined> {
  await ensureAuthSchema();
  const userId = Number(id);
  if (!Number.isInteger(userId)) return undefined;
  const pool = await getDb().sqlServer.getPool();
  const result = await pool.request().input("id", sql.Int, userId)
    .query(`SELECT TOP (1)
              u.UserID, u.FullName, u.PhoneNumber, u.Email, u.UserType, u.CreatedDate, c.PasswordHash
            FROM dbo.Users u
            INNER JOIN dbo.UserCredentials c ON c.UserID = u.UserID
            WHERE u.UserID = @id AND u.IsActive = 1`);
  const row = result.recordset[0];
  return row ? mapRow(row) : undefined;
}

export async function insertUser(user: StoredUser): Promise<StoredUser> {
  await ensureAuthSchema();
  const pool = await getDb().sqlServer.getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const insertUserResult = await new sql.Request(tx)
      .input("fullName", sql.NVarChar(150), user.fullName)
      .input("phoneNumber", sql.NVarChar(20), user.phoneNumber)
      .input("email", sql.NVarChar(100), user.email)
      .input("userType", sql.NVarChar(20), user.userType)
      .query(`INSERT INTO dbo.Users (FullName, PhoneNumber, Email, UserType)
              OUTPUT INSERTED.UserID, INSERTED.CreatedDate
              VALUES (@fullName, @phoneNumber, @email, @userType)`);

    const inserted = insertUserResult.recordset[0] as {
      UserID: number;
      userType: UserType;
      CreatedDate: Date | string;
    };

    await new sql.Request(tx)
      .input("userId", sql.Int, inserted.UserID)
      .input("passwordHash", sql.NVarChar(200), user.passwordHash)
      .query(`INSERT INTO dbo.UserCredentials (UserID, PasswordHash)
              VALUES (@userId, @passwordHash)`);

    // if (user.userType === "merchant") {
    //   await new sql.Request(tx).input("userId", sql.Int, inserted.UserID)

    //     .query(`INSERT INTO dbo.MerchantProfiles (UserID)
    //         VALUES (@userId)`);
    // } else if (user.userType === "driver") {
    //   await new sql.Request(tx).input("userId", sql.Int, inserted.UserID)
    //     .query(`INSERT INTO dbo.DriverProfiles (UserID)
    //         VALUES (@userId)`);
    // }

    await tx.commit();

    return {
      ...user,
      id: String(inserted.UserID),
      createdAt:
        inserted.CreatedDate instanceof Date
          ? inserted.CreatedDate.toISOString()
          : new Date(inserted.CreatedDate).toISOString(),
    };
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

export function normalizeRegisteredPhone(phone: string): string {
  return normalizePhone(phone);
}
