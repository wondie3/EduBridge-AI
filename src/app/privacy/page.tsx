import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { APP_NAME, CONTACT_EMAIL, OPERATOR, USES_FREE_AI_TIER } from "@/lib/legal";

export const metadata: Metadata = { title: `Privacy Policy | ${APP_NAME}` };

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy Policy">
            <LegalSection title="Who we are">
                <p>
                    {APP_NAME} is a study app run by {OPERATOR}. This page explains what information the app
                    handles, why, and the choices you have. We have tried to keep it short and plain.
                </p>
            </LegalSection>

            <LegalSection title="What we collect">
                <ul className="list-disc space-y-2 pl-5">
                    <li>
                        <strong>Your Google account details.</strong> When you sign in with Google, we receive
                        your name, email address and a link to your profile picture. We use them to identify
                        your account and to show your name.
                    </li>
                    <li>
                        <strong>What you give the app.</strong> The text you paste, the text we read from files
                        you upload, and the questions you ask.
                    </li>
                    <li>
                        <strong>What you choose to save.</strong> Your quiz results, saved notes, files you add
                        to your Library (we keep the text we read from a file, not the original file),
                        flashcard decks and your review schedule, and your learning profile (subjects, goals,
                        weekly study target and answer language).
                    </li>
                    <li>
                        <strong>Technical data.</strong> To stop abuse, we count your recent requests, tied to
                        your account ID, for about an hour. Our hosting provider also keeps ordinary server
                        logs, which can include IP addresses.
                    </li>
                    <li>
                        <strong>Kept only in your browser.</strong> Your theme and study preferences, your AI
                        Chat conversation, the ticks on your planner, and short-lived notes passed between
                        tools. These stay on your device.
                    </li>
                </ul>
            </LegalSection>

            <LegalSection title="How we use it">
                <p>
                    We use your information to run the app&rsquo;s features, to keep the service secure and
                    fair, and to fix problems. We do not sell your information, and we do not show ads.
                </p>
            </LegalSection>

            <LegalSection title="AI processing">
                <p>
                    To make notes, answers, quizzes and flashcards, the text you paste, the text from files
                    you use, and your questions are sent to Google&rsquo;s Gemini API, which writes the
                    response.
                </p>
                {USES_FREE_AI_TIER ? (
                    <p>
                        {APP_NAME} currently uses Google&rsquo;s free Gemini API tier. On that tier, Google may
                        use the content sent to it to improve its products, and human reviewers may read it.
                    </p>
                ) : (
                    <p>
                        {APP_NAME} uses a paid Gemini API plan, under which Google does not use the content
                        sent to it to improve its products. Google may still process it, and keep it for a
                        limited time to detect abuse, as described in its terms.
                    </p>
                )}
                <p>
                    Please do not send private or sensitive information, such as passwords, ID numbers, or
                    health details.
                </p>
            </LegalSection>

            <LegalSection title="Who else handles your data">
                <p>These services help us run the app, and they handle data under their own terms:</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>Google: sign-in and the Gemini AI</li>
                    <li>Supabase: accounts and the database where your saved data lives</li>
                    <li>Vercel: hosting the app</li>
                    <li>Upstash: the short-lived counters that limit how often you can use the AI</li>
                </ul>
            </LegalSection>

            <LegalSection title="How long we keep it">
                <p>
                    We keep your saved data until you delete it. You can delete single items in the app, or
                    delete your whole account from Settings. Deleting your account removes your sign-in and
                    all the data saved to it from our database. The request counters expire on their own
                    within about an hour. Google keeps its own records of AI requests under its terms.
                </p>
            </LegalSection>

            <LegalSection title="Your choices">
                <ul className="list-disc space-y-1 pl-5">
                    <li>Download everything saved to your account, from Settings.</li>
                    <li>Delete your account and its data, from Settings.</li>
                    <li>Ask us a question about your data, using the contact below.</li>
                </ul>
            </LegalSection>

            <LegalSection title="Security">
                <p>
                    Access rules make sure each account can only read its own saved data, and connections use
                    HTTPS. No online service is perfectly secure, so please take care with what you save.
                </p>
            </LegalSection>

            <LegalSection title="Children">
                <p>
                    {APP_NAME} is meant for students who are old enough to have their own Google account. It
                    is not directed at children under 13.
                </p>
            </LegalSection>

            <LegalSection title="Changes to this page">
                <p>
                    If we change how the app handles data, we will update this page and its date at the top.
                </p>
            </LegalSection>

            <LegalSection title="Contact">
                <p>
                    Questions about this policy or your data? Email{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-indigo-700 hover:underline">
                        {CONTACT_EMAIL}
                    </a>
                    .
                </p>
            </LegalSection>
        </LegalPage>
    );
}