import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { AnchorPopup } from '@components/ui/AnchorPopup/AnchorPopup';
import { confirmStore } from '@/ui/confirm/confirmStore';
import styles from './ConfirmHost.module.css';

export const ConfirmHost = observer(function ConfirmHost() {
  const { t } = useTranslation();
  const current = confirmStore.current;
  if (!current) return null;

  return (
    <AnchorPopup
      anchor={current.anchor}
      onClose={() => confirmStore.settle(false)}
      className={styles.body}
    >
      <p className={styles.message}>{current.message}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => confirmStore.settle(false)}
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.danger}`}
          onClick={() => confirmStore.settle(true)}
          autoFocus
        >
          {current.confirmLabel ?? t('common.delete')}
        </button>
      </div>
    </AnchorPopup>
  );
});
