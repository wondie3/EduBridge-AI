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
import type { MessageKey } from "@/lib/i18n/en";

export type NavItem = {
    href: string;
    label: string;
    short: string;
    labelKey: MessageKey;
    shortKey: MessageKey;
    icon: LucideIcon;
};

const home: NavItem = {
    href: "/dashboard",
    label: "Home",
    short: "Home",
    labelKey: "nav.home",
    shortKey: "tab.home",
    icon: House,
};
const library: NavItem = {
    href: "/library",
    label: "Library",
    short: "Library",
    labelKey: "nav.library",
    shortKey: "tab.library",
    icon: Library,
};
const notes: NavItem = {
    href: "/notes",
    label: "Smart Notes",
    short: "Notes",
    labelKey: "nav.notes",
    shortKey: "tab.notes",
    icon: FileText,
};
const tutor: NavItem = {
    href: "/tutor",
    label: "AI Tutor",
    short: "Tutor",
    labelKey: "nav.tutor",
    shortKey: "tab.tutor",
    icon: MessageCircle,
};
const chat: NavItem = {
    href: "/chat",
    label: "AI Chat",
    short: "Chat",
    labelKey: "nav.chat",
    shortKey: "tab.chat",
    icon: Bot,
};
const quiz: NavItem = {
    href: "/quiz",
    label: "Quizzes",
    short: "Quizzes",
    labelKey: "nav.quiz",
    shortKey: "tab.quiz",
    icon: ClipboardList,
};
const flashcards: NavItem = {
    href: "/flashcards",
    label: "Flashcards",
    short: "Cards",
    labelKey: "nav.flashcards",
    shortKey: "tab.flashcards",
    icon: Layers,
};
const planner: NavItem = {
    href: "/planner",
    label: "Planner",
    short: "Planner",
    labelKey: "nav.planner",
    shortKey: "tab.planner",
    icon: CalendarDays,
};
const insights: NavItem = {
    href: "/insights",
    label: "Insights",
    short: "Insights",
    labelKey: "nav.insights",
    shortKey: "tab.insights",
    icon: TrendingUp,
};
const profile: NavItem = {
    href: "/profile",
    label: "Profile",
    short: "Profile",
    labelKey: "nav.profile",
    shortKey: "tab.profile",
    icon: User,
};
const settings: NavItem = {
    href: "/settings",
    label: "Settings",
    short: "Settings",
    labelKey: "nav.settings",
    shortKey: "tab.settings",
    icon: Settings,
};
const subscription: NavItem = {
    href: "/subscription",
    label: "Subscription",
    short: "Plan",
    labelKey: "nav.subscription",
    shortKey: "tab.subscription",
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