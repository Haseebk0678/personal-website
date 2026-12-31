export function PlaneIcon({ ref }: { ref?: React.Ref<SVGSVGElement> }) {
	return (
		<svg ref={ref} viewBox="0 0 140 120" aria-hidden="true">
			<path fill="#f25332" d="M0 53L139 0 99 119 53 80 32 98 36 64Z" />
			<path fill="#992e18" d="M36 64L139 0 47 75 32 98Z" />
			<path fill="#ce3519" d="M32 98L47 75 53 80Z" />
		</svg>
	);
}
