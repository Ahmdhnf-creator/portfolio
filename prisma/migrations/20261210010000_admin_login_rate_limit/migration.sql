-- Additive admin login rate limiting + lockout (task 064); no existing data changed.
CREATE TABLE "AdminLoginState" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMPTZ(3),

    CONSTRAINT "AdminLoginState_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AdminLoginState_email_key" ON "AdminLoginState"("email");

CREATE TABLE "AdminLoginIpRateLimit" (
    "id" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "windowStartedAt" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AdminLoginIpRateLimit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AdminLoginIpRateLimit_ip_key" ON "AdminLoginIpRateLimit"("ip");
