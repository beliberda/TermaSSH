import { makeAutoObservable, runInAction } from 'mobx';
import { getVersion } from '@tauri-apps/api/app';
import { relaunch } from '@tauri-apps/plugin-process';
import { check, type Update } from '@tauri-apps/plugin-updater';

export type UpdateStatus =
  | 'idle'
  | 'checking'
  | 'upToDate'
  | 'available'
  | 'downloading'
  | 'installing'
  | 'error';

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
const STARTUP_DELAY_MS = 5000;

export class UpdateStore {
  status: UpdateStatus = 'idle';
  currentVersion = '';
  version: string | null = null;
  notes: string | null = null;
  downloaded = 0;
  total = 0;
  error: string | null = null;
  dismissed = false;

  private update: Update | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get progress(): number {
    return this.total > 0 ? Math.min(100, (this.downloaded / this.total) * 100) : 0;
  }

  get bannerVisible(): boolean {
    return (
      !this.dismissed &&
      (this.status === 'available' ||
        this.status === 'downloading' ||
        this.status === 'installing')
    );
  }

  /** Starts the background checks (skipped in dev builds). */
  start() {
    void getVersion()
      .then((v) => runInAction(() => (this.currentVersion = v)))
      .catch(() => {});
    if (import.meta.env.DEV || this.timer) return;
    setTimeout(() => void this.check(true), STARTUP_DELAY_MS);
    this.timer = setInterval(() => void this.check(true), CHECK_INTERVAL_MS);
  }

  dismiss() {
    this.dismissed = true;
  }

  async check(silent = false) {
    if (this.status === 'checking' || this.status === 'downloading') return;
    runInAction(() => {
      this.status = 'checking';
      this.error = null;
    });
    try {
      const update = await check();
      runInAction(() => {
        if (update) {
          this.update = update;
          this.version = update.version;
          this.notes = update.body ?? null;
          this.status = 'available';
          this.dismissed = false;
        } else {
          this.status = 'upToDate';
        }
      });
    } catch (e) {
      runInAction(() => {
        this.status = silent ? 'idle' : 'error';
        this.error = e instanceof Error ? e.message : String(e);
      });
    }
  }

  async install() {
    const update = this.update;
    if (!update || this.status === 'downloading') return;
    runInAction(() => {
      this.status = 'downloading';
      this.downloaded = 0;
      this.total = 0;
      this.error = null;
      this.dismissed = false;
    });
    try {
      await update.downloadAndInstall((event) => {
        runInAction(() => {
          if (event.event === 'Started') {
            this.total = event.data.contentLength ?? 0;
          } else if (event.event === 'Progress') {
            this.downloaded += event.data.chunkLength;
          } else if (event.event === 'Finished') {
            this.status = 'installing';
          }
        });
      });
      await relaunch();
    } catch (e) {
      runInAction(() => {
        this.status = 'error';
        this.error = e instanceof Error ? e.message : String(e);
      });
    }
  }
}
