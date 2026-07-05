import { Icon } from "./Icon.jsx";

export function SocialIcons({ socials, onSocialClick }) {
  return (
    <nav aria-label="Social links" className="flex justify-center gap-3">
      {socials.map((social) => (
        <a
          key={social.id || social.label}
          href={social.url}
          onClick={(event) => onSocialClick?.(event, social.link || social)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className="glass-button grid h-12 w-12 place-items-center rounded-full text-text-muted transition duration-300 hover:-translate-y-1 hover:scale-105 hover:border-primary/30 hover:bg-white/[0.09] hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/60"
        >
          <Icon name={social.icon} className="h-5 w-5" />
        </a>
      ))}
    </nav>
  );
}
