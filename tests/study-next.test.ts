import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    computeMastery,
    buildRecommendations,
    subjectSummary,
    type TopicMastery,
} from "../src/lib/study-next";


const NOW = Date.parse("2026-12-07T00:00:00.000Z");

describe("EduBridge AI - Mastery & Recommendation Engine (study-next.ts)", () => {
    it("computes time-weighted topic mastery and confidence levels accurately", () => {
        const attempts = [
            {
                id: "1",
                date: "2026-12-07T00:00:00.000Z",
                subject: "Biology",
                score: 8,
                total: 10,
                topics: {
                    Photosynthesis: { correct: 8, total: 10 },
                },
            },
        ];

        const result = computeMastery(attempts as any, NOW);
        assert.equal(result.length, 1);
        assert.equal(result[0].label, "Photosynthesis");
        assert.equal(result[0].subject, "Biology");
        assert.equal(result[0].mastery, 80);
        assert.equal(result[0].confidence, "high");
        assert.equal(result[0].daysSince, 0);
    });

    it("applies 14-day half-life decay to older quiz attempts", () => {
        const fourteenDaysAgo = new Date(NOW - 14 * 86_400_000).toISOString();
        const attempts = [
            {
                id: "old",
                date: fourteenDaysAgo,
                subject: "Physics",
                score: 0,
                total: 10,
                topics: { Kinematics: { correct: 0, total: 10 } },
            },
            {
                id: "new",
                date: new Date(NOW).toISOString(),
                subject: "Physics",
                score: 10,
                total: 10,
                topics: { Kinematics: { correct: 10, total: 10 } },
            },
        ];

        const [topic] = computeMastery(attempts as any, NOW);
        // Old attempt weight = 0.5, new attempt weight = 1.0 -> (10 / 15) * 100 = 67%
        assert.equal(topic.mastery, 67);
    });

    it("prioritizes 'needs-work' topics over 'review-soon' and 'keep-fresh'", () => {
        const topics: TopicMastery[] = [
            {
                key: "math|algebra",
                label: "Algebra",
                subject: "Math",
                mastery: 90,
                correct: 9,
                total: 10,
                attempts: 2,
                lastPracticed: NOW - 25 * 86_400_000,
                daysSince: 25,
                confidence: "high",
            },
            {
                key: "math|calculus",
                label: "Calculus",
                subject: "Math",
                mastery: 45,
                correct: 9,
                total: 20,
                attempts: 4,
                lastPracticed: NOW - 2 * 86_400_000,
                daysSince: 2,
                confidence: "high",
            },
        ];

        const recs = buildRecommendations(topics, 5);
        assert.equal(recs.length, 2);
        assert.equal(recs[0].topic.label, "Calculus");
        assert.equal(recs[0].kind, "needs-work");
        assert.equal(recs[1].topic.label, "Algebra");
        assert.equal(recs[1].kind, "keep-fresh");
    });

    it("aggregates subject-level quiz counts and mastery summaries", () => {
        const attempts = [
            {
                id: "a1",
                date: new Date(NOW).toISOString(),
                subject: "Computer Science",
                score: 9,
                total: 10,
                topics: {},
            },
        ];

        const summary = subjectSummary(attempts as any, NOW);
        const cs = summary.get("computer science");
        assert.ok(cs);
        assert.equal(cs.quizzes, 1);
        assert.equal(cs.mastery, 90);
    });
});
