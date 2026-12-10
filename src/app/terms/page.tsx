import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/LegalPage";
import { APP_NAME, CONTACT_EMAIL, OPERATOR } from "@/lib/legal";

export const metadata: Metadata = { title: `Terms of Use | ${APP_NAME}` };

export default function TermsPage() {
    return (
        <LegalPage title="Terms of Use">
            <LegalSection title="About the service">
                <p>
                    {APP_NAME} is a free study aid run by {OPERATOR}. It helps you make notes, quizzes and
                    flashcards from your own material, and plan your studying. By using it, you agree to
                    these terms.
                </p>
            </LegalSection>

            <LegalSection title="Your account">
                <p>
                    You sign in with your Google account, and you are responsible for what happens under
                    your account. Please keep your Google account secure.
                </p>
            </LegalSection>

            <LegalSection title="Your content">
                <p>
                    The material you paste or upload, and the notes and decks you save, remain yours. You
                    give us permission to store and process them only to provide the app to you, including
                    sending them to Google&rsquo;s Gemini AI as described in the Privacy Policy.
                </p>
                <p>
                    Only use material you have the right to use. Do not upload other people&rsquo;s private
                    information, and do not upload anything illegal or harmful.
                </p>
            </LegalSection>

            <LegalSection title="AI answers can be wrong">
                <p>
                    The notes, answers, quiz questions and flashcards are written by an AI. They can contain
                    mistakes or leave things out, including when they are in Amharic. Check important facts
                    against your course material and your teachers. {APP_NAME} is a study aid, not a
                    replacement for your course.
                </p>
            </LegalSection>

            <LegalSection title="Using the app fairly">
                <p>Please do not:</p>
                <ul className="list-disc space-y-1 pl-5">
                    <li>try to get around the usage limits, or overload the service</li>
                    <li>collect data from the app automatically, or try to break into it</li>
                    <li>use it to create illegal, hateful or harmful content</li>
                    <li>use someone else&rsquo;s account</li>
                </ul>
            </LegalSection>

            <LegalSection title="Limits and availability">
                <p>
                    To keep the app fast and free, there are limits on how much you can use the AI each
                    hour, on file sizes, and on how much you can save. These limits can change. The service
                    may be slow, interrupted or changed, and it may stop one day.
                </p>
            </LegalSection>

            <LegalSection title="Ending your use">
                <p>
                    You can stop at any time, and you can delete your account and its data from Settings. We
                    may suspend accounts that break these terms.
                </p>
            </LegalSection>

            <LegalSection title="No guarantees">
                <p>
                    {APP_NAME} is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent
                    the law allows, we are not responsible for losses that come from using it, including from
                    relying on AI answers or from losing saved data.
                </p>
            </LegalSection>

            <LegalSection title="Changes">
                <p>
                    We may update these terms. The date at the top shows when they last changed. Continuing
                    to use the app after a change means you accept the new terms.
                </p>
            </LegalSection>

            <LegalSection title="Contact">
                <p>
                    Questions? Email{" "}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-indigo-700 hover:underline">
                        {CONTACT_EMAIL}
                    </a>
                    .
                </p>
            </LegalSection>
        </LegalPage>
    );
}