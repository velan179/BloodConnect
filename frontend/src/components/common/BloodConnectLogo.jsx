export default function BloodConnectLogo({ size = 'md', lightText = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl bg-medical-red text-white shadow-sm`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M12 2.5C12 2.5 5.5 10.1 5.5 14.5C5.5 18.09 8.41 21 12 21C15.59 21 18.5 18.09 18.5 14.5C18.5 10.1 12 2.5 12 2.5Z"
            fill="currentColor"
          />
          <path
            d="M12 11.25V16.75M9.25 14H14.75"
            stroke="#D62828"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M12 11.25V16.75M9.25 14H14.75"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`${textSize} font-bold tracking-tight ${
            lightText ? 'text-white' : 'text-slate-900'
          }`}
        >
          Blood<span className={lightText ? 'text-red-200' : 'text-medical-red'}>Connect</span>
        </span>
      </div>
    </div>
  );
}
