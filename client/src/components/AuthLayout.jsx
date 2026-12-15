import styles from './AuthLayout.module.css';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.logo} aria-hidden="true">
            D
          </div>
          <span className={styles.brandName}>DevFlow</span>
        </div>

        {title && <h1 className={styles.title}>{title}</h1>}
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        {children}
      </div>
    </div>
  );
}
