import Link from "next/link";

export default function MetricCard({
    label,
    value,
    href,
    labelClassName,
    valueClassName,
}: {
    label: string;
    value: number;
    href?: string;
    labelClassName: string;
    valueClassName: string;
}) {
    const className =
        'block rounded-xl border border-teal-200/80 bg-white/85 p-5 shadow-2xs backdrop-blur-xs';
    const content = (
        <>
            <p
                className={`text-xs font-semibold uppercase tracking-wider ${labelClassName}`}
            >
                {label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${valueClassName}`}>{value}</p>
        </>
    );

    return href ? (
        <Link
            href={href}
            className={`${className} transition-colors hover:border-teal-400`}
        >
            {content}
        </Link>
    ) : (
        <div className={className}>{content}</div>
    );
}