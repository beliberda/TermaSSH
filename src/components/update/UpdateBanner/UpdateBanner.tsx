import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { useEscapeClose } from '@hooks/useEscapeClose';
import { useStores } from '@stores/index';
import { formatBytes } from '@utils/formatBytes';
import styles from './UpdateBanner.module.css';

export const UpdateBanner = observer(function UpdateBanner() {
  const { t } = useTranslation();
  const { updateStore } = useStores();
  const busy =
    updateStore.status === 'downloading' || updateStore.status === 'installing';

  useEscapeClose(() => updateStore.dismiss(), updateStore.bannerVisible && !busy);

  if (!updateStore.bannerVisible) return null;

  return (
    <div className={styles.banner} role="status">
      <p className={styles.title}>
        {t('update.available', { version: updateStore.version })}
      </p>
      {busy ? (
        <>
          <p className={styles.text}>
            {updateStore.status === 'installing'
              ? t('update.installing')
              : updateStore.total > 0
                ? `${t('update.downloading')} ${formatBytes(updateStore.downloaded)} / ${formatBytes(updateStore.total)}`
                : t('update.downloading')}
          </p>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{ width: `${updateStore.progress}%` }}
            />
          </div>
        </>
      ) : (
        <>
          <p className={styles.text}>
            {t('update.current', { version: updateStore.currentVersion })}
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.btn}
              onClick={() => updateStore.dismiss()}
            >
              {t('update.later')}
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.primary}`}
              onClick={() => void updateStore.install()}
            >
              {t('update.install')}
            </button>
          </div>
        </>
      )}
    </div>
  );
});
