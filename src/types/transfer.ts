import { z } from 'zod';

export const transferProgressPayloadSchema = z.object({
  transferId: z.string(),
  connectionId: z.string(),
  fileName: z.string(),
  direction: z.enum(['upload', 'download']),
  bytesDone: z.number(),
  bytesTotal: z.number(),
  status: z.enum(['running', 'done', 'error', 'cancelled']),
});

export type TransferProgressPayload = z.infer<typeof transferProgressPayloadSchema>;

export type TransferDirection = 'upload' | 'download';
export type TransferStatus = 'queued' | 'running' | 'done' | 'error' | 'skipped' | 'cancelled';

export interface TransferTask {
  id: string;
  connectionId: string;
  fileName: string;
  direction: TransferDirection;
  localPath: string;
  remotePath: string;
  isDirectory: boolean;
  status: TransferStatus;
  bytesDone: number;
  bytesTotal: number;
  error?: string;
  /** Delete localPath once this task settles (e.g. it's a staged copy of a file dropped in from outside the app). */
  cleanupLocalAfter?: boolean;
  /** Target was already confirmed by the user (e.g. save dialog) - skip the conflict check. */
  overwrite?: boolean;
  /** Smoothed transfer speed, bytes per second (running tasks only). */
  speedBps?: number;
}

export interface FileConflictInfo {
  fileName: string;
  localPath: string;
  remotePath: string;
  localSize: number;
  remoteSize: number;
  localModifiedAt?: string;
  remoteModifiedAt?: string;
}
