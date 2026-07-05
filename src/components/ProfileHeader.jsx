import { Icon } from "./Icon.jsx";

export function ProfileHeader({ profile }) {
  return (
    <header className="flex w-full flex-col items-center text-center">
      <div className="group relative mb-6 rounded-full bg-gradient-to-tr from-primary via-primary-strong to-cyan p-1 shadow-glow">
        <span className="absolute inset-0 rounded-full bg-primary-strong/30 blur-2xl opacity-60 transition duration-500 group-hover:opacity-90" />
        <img
          className="relative h-28 w-28 rounded-full border-4 border-background object-cover transition duration-300 group-hover:scale-[1.03] sm:h-32 sm:w-32"
          src={profile.avatar}
          alt={`${profile.name} profile photo`}
          loading="eager"
          onError={(event) => {
            event.currentTarget.src = "/assets/lalit-profile.svg";
          }}
        />
        {profile.verified && (
          <span className="absolute bottom-2 right-1 grid h-8 w-8 place-items-center rounded-full bg-primary-strong text-white shadow-glow ring-4 ring-background">
            <Icon name="BadgeCheck" className="h-5 w-5" strokeWidth={2.6} />
          </span>
        )}
      </div>
      <div className="flex items-center justify-center gap-2">
        <h1 className="text-[2rem] font-bold leading-tight tracking-normal text-text-main sm:text-[2.25rem]">
          {profile.name}
        </h1>
      </div>
      <p className="mt-2 max-w-xs text-sm font-medium leading-6 text-text-muted sm:text-base">
        {profile.bio}
      </p>
    </header>
  );
}
