// The springy "bounce and glow" effect. Each card sets its own glow colour with
// style={{ "--glow": "rgba(...)" }}.
//
// Mouse: the card lifts and glows while the pointer is over it.
// Touch: phones cannot hover, so the card pops and glows while it is pressed. A one-time pulse
// also plays when a card scrolls into view (see PulseOnView and globals.css).

// For the large study-tool panels.
export const SPRING_PANEL =
    "cursor-pointer transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
    "hover:[transform:translateY(-10px)_scale(1.02)] " +
    "hover:shadow-[0_0_0_1px_var(--glow),0_28px_60px_-14px_var(--glow),0_0_44px_-6px_var(--glow)] " +
    "active:[transform:translateY(-6px)_scale(1.025)] " +
    "active:shadow-[0_0_0_1px_var(--glow),0_28px_60px_-14px_var(--glow),0_0_44px_-6px_var(--glow)] " +
    "has-[a:focus-visible]:[transform:translateY(-6px)] " +
    "has-[a:focus-visible]:shadow-[0_0_0_1px_var(--glow),0_28px_60px_-14px_var(--glow),0_0_44px_-6px_var(--glow)] " +
    "has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-indigo-300 " +
    "motion-reduce:hover:transform-none! motion-reduce:active:transform-none! motion-reduce:has-[a:focus-visible]:transform-none!";

// For the smaller stat tiles (the card itself is the link).
export const SPRING_TILE =
    "cursor-pointer transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
    "hover:[transform:translateY(-6px)_scale(1.03)] " +
    "hover:shadow-[0_0_0_1px_var(--glow),0_18px_40px_-12px_var(--glow),0_0_30px_-6px_var(--glow)] " +
    "active:[transform:translateY(-4px)_scale(1.04)] " +
    "active:shadow-[0_0_0_1px_var(--glow),0_18px_40px_-12px_var(--glow),0_0_30px_-6px_var(--glow)] " +
    "focus-visible:[transform:translateY(-4px)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 " +
    "motion-reduce:hover:transform-none! motion-reduce:active:transform-none! motion-reduce:focus-visible:transform-none!";

// For the greeting banner, which is not a single link because it holds two buttons.
export const SPRING_BANNER =
    "transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
    "hover:[transform:translateY(-8px)_scale(1.015)] " +
    "hover:shadow-[0_0_0_1px_var(--glow),0_28px_60px_-14px_var(--glow),0_0_44px_-6px_var(--glow)] " +
    "active:[transform:translateY(-4px)_scale(1.01)] " +
    "active:shadow-[0_0_0_1px_var(--glow),0_28px_60px_-14px_var(--glow),0_0_44px_-6px_var(--glow)] " +
    "motion-reduce:hover:transform-none! motion-reduce:active:transform-none!";