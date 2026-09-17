import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { Symbol, type SymbolName } from "@/components/design/Symbol";
import styles from "./PublicUI.module.css";

type ButtonTone = "dark" | "light" | "quiet" | "accent";
type ButtonSize = "compact" | "regular";

type PublicButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  tone?: ButtonTone;
  size?: ButtonSize;
  leadingIcon?: SymbolName;
  trailingIcon?: SymbolName;
};

export function PublicButton({ children, tone = "dark", size = "regular", leadingIcon, trailingIcon, type = "button", ...props }: PublicButtonProps) {
  return (
    <button {...props} type={type} className={styles.button} data-tone={tone} data-size={size}>
      {leadingIcon ? <Symbol name={leadingIcon} size={18} /> : null}
      <span>{children}</span>
      {trailingIcon ? <Symbol name={trailingIcon} size={18} /> : null}
    </button>
  );
}

type PublicButtonLinkProps = {
  href: string;
  children: ReactNode;
  tone?: ButtonTone;
  size?: ButtonSize;
  trailingIcon?: SymbolName;
};

export function PublicButtonLink({ href, children, tone = "dark", size = "regular", trailingIcon }: PublicButtonLinkProps) {
  return (
    <Link href={href} className={styles.button} data-tone={tone} data-size={size}>
      <span>{children}</span>
      {trailingIcon ? <Symbol name={trailingIcon} size={18} /> : null}
    </Link>
  );
}

type PublicFilterOption = { value: string; label: string };

type PublicFilterSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string;
  options: PublicFilterOption[];
  icon?: SymbolName;
};

export function PublicFilterSelect({ label, options, icon, ...props }: PublicFilterSelectProps) {
  return (
    <label className={styles.filterField}>
      <span className={styles.filterLabel}>{label}</span>
      <span className={styles.filterValueRow}>
        {icon ? <span className={styles.filterIconShell}><Symbol name={icon} size={17} /></span> : null}
        <select {...props} className={styles.filterSelect}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <Symbol name="chevronDown" size={16} className={styles.filterChevron} />
      </span>
    </label>
  );
}

type PublicChoiceButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: SymbolName;
  eyebrow: string;
  title: string;
  subtitle?: string;
  selected?: boolean;
};

export function PublicChoiceButton({ icon, eyebrow, title, subtitle, selected = false, type = "button", ...props }: PublicChoiceButtonProps) {
  return (
    <button {...props} type={type} className={styles.choiceButton} data-selected={selected ? "true" : "false"}>
      <span className={styles.choiceIcon}><Symbol name={icon} size={19} /></span>
      <span className={styles.choiceCopy}>
        <small>{eyebrow}</small>
        <strong>{title}</strong>
        {subtitle ? <span>{subtitle}</span> : null}
      </span>
      <Symbol name="chevronRight" size={17} className={styles.choiceChevron} />
    </button>
  );
}

export function PublicCountPill({ icon, children }: { icon: SymbolName; children: ReactNode }) {
  return <span className={styles.countPill}><Symbol name={icon} size={16} /><span>{children}</span></span>;
}

export function PublicListGroup({ children }: { children: ReactNode }) {
  return <div className={styles.listGroup}>{children}</div>;
}

type PublicListRowProps = {
  icon: SymbolName;
  title: string;
  subtitle?: string;
  interactive?: boolean;
  checked?: boolean;
  onClick?: () => void;
};

export function PublicListRow({ icon, title, subtitle, interactive = false, checked = false, onClick }: PublicListRowProps) {
  const content = (
    <>
      <span className={styles.listIcon}><Symbol name={icon} size={20} /></span>
      <span className={styles.listCopy}><strong>{title}</strong>{subtitle ? <small>{subtitle}</small> : null}</span>
      {checked ? <span className={styles.listCheck}><Symbol name="check" size={14} /></span> : interactive ? <Symbol name="chevronRight" size={16} className={styles.listChevron} /> : null}
    </>
  );

  if (interactive) {
    return <button type="button" className={styles.listRow} onClick={onClick}>{content}</button>;
  }
  return <div className={styles.listRow}>{content}</div>;
}


type PublicTextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string;
  hint?: string;
  leadingIcon?: SymbolName;
};

export function PublicTextField({ label, hint, leadingIcon, ...props }: PublicTextFieldProps) {
  return (
    <label className={styles.textField}>
      <span className={styles.textFieldTop}>
        <span>{label}</span>
        {hint ? <small>{hint}</small> : null}
      </span>
      <span className={styles.textFieldControl}>
        {leadingIcon ? <span className={styles.textFieldIconShell}><Symbol name={leadingIcon} size={18} className={styles.textFieldIcon} /></span> : null}
        <input {...props} />
      </span>
    </label>
  );
}
