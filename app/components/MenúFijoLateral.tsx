import { useId } from "react";
import type { ReactNode } from "react";
import { NavLink } from "react-router";

import { menuLateralStyles } from "./menu-lateral.styles";
import type { DrawerSection } from "./Drawer";
import { Logo } from "./Logo";

type MenúFijoLateralProps = {
  title?: string;
  sections?: DrawerSection[];
  children?: ReactNode;
};

export function MenúFijoLateral({
  title = "Menú",
  sections,
  children,
}: MenúFijoLateralProps) {
  const titleId = useId();
  const styles = menuLateralStyles();

  // Se quito el titulo y se puso el logo en el header para otorgar navegabilidad
  //       <h2 id={titleId} className={styles.title}>
  //        {title}
  //      </h2>
  return (
    <aside className={styles.panel} aria-labelledby={titleId}>
      <header className={styles.header}>
          <Logo />

      </header>

      <div className={styles.body}>
        {sections && sections.length > 0 && (
          <nav aria-label="Secciones">
            <ul className={styles.list}>
              {sections.map((section) => (
                <li key={section.to}>
                  <NavLink to={section.to} className={styles.link}>
                    {section.icon}
                    <span>{section.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {children}
      </div>
    </aside>
  );
}
