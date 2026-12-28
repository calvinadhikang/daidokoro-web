const PATHS = {
    diagonal: 'M7 17 17 7M8 7h9v9',
    down: 'M12 5v14m-7-7 7 7 7-7',
};

export function ArrowIcon({
    direction = 'diagonal',
}: {
    direction?: keyof typeof PATHS;
}) {
    return (
        <svg
            className="ui-arrow"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
        >
            <path d={PATHS[direction]} />
        </svg>
    );
}
