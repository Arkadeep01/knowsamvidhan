import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { NextResponse } from "next/server";
import crypto from "crypto";

const localHostnames = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

const resolveResetOrigin = (req: Request): URL => {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const origin = new URL(configuredUrl || req.url);

  if (origin.protocol !== "https:" && !localHostnames.has(origin.hostname)) {
    throw new Error("Password reset origin must use HTTPS outside local development");
  }

  return new URL(origin.origin);
};

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as { email?: string };

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ message: "If email exists, link sent" });
    }

    const resetOrigin = resolveResetOrigin(req);

    const token = crypto.randomBytes(32).toString("hex");

    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const resetUrl = new URL("/reset-password", resetOrigin);
    resetUrl.searchParams.set("token", token);
    const resetLink = resetUrl.toString();

    await sendEmail({
      to: user.email,
      subject: "Reset your KnowSamvidhan password",
      html: `
        <div style="font-family:'DM Sans',Arial,sans-serif;line-height:1.6">
          <h2>Password Reset</h2>
          <p>Click below to reset your password:</p>
          <a href="${resetLink}">${resetLink}</a>
          <p>This link expires in 15 minutes.</p>
        </div>
      `,
    });

    return NextResponse.json({ message: "Reset link sent to email" });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return NextResponse.json(
      { error: "Failed to send reset link" },
      { status: 500 }
    );
  }
}
