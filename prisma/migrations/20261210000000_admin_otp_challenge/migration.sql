-- Additive OTP login challenge (task 060); no existing data changed.
CREATE TABLE "AdminOtpChallenge" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "authUid" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminOtpChallenge_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdminOtpChallenge_email_createdAt_idx" ON "AdminOtpChallenge"("email", "createdAt");

CREATE INDEX "AdminOtpChallenge_email_expiresAt_idx" ON "AdminOtpChallenge"("email", "expiresAt");
