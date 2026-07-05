import { Icon } from "./Icon.jsx";

export function ProfileHeader({ profile }) {
  return (
    <header className="flex w-full flex-col items-center text-center">
      <div className="relative mb-5 rounded-full bg-gradient-to-tr from-primary via-primary-strong to-cyan p-1 shadow-soft-glow">
        <img
          className="h-28 w-28 rounded-full border-4 border-background object-cover sm:h-32 sm:w-32"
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
        <h1 className="text-[1.85rem] font-bold leading-tight tracking-normal text-text-main sm:text-[2.1rem]">
          {profile.name}
        </h1>
      </div>
      <p className="mt-2 max-w-xs text-sm font-medium leading-6 text-text-muted sm:text-base">
        {profile.bio}
      </p>
    </header>
  );
}
