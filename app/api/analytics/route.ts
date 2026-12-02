import { NextResponse } from "next/server";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

function utcDayStart(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function dateKey(timestamp: number) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export async function GET() {
  try {
    const session = await getActiveAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const todayStart = utcDayStart(now);
    const firstChartDay = todayStart - 29 * DAY_MS;
    const sessionWindowStart = firstChartDay - 29 * DAY_MS;
    const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * DAY_MS);

    const [
      totalUsers,
      newUsersToday,
      activeLoginsToday,
      totalFeedbacks,
      pageViewsToday,
      pageViewSources,
      sessions,
      chatMessages,
      quizAttempts,
    ] = await Promise.all([
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.user.count({
        where: { isDeleted: false, createdAt: { gte: new Date(todayStart) } },
      }),
      prisma.session.count({ where: { createdAt: { gte: new Date(todayStart) } } }),
      prisma.feedback.count(),
      prisma.pageView.count({ where: { visitedAt: { gte: new Date(todayStart) } } }),
      prisma.pageView.groupBy({
        by: ["source"],
        where: { visitedAt: { gte: new Date(firstChartDay) } },
        _count: { _all: true },
      }),
      prisma.session.findMany({
        where: { createdAt: { gte: new Date(sessionWindowStart) } },
        select: { userId: true, createdAt: true },
      }),
      prisma.chatMessage.findMany({
        where: {
          createdAt: { gte: new Date(monthStart) },
          role: { in: ["user", "assistant"] },
        },
        select: { role: true, createdAt: true },
      }),
      prisma.userQuizAttempt.findMany({
        where: { submittedAt: { gte: fourteenDaysAgo } },
        select: { score: true, totalQ: true, submittedAt: true },
        orderBy: { submittedAt: "asc" },
      }),
    ]);

    const trafficCounts = new Map<string, number>();
    for (const row of pageViewSources) {
      const source = row.source || "Direct or unknown";
      trafficCounts.set(source, (trafficCounts.get(source) ?? 0) + row._count._all);
    }
    const trafficSources = Array.from(trafficCounts, ([name, value]) => ({
      id: name,
      name,
      value,
    })).sort((left, right) => right.value - left.value);

    const sessionsByDay = new Map<string, Set<string>>();
    for (const login of sessions) {
      const key = dateKey(utcDayStart(login.createdAt));
      const usersForDay = sessionsByDay.get(key) ?? new Set<string>();
      usersForDay.add(login.userId);
      sessionsByDay.set(key, usersForDay);
    }
    const dailyAnalytics = Array.from({ length: 30 }, (_, index) => {
      const dayTimestamp = firstChartDay + index * DAY_MS;
      const day = dateKey(dayTimestamp);
      const rollingStart = dayTimestamp - 29 * DAY_MS;
      const activeUsers = new Set<string>();
      for (const login of sessions) {
        const loginDay = utcDayStart(login.createdAt);
        if (loginDay >= rollingStart && loginDay <= dayTimestamp) {
          activeUsers.add(login.userId);
        }
      }
      return {
        id: day,
        date: day,
        dau: sessionsByDay.get(day)?.size ?? 0,
        mau: activeUsers.size,
      };
    });

    const messagesByDay = new Map<
      string,
      { userMessages: number; assistantMessages: number }
    >();
    for (const message of chatMessages) {
      const key = dateKey(utcDayStart(message.createdAt));
      const counts = messagesByDay.get(key) ?? {
        userMessages: 0,
        assistantMessages: 0,
      };
      if (message.role === "user") counts.userMessages += 1;
      if (message.role === "assistant") counts.assistantMessages += 1;
      messagesByDay.set(key, counts);
    }
    const chatActivity = Array.from(messagesByDay, ([day, counts]) => ({
      day: day.slice(5),
      ...counts,
    })).sort((left, right) => left.day.localeCompare(right.day));
    const totalUserMessages = chatMessages.filter(
      (message) => message.role === "user",
    ).length;

    const quizDataMap = new Map<
      string,
      { quizzes: number; totalScore: number; totalQ: number }
    >();
    for (const attempt of quizAttempts) {
      const day = attempt.submittedAt.toISOString().slice(0, 10);
      const entry = quizDataMap.get(day) ?? {
        quizzes: 0,
        totalScore: 0,
        totalQ: 0,
      };
      entry.quizzes += 1;
      entry.totalScore += attempt.score;
      entry.totalQ += attempt.totalQ;
      quizDataMap.set(day, entry);
    }
    const quizData = Array.from(quizDataMap, ([day, data]) => ({
      day: day.slice(5),
      quizzes: data.quizzes,
      avgScore: data.totalQ > 0
        ? Math.round((data.totalScore / data.totalQ) * 100)
        : 0,
    }));
    const totalScore = quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0);
    const totalQuestions = quizAttempts.reduce((sum, attempt) => sum + attempt.totalQ, 0);

    return NextResponse.json({
      totalUsers,
      newUsersToday,
      activeLoginsToday,
      pageViewsToday,
      totalFeedbacks,
      trafficSources,
      dailyAnalytics,
      chatActivity,
      totalUserMessages,
      quizData,
      avgScorePeriod: totalQuestions > 0
        ? Math.round((totalScore / totalQuestions) * 100)
        : 0,
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
