import type { LucideIcon } from "lucide-react";
import {
    Bot,
    CalendarDays,
    ClipboardList,
    CreditCard,
    FileText,
    House,
    Layers,
    Library,
    MessageCircle,
    Settings,
    TrendingUp,
    User,
} from "lucide-react";

export type NavItem = { href: string; label: string; short: string; icon: LucideIcon };

const home: NavItem = { href: "/dashboard", label: "Home", short: "Home", icon: House };
const library: NavItem = { href: "/library", label: "Library", short: "Library", icon: Library };
const notes: NavItem = { href: "/notes", label: "Smart Notes", short: "Notes", icon: FileText };
const tutor: NavItem = { href: "/tutor", label: "AI Tutor", short: "Tutor", icon: MessageCircle };
const chat: NavItem = { href: "/chat", label: "AI Chat", short: "Chat", icon: Bot };
const quiz: NavItem = { href: "/quiz", label: "Quizzes", short: "Quizzes", icon: ClipboardList };
const flashcards: NavItem = {
    href: "/flashcards",
    label: "Flashcards",
    short: "Cards",
    icon: Layers,
};
const planner: NavItem = {
    href: "/planner",
    label: "Planner",
    short: "Planner",
    icon: CalendarDays,
};
const insights: NavItem = {
    href: "/insights",
    label: "Insights",
    short: "Insights",
    icon: TrendingUp,
};
const profile: NavItem = { href: "/profile", label: "Profile", short: "Profile", icon: User };
const settings: NavItem = {
    href: "/settings",
    label: "Settings",
    short: "Settings",
    icon: Settings,
};
const subscription: NavItem = {
    href: "/subscription",
    label: "Subscription",
    short: "Plan",
    icon: CreditCard,
};

export const studyItems: NavItem[] = [
    home,
    library,
    notes,
    tutor,
    chat,
    quiz,
    flashcards,
    planner,
    insights,
];
export const accountItems: NavItem[] = [profile, settings, subscription];
export const navItems: NavItem[] = [...studyItems, ...accountItems];

// Phone bottom bar: the main tools, then a "More" sheet with the rest.
export const tabItems: NavItem[] = [home, notes, tutor, quiz];
export const moreItems: NavItem[] = [library, chat, flashcards, planner, insights, ...accountItems];