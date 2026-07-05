export function Footer({ footer }) {
  return (
    <footer className="pb-2 pt-3 text-center text-xs font-medium text-text-muted/70">
      {footer.copyright}
    </footer>
  );
}
