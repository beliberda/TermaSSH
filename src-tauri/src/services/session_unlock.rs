//! Remembers the vault's derived key in the OS secret store so the master password
//! isn't requested on every app start. The entry is bound to the current OS boot
//! (a reboot invalidates it) and may carry an additional expiry time.

use std::time::{SystemTime, UNIX_EPOCH};

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::{Deserialize, Serialize};
use zeroize::Zeroize;

const SERVICE: &str = "TermaSSH";
const ACCOUNT: &str = "vault-session-key";
const KEY_LEN: usize = 32;
/// boot_time() is derived from "now - uptime", so it jitters between calls.
const BOOT_TOLERANCE_SECS: u64 = 120;

#[derive(Serialize, Deserialize)]
struct Stored {
    key: String,
    boot_time: u64,
    expires_at: Option<u64>,
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// None when the boot time can't be determined; the key is then never remembered/restored.
fn boot_time() -> Option<u64> {
    sysinfo::System::boot_time().ok()
}

fn entry() -> Result<keyring::Entry, String> {
    keyring::Entry::new(SERVICE, ACCOUNT).map_err(|e| e.to_string())
}

fn is_valid(stored: &Stored, now: u64, boot: u64) -> bool {
    if stored.boot_time.abs_diff(boot) > BOOT_TOLERANCE_SECS {
        return false;
    }
    stored.expires_at.map_or(true, |exp| now < exp)
}

pub fn remember(key: &[u8; KEY_LEN], ttl_secs: Option<u64>) -> Result<(), String> {
    let now = now_secs();
    let stored = Stored {
        key: STANDARD.encode(key),
        boot_time: boot_time().ok_or_else(|| "boot time unavailable".to_string())?,
        expires_at: ttl_secs.map(|t| now.saturating_add(t)),
    };
    let json = serde_json::to_string(&stored).map_err(|e| e.to_string())?;
    entry()?.set_password(&json).map_err(|e| e.to_string())
}

pub fn restore() -> Option<[u8; KEY_LEN]> {
    let entry = entry().ok()?;
    let json = entry.get_password().ok()?;
    let stored: Stored = match serde_json::from_str(&json) {
        Ok(s) => s,
        Err(_) => {
            forget();
            return None;
        }
    };
    if !boot_time().is_some_and(|boot| is_valid(&stored, now_secs(), boot)) {
        forget();
        return None;
    }
    let mut bytes = STANDARD.decode(&stored.key).ok()?;
    if bytes.len() != KEY_LEN {
        bytes.zeroize();
        forget();
        return None;
    }
    let mut key = [0u8; KEY_LEN];
    key.copy_from_slice(&bytes);
    bytes.zeroize();
    Some(key)
}

pub fn forget() {
    if let Ok(entry) = entry() {
        let _ = entry.delete_credential();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn stored(boot_time: u64, expires_at: Option<u64>) -> Stored {
        Stored {
            key: String::new(),
            boot_time,
            expires_at,
        }
    }

    #[test]
    fn valid_within_same_boot_without_expiry() {
        assert!(is_valid(&stored(1000, None), 5000, 1001));
    }

    #[test]
    fn rejected_after_reboot() {
        assert!(!is_valid(&stored(1000, None), 5000, 9000));
    }

    #[test]
    fn rejected_after_expiry() {
        assert!(!is_valid(&stored(1000, Some(4000)), 5000, 1000));
        assert!(is_valid(&stored(1000, Some(6000)), 5000, 1000));
    }
}
