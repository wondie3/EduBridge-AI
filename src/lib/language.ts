import { createClient } from "@/lib/supabase/server";
import { isLanguage, type Language } from "@/lib/learning-profile";

// The student's chosen answer language. Any problem means "auto", so AI requests never fail over this.
export async function readLanguage(): Promise<Language> {
    try {
        const supabase = await createClient();
        const { data } = await supabase.from("learning_profiles").select("language").maybeSingle();
        return isLanguage(data?.language) ? data.language : "auto";
    } catch {
        return "auto";
    }
}

// The instruction added to the end of an AI request's rules. "auto" adds nothing.
export function languageRule(language: Language): string {
    if (language === "en") {
        return `Language setting (this overrides any other instruction about language): write everything the student will read (answers, explanations, questions, summaries, feedback) in clear English, even if the study material or the student's message is in another language. Keep technical terms, code, formulas and proper names as they are. Keep JSON keys and fixed values exactly as specified; only the text values change.`;
    }
    if (language === "am") {
        return `Language setting (this overrides any other instruction about language): write everything the student will read (answers, explanations, questions, summaries, feedback) in Amharic (አማርኛ), in Ge'ez script, with simple, natural wording that a university student can follow. Keep technical terms, code, formulas, equations and proper names in their original English form, adding a short Amharic explanation when it helps. Keep JSON keys, fixed values (such as question type and difficulty names) and required markers (such as ____ for a blank) exactly as specified; only the text values are in Amharic.`;
    }
    return "";
}