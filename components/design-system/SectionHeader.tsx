import styles from "./IumrahUI.module.css";

type Props = {
  eyebrow?: string;
  title: string;
  body?: string;
};

export function SectionHeader({ eyebrow, title, body }: Props) {
  return (
    <header>
      {eyebrow ? <p className={styles.sectionEyebrow}>{eyebrow}</p> : null}
      <h2 className={styles.sectionTitle}>{title}</h2>
      {body ? <p className={styles.sectionBody}>{body}</p> : null}
    </header>
  );
}
