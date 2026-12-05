import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';
import { useStores } from '@stores/index';
import { LOCALES } from '@i18n/config';
import type { AppSettings } from '@/types';
import styles from '../SettingsPage.module.css';

type Props = {
  values: AppSettings;
  onChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
};

export const SettingsGeneralSection = observer(function SettingsGeneralSection({
  values,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const { updateStore } = useStores();

  return (
    <>
      <h2 className={styles.sectionTitle}>{t('settings.groups.general')}</h2>
      <div className={styles.field}>
        <span className={styles.label}>
          {t('update.currentVersion', { version: updateStore.currentVersion })}
        </span>
        <div className={styles.keyRow}>
          <button
            type="button"
            className={styles.browseBtn}
            disabled={
              updateStore.status === 'checking' ||
              updateStore.status === 'downloading'
            }
            onClick={() =>
              void (updateStore.status === 'available'
                ? updateStore.install()
                : updateStore.check())
            }
          >
            {updateStore.status === 'available'
              ? t('update.installVersion', { version: updateStore.version })
              : t('update.check')}
          </button>
          <span className={styles.hint}>
            {updateStore.status === 'checking' && t('update.checking')}
            {updateStore.status === 'upToDate' && t('update.upToDate')}
            {updateStore.status === 'error' &&
              `${t('update.error')}: ${updateStore.error ?? ''}`}
          </span>
        </div>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="settings-language">
          {t('settings.language')}
        </label>
        <select
          id="settings-language"
          className={styles.input}
          value={values.locale}
          onChange={(e) =>
            onChange('locale', e.target.value as AppSettings['locale'])
          }
        >
          {LOCALES.map((locale) => (
            <option key={locale.code} value={locale.code}>
              {locale.nativeLabel}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="settings-theme">
          {t('settings.theme')}
        </label>
        <select
          id="settings-theme"
          className={styles.input}
          value={values.theme}
          onChange={(e) =>
            onChange('theme', e.target.value as AppSettings['theme'])
          }
        >
          <option value="dark">{t('settings.themeDark')}</option>
          <option value="light">{t('settings.themeLight')}</option>
        </select>
      </div>
    </>
  );
});
