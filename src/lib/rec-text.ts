import type { TFunction, TnFunction } from "@/lib/i18n";
import type { Recommendation } from "@/lib/study-next";

// Writes a recommendation's explanation in the chosen language.
export function recDetailText(rec: Recommendation, t: TFunction, tn: TnFunction): string {
    const v = rec.detailVars;
    const days = v.days ?? 0;
    const ago = days === 0 ? t("ago.today") : tn("ago.days", days);

    switch (rec.detailKind) {
        case "morePractice":
            return tn("detail.morePractice", v.count ?? 0);
        case "needsWork":
            return t("detail.needsWork", {
                mastery: v.mastery ?? 0,
                correct: v.correct ?? "0",
                total: v.total ?? 0,
                ago,
            });
        case "reviewSoon":
            return t("detail.reviewSoon", { mastery: v.mastery ?? 0, ago });
        case "keepFresh":
            return t("detail.keepFresh", { mastery: v.mastery ?? 0, ago });
        case "cards":
            return tn("detail.cards", v.total ?? 0, { struggling: v.struggling ?? 0 });
    }
}