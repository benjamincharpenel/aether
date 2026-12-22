import css from './Notice.module.css';

interface NoticeProps {
  title: string;
  text: string;
  action?: string;
}

/** Full-screen message for situations that stop the experience. */
export function Notice({ title, text, action }: NoticeProps) {
  return (
    <div role="alert" className={css.notice}>
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <button type="button" onClick={() => window.location.reload()}>
          {action}
        </button>
      )}
    </div>
  );
}
