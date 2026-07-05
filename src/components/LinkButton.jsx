import { Icon } from "./Icon.jsx";

export function LinkButton({ link, onClick }) {
  const content = (
    <span className="grid w-full grid-cols-[2.5rem_1fr_2.5rem] items-center">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-primary transition duration-200 group-hover:bg-primary/15 group-hover:text-white">
        <Icon name={link.icon} className="h-5 w-5" />
      </span>
      <span className="px-3 text-center text-sm font-semibold leading-5 text-text-main">
        {link.title}
      </span>
      <span className="grid h-10 w-10 place-items-center justify-self-end text-text-muted transition duration-200 group-hover:translate-x-1 group-hover:text-primary">
        <Icon name="ChevronRight" className="h-5 w-5" />
      </span>
    </span>
  );

  if (link.featured) {
    return (
      <a
        href={link.url}
        onClick={onClick}
        target="_blank"
        rel="noreferrer"
        className="group rounded-[22px] bg-gradient-to-r from-primary-strong via-[#7f5df8] to-cyan p-[1.5px] shadow-soft-glow transition duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-primary/60"
      >
        <span className="block rounded-[20px] bg-surface/95 px-4 py-3.5">{content}</span>
      </a>
    );
  }

  return (
    <a
      href={link.url}
      onClick={onClick}
      target="_blank"
      rel="noreferrer"
      className="glass-button group rounded-[22px] px-4 py-3.5 transition duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:border-primary/35 hover:bg-white/[0.09] focus:outline-none focus:ring-2 focus:ring-primary/60 active:scale-[0.99]"
    >
      {content}
    </a>
  );
}
