/*
 * Delivery Marketplace Platform — SQL Server schema (reference script).
 *
 * 
 * REVIEW NOTE: The original script used UNIQUE(MerchantID, Status) on Orders, which would
 * allow only one order per merchant in each status (e.g. a single "pending" order).
 * This file uses a non-unique index IDX_Orders_MerchantStatus instead — adjust if your
 * business rules differ.
 */

-- ============================================================================
-- 1. USERS TABLE (Merchants and Drivers)
-- ============================================================================

CREATE TABLE [dbo].[Users] (
    UserID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- User identity and contact info
    FullName NVARCHAR(150) NOT NULL,
    PhoneNumber NVARCHAR(20) NOT NULL UNIQUE,
    Email NVARCHAR(100) UNIQUE,
    -- User type: 'merchant' or 'driver' or 'both'
    UserType NVARCHAR(20) NOT NULL CHECK (UserType IN ('merchant', 'driver', 'both')),
    -- Account status
    IsActive BIT NOT NULL DEFAULT 1,
    -- Audit fields
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- ============================================================================
-- 1.1 USER_CREDENTIALS TABLE (Auth secrets)
-- ============================================================================

CREATE TABLE [dbo].[UserCredentials] (
    UserID INT NOT NULL PRIMARY KEY,
    PasswordHash NVARCHAR(200) NOT NULL,
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_UserCredentials_User FOREIGN KEY (UserID) REFERENCES [dbo].[Users](UserID) ON DELETE CASCADE
);

-- ============================================================================
-- 2. MERCHANT_PROFILES TABLE (Business-specific data)
-- ============================================================================

CREATE TABLE [dbo].[MerchantProfiles] (
    MerchantID INT NOT NULL PRIMARY KEY,
    -- Business info
    BusinessName NVARCHAR(150) NOT NULL,
    BusinessRegistration NVARCHAR(50),
    -- Contact
    BusinessPhone NVARCHAR(20),
    BusinessEmail NVARCHAR(100),
    -- Address
    City NVARCHAR(50),
    District NVARCHAR(50),
    -- Rating and stats
    AverageRating DECIMAL(3, 2) DEFAULT 0.00 CHECK (AverageRating >= 0 AND AverageRating <= 5),
    TotalOrders INT DEFAULT 0,
    -- Status
    IsVerified BIT DEFAULT 0,
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign key
    CONSTRAINT FK_MerchantProfiles_User FOREIGN KEY (MerchantID) REFERENCES [dbo].[Users](UserID) ON DELETE CASCADE
);

-- ============================================================================
-- 3. DRIVER_PROFILES TABLE (Delivery-specific data)
-- ============================================================================

CREATE TABLE [dbo].[DriverProfiles] (
    DriverID INT NOT NULL PRIMARY KEY,
    -- Driver info
    NationalID NVARCHAR(20) UNIQUE,
    VehicleType NVARCHAR(50) NOT NULL, -- 'motorcycle', 'car', 'van', etc.
    VehiclePlate NVARCHAR(20),
    -- Rating and stats
    AverageRating DECIMAL(3, 2) DEFAULT 0.00 CHECK (AverageRating >= 0 AND AverageRating <= 5),
    CompletedDeliveries INT DEFAULT 0,
    -- Status
    IsVerified BIT DEFAULT 0,
    IsAvailable BIT DEFAULT 1,
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign key
    CONSTRAINT FK_DriverProfiles_User FOREIGN KEY (DriverID) REFERENCES [dbo].[Users](UserID) ON DELETE CASCADE
);

-- ============================================================================
-- 4. ORDERS TABLE (Core transactional entity)
-- ============================================================================

CREATE TABLE [dbo].[Orders] (
    OrderID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- Merchant reference
    MerchantID INT NOT NULL,
    -- Location data
    PickupLatitude DECIMAL(10, 8) NOT NULL,
    PickupLongitude DECIMAL(11, 8) NOT NULL,
    DeliveryLatitude DECIMAL(10, 8) NOT NULL,
    DeliveryLongitude DECIMAL(11, 8) NOT NULL,
    PickupAddress NVARCHAR(255),
    DeliveryAddress NVARCHAR(255),
    -- Pricing
    SystemFairPrice DECIMAL(10, 2) NOT NULL, -- calculated based on distance
    MerchantOfferedPrice DECIMAL(10, 2) NOT NULL,
    -- Order metadata
    OrderDescription NVARCHAR(500),
    SpecialInstructions NVARCHAR(500),
    EstimatedDistance DECIMAL(8, 2), -- in km
    EstimatedDuration INT, -- in minutes
    -- Status lifecycle: pending, accepted, in_progress, completed, cancelled
    Status NVARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign key
    CONSTRAINT FK_Orders_Merchant FOREIGN KEY (MerchantID) REFERENCES [dbo].[Users](UserID)
);

-- ============================================================================
-- 5. OFFERS TABLE (Bidding system - history preserved)
-- ============================================================================

CREATE TABLE [dbo].[Offers] (
    OfferID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    OrderID INT NOT NULL,
    DriverID INT NOT NULL,
    -- Proposed price by driver
    ProposedPrice DECIMAL(10, 2) NOT NULL,
    -- Status: pending, accepted, rejected
    Status NVARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending', 'accepted', 'rejected')),
    -- Driver notes
    DeliveryNotes NVARCHAR(500),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign keys
    CONSTRAINT FK_Offers_Order FOREIGN KEY (OrderID) REFERENCES [dbo].[Orders](OrderID),
    CONSTRAINT FK_Offers_Driver FOREIGN KEY (DriverID) REFERENCES [dbo].[Users](UserID),
    -- Unique constraint: one offer per driver per order (pending only)
    CONSTRAINT UQ_Offers_DriverPerOrder UNIQUE (OrderID, DriverID)
);

-- ============================================================================
-- 6. ORDER_ASSIGNMENTS TABLE (One accepted offer per order)
-- ============================================================================

CREATE TABLE [dbo].[OrderAssignments] (
    AssignmentID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    OrderID INT NOT NULL UNIQUE, -- ONE assignment per order
    OfferID INT NOT NULL,
    DriverID INT NOT NULL,
    -- Agreed price
    AgreedPrice DECIMAL(10, 2) NOT NULL,
    -- Delivery tracking
    PickupTime DATETIME2,
    DeliveryTime DATETIME2,
    -- Current location (for live tracking)
    CurrentLatitude DECIMAL(10, 8),
    CurrentLongitude DECIMAL(11, 8),
    -- Status: assigned, picked_up, in_transit, delivered
    Status NVARCHAR(20) NOT NULL DEFAULT 'assigned' CHECK (Status IN ('assigned', 'picked_up', 'in_transit', 'delivered')),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign keys
    CONSTRAINT FK_OrderAssignments_Order FOREIGN KEY (OrderID) REFERENCES [dbo].[Orders](OrderID),
    CONSTRAINT FK_OrderAssignments_Offer FOREIGN KEY (OfferID) REFERENCES [dbo].[Offers](OfferID),
    CONSTRAINT FK_OrderAssignments_Driver FOREIGN KEY (DriverID) REFERENCES [dbo].[Users](UserID)
);

-- ============================================================================
-- 7. ORDER_STATUS_HISTORY TABLE (Complete audit trail)
-- ============================================================================

CREATE TABLE [dbo].[OrderStatusHistory] (
    HistoryID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    OrderID INT NOT NULL,
    -- Status tracking
    PreviousStatus NVARCHAR(20),
    NewStatus NVARCHAR(20) NOT NULL,
    -- Who changed it and when
    ChangedBy INT, -- User who triggered the change (nullable for system changes)
    ChangedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    Notes NVARCHAR(500),
    -- Foreign keys
    CONSTRAINT FK_OrderStatusHistory_Order FOREIGN KEY (OrderID) REFERENCES [dbo].[Orders](OrderID),
    CONSTRAINT FK_OrderStatusHistory_User FOREIGN KEY (ChangedBy) REFERENCES [dbo].[Users](UserID),
    INDEX IDX_OrderStatusHistory_Order (OrderID, ChangedDate DESC)
);

-- ============================================================================
-- 8. PAYMENTS TABLE (Financial transactions - immutable)
-- ============================================================================

CREATE TABLE [dbo].[Payments] (
    PaymentID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    OrderID INT NOT NULL,
    -- Parties involved
    PayerUserID INT NOT NULL, -- merchant
    PayeeUserID INT NOT NULL, -- driver or platform
    -- Amount breakdown
    GrossAmount DECIMAL(10, 2) NOT NULL, -- total amount
    PlatformCommission DECIMAL(10, 2) NOT NULL DEFAULT 0, -- platform cut
    DriverAmount DECIMAL(10, 2) NOT NULL, -- what driver receives
    -- Payment method
    PaymentMethod NVARCHAR(50) NOT NULL CHECK (PaymentMethod IN ('wallet', 'card', 'bank_transfer')),
    PaymentProvider NVARCHAR(50), -- 'paymob', 'stripe', 'local_bank', etc.
    ProviderTransactionID NVARCHAR(100) UNIQUE,
    -- Status: pending, paid, failed, refunded
    Status NVARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (Status IN ('pending', 'paid', 'failed', 'refunded')),
    FailureReason NVARCHAR(500),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    PaidDate DATETIME2,
    -- Foreign keys
    CONSTRAINT FK_Payments_Order FOREIGN KEY (OrderID) REFERENCES [dbo].[Orders](OrderID),
    CONSTRAINT FK_Payments_Payer FOREIGN KEY (PayerUserID) REFERENCES [dbo].[Users](UserID),
    CONSTRAINT FK_Payments_Payee FOREIGN KEY (PayeeUserID) REFERENCES [dbo].[Users](UserID),
    INDEX IDX_Payments_Order (OrderID),
    INDEX IDX_Payments_Status (Status, CreatedDate DESC)
);

-- ============================================================================
-- 9. WALLETS TABLE (User account balance)
-- ============================================================================

CREATE TABLE [dbo].[Wallets] (
    WalletID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    UserID INT NOT NULL UNIQUE, -- ONE wallet per user
    -- Balance (derived from transactions, kept for performance)
    CurrentBalance DECIMAL(12, 2) NOT NULL DEFAULT 0,
    -- Currency
    Currency NVARCHAR(3) NOT NULL DEFAULT 'EGP',
    -- Status
    IsActive BIT NOT NULL DEFAULT 1,
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign key
    CONSTRAINT FK_Wallets_User FOREIGN KEY (UserID) REFERENCES [dbo].[Users](UserID) ON DELETE CASCADE
);

-- ============================================================================
-- 10. WALLET_TRANSACTIONS TABLE (Immutable ledger of all credits/debits)
-- ============================================================================

CREATE TABLE [dbo].[WalletTransactions] (
    TransactionID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    WalletID INT NOT NULL,
    -- Transaction details
    TransactionType NVARCHAR(20) NOT NULL CHECK (TransactionType IN ('credit', 'debit')),
    Amount DECIMAL(10, 2) NOT NULL,
    -- Reference to what triggered this transaction
    ReferenceType NVARCHAR(50) NOT NULL, -- 'payment', 'refund', 'commission', 'manual_topup'
    ReferenceID INT, -- OrderID, PaymentID, etc.
    Description NVARCHAR(500),
    -- Balances for audit trail
    BalanceBeforeTransaction DECIMAL(12, 2) NOT NULL,
    BalanceAfterTransaction DECIMAL(12, 2) NOT NULL,
    -- Status
    Status NVARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (Status IN ('pending', 'completed', 'failed', 'reversed')),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign key
    CONSTRAINT FK_WalletTransactions_Wallet FOREIGN KEY (WalletID) REFERENCES [dbo].[Wallets](WalletID),
    INDEX IDX_WalletTransactions_Wallet (WalletID, CreatedDate DESC),
    INDEX IDX_WalletTransactions_Status (Status, CreatedDate DESC)
);

-- ============================================================================
-- 11. PLATFORM_COMMISSIONS TABLE (Track platform earnings)
-- ============================================================================

CREATE TABLE [dbo].[PlatformCommissions] (
    CommissionID INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    -- References
    OrderID INT NOT NULL,
    PaymentID INT NOT NULL,
    -- Commission details
    CommissionAmount DECIMAL(10, 2) NOT NULL,
    CommissionPercentage DECIMAL(5, 2) NOT NULL, -- e.g., 10.00 for 10%
    -- Period
    CommissionDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Status
    Status NVARCHAR(20) NOT NULL DEFAULT 'earned' CHECK (Status IN ('earned', 'paid_out', 'reversed')),
    -- Audit
    CreatedDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    -- Foreign keys
    CONSTRAINT FK_PlatformCommissions_Order FOREIGN KEY (OrderID) REFERENCES [dbo].[Orders](OrderID),
    CONSTRAINT FK_PlatformCommissions_Payment FOREIGN KEY (PaymentID) REFERENCES [dbo].[Payments](PaymentID),
    INDEX IDX_PlatformCommissions_Date (CommissionDate DESC)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

CREATE INDEX IDX_Users_UserType ON [dbo].[Users](UserType);
CREATE INDEX IDX_Users_IsActive ON [dbo].[Users](IsActive);

CREATE INDEX IDX_Orders_MerchantStatus ON [dbo].[Orders](MerchantID, Status);
CREATE INDEX IDX_Orders_Status ON [dbo].[Orders](Status);
CREATE INDEX IDX_Orders_CreatedDate ON [dbo].[Orders](CreatedDate DESC);
CREATE INDEX IDX_Orders_Location ON [dbo].[Orders](PickupLatitude, PickupLongitude);

CREATE INDEX IDX_Offers_OrderStatus ON [dbo].[Offers](OrderID, Status);
CREATE INDEX IDX_Offers_DriverStatus ON [dbo].[Offers](DriverID, Status);

CREATE INDEX IDX_OrderAssignments_DriverStatus ON [dbo].[OrderAssignments](DriverID, Status);

CREATE INDEX IDX_Payments_PayerStatus ON [dbo].[Payments](PayerUserID, Status);

CREATE INDEX IDX_Wallets_IsActive ON [dbo].[Wallets](IsActive);
