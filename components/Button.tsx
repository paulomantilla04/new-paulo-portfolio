import { Special_Gothic_Expanded_One } from "next/font/google";

const specialGothicExpandedOne = Special_Gothic_Expanded_One({
    subsets: ["latin"],
    weight: ["400"],
    fallback: ["sans-serif"],
});

type ButtonProps = {
    icon: React.ReactNode;
    label?: string;
    href?: string;
    download?: string;
    src?: string;
    type?: "iconOnly" | "iconWithText";
    size?: "small" | "medium" | "large";
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export default function Button({
    icon,
    label,
    href,
    download,
    src,
    type = "iconWithText",
    size = "medium",
    onClick,
}: ButtonProps) {
    const isIconOnly = type === "iconOnly";
    const isDownload = Boolean(download && src);

    const anchorProps: React.AnchorHTMLAttributes<HTMLAnchorElement> = isDownload
        ? { href: src, download }
        : { href, target: "_blank", rel: "noopener noreferrer" };

    const sizeClasses = isIconOnly
        ? "aspect-square p-[1.2rem]"
        : "px-8 py-[1.2rem]";

    const textSizeClasses = size === "small" ? "text-[14px]" : size === "medium" ? "text-[16px]" : "text-[18px]";

    return (
        <a
            {...anchorProps}
            onClick={onClick}
            aria-label={isIconOnly ? label : undefined}
            className={`group relative inline-flex cursor-pointer items-center justify-center overflow-hidden 
                rounded-[20px] border-none bg-black text-white ${textSizeClasses} font-bold tracking-[0.05rem] 
                outline-none before:absolute before:left-[-8%] before:top-0 before:z-0 before:h-[110%] before:w-[120%] 
                before:skew-x-20 before:bg-brand before:transition-transform before:duration-400 
                before:ease-[cubic-bezier(0.3,1,0.8,1)] before:content-[''] before:-translate-x-full 
                hover:before:translate-x-0 active:before:translate-x-0 
                ${sizeClasses} ${specialGothicExpandedOne.className}`}
        >
            <span className="relative z-10 flex items-center gap-2 transition-colors duration-300 group-hover:text-brand-foreground group-active:text-brand-foreground">
                {icon}
                {!isIconOnly && label}
            </span>
        </a>
    );
}
