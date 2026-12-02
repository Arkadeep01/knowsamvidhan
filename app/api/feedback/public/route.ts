import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  resolveFeedbackName,
  selectTestimonials,
} from "@/lib/feedback-display";

export const dynamic = "force-dynamic";

// ✅ Public route — no auth required
// Returns every feedback record ranked for the homepage testimonials
// This is what the TestimonialsSection on the homepage calls
export async function GET() {
  try {
    const allFeedback = await prisma.feedback.findMany({
      // Only expose safe fields to public
      select: {
        id: true,
        name: true,
        rating: true,
        comment: true,
        createdAt: true,
        showOnSite: true,
        user: { select: { name: true } },
      },
    });

    const feedbacks = selectTestimonials(
      allFeedback.map(({ user, ...feedback }) => ({
        ...feedback,
        name: resolveFeedbackName({ name: feedback.name, user }),
      }))
    );

    return NextResponse.json(
      {
        feedbacks,
        totalFeedback: allFeedback.length,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Public feedback GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}
