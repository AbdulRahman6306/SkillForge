/**
 * This service simulates fetching stats from platforms like LeetCode or HackerRank.
 * In a production scenario, this might involve calling unofficial APIs (like LeetCode GraphQL API)
 * or using headless browsers to scrape data if no API is available.
 */

import { prisma } from "@/lib/prisma";
import { categories } from "@/lib/problems";

export async function fetchLeetCodeStats(username: string) {
  // Keeping mock data for general stats fetching if needed elsewhere
  return {
    platform: "LeetCode",
    username,
    solved: {
      total: Math.floor(Math.random() * 300) + 50,
      easy: Math.floor(Math.random() * 100) + 20,
      medium: Math.floor(Math.random() * 150) + 20,
      hard: Math.floor(Math.random() * 50) + 5,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export async function fetchHackerRankStats(username: string) {
  // Mock data for HackerRank stats
  return {
    platform: "HackerRank",
    username,
    solved: {
      total: Math.floor(Math.random() * 200) + 30,
      easy: Math.floor(Math.random() * 80) + 10,
      medium: Math.floor(Math.random() * 100) + 10,
      hard: Math.floor(Math.random() * 20) + 2,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export async function syncStudentProfiles(userId: string) {
  try {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    
    if (!profile || !profile.leetcodeUrl) {
      return { success: false, message: "No LeetCode profile linked." };
    }

    // Extract username from https://leetcode.com/username/ or https://leetcode.com/u/username/
    // Simplest logic: get the last non-empty segment
    const urlParts = profile.leetcodeUrl.split("/").filter(Boolean);
    const username = urlParts[urlParts.length - 1];

    if (!username) {
      return { success: false, message: "Invalid LeetCode URL." };
    }

    console.log(`Syncing LeetCode for ${username}...`);
    
    // Using Alfa LeetCode API to get recent AC submissions
    const res = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/acSubmission`);
    
    if (!res.ok) {
      throw new Error(`Failed to fetch from Alfa API: ${res.statusText}`);
    }
    
    const data = await res.json();
    
    if (!data || !data.submission) {
      return { success: false, message: "No submissions found or API format changed." };
    }

    // data.submission is an array of objects like: { title, titleSlug, timestamp, statusDisplay, lang }
    const recentSlugs = data.submission.map((sub: any) => sub.titleSlug);
    
    // Build a map of our supported LeetCode problems from the static source of truth
    const leetcodeMap = new Map();
    for (const cat of categories) {
      for (const p of cat.problems) {
        if (p.url.includes("leetcode.com")) {
          const match = p.url.match(/leetcode\.com\/problems\/([^/]+)/);
          if (match && match[1]) {
            leetcodeMap.set(match[1], {
               title: p.title,
               url: p.url,
               category: cat.title,
               difficulty: p.diff,
               platform: "LeetCode"
            });
          }
        }
      }
    }

    // Find problems that the user solved and we support
    const problemsToSync = [];
    for (const slug of recentSlugs) {
      if (leetcodeMap.has(slug)) {
        problemsToSync.push(leetcodeMap.get(slug));
      }
    }

    // Update Progress for these problems
    let newSolves = 0;
    for (const p of problemsToSync) {
      // Upsert the problem into the database first (in case it doesn't exist yet)
      const problem = await prisma.problem.upsert({
        where: { url: p.url },
        update: {},
        create: {
          title: p.title,
          url: p.url,
          category: p.category,
          difficulty: p.difficulty,
          platform: p.platform
        }
      });

      // Upsert the progress
      const existing = await prisma.progress.findUnique({
        where: { userId_problemId: { userId, problemId: problem.id } }
      });

      if (!existing || existing.status !== "SOLVED") {
        await prisma.progress.upsert({
          where: { userId_problemId: { userId, problemId: problem.id } },
          update: { status: "SOLVED", solvedAt: new Date() },
          create: { userId, problemId: problem.id, status: "SOLVED", solvedAt: new Date() }
        });
        newSolves++;
      }
    }

    return { success: true, message: `Synced ${newSolves} new problems.`, newSolves };

  } catch (error) {
    console.error("Sync error:", error);
    return { success: false, message: "Internal sync error." };
  }
}
