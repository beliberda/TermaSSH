use std::collections::HashMap;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub schema_version: u32,
    pub theme: String,
    pub terminal_font_size: u16,
    pub terminal_font_family: String,
    pub default_ssh_port: u16,
    pub default_ftp_port: u16,
    #[serde(default)]
    pub default_editor_path: String,
    #[serde(default = "default_sidebar_width")]
    pub sidebar_width: u16,
    #[serde(default = "default_locale")]
    pub locale: String,
    #[serde(default = "default_file_conflict_policy")]
    pub default_file_conflict_policy: String,
    #[serde(default = "default_max_concurrent_transfers")]
    pub max_concurrent_transfers: u16,
    #[serde(default = "default_shortcuts")]
    pub shortcuts: HashMap<String, String>,
    #[serde(default)]
    pub transparency_enabled: bool,
    #[serde(default)]
    pub per_panel_opacity_enabled: bool,
    #[serde(default = "default_panel_opacity")]
    pub opacity: PanelOpacity,
    /// "never" | "untilReboot" | "duration"
    #[serde(default = "default_vault_remember_mode")]
    pub vault_remember_mode: String,
    #[serde(default = "default_vault_remember_hours")]
    pub vault_remember_hours: u32,
}

fn default_vault_remember_mode() -> String {
    "untilReboot".to_string()
}

fn default_vault_remember_hours() -> u32 {
    24
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PanelOpacity {
    #[serde(default = "default_opacity_value")]
    pub window: u8,
    #[serde(default = "default_opacity_value")]
    pub sidebar: u8,
    #[serde(default = "default_opacity_value")]
    pub panel: u8,
    #[serde(default = "default_opacity_value")]
    pub tab_bar: u8,
    #[serde(default = "default_opacity_value")]
    pub status_bar: u8,
}

fn default_opacity_value() -> u8 {
    85
}

fn default_panel_opacity() -> PanelOpacity {
    PanelOpacity {
        window: default_opacity_value(),
        sidebar: default_opacity_value(),
        panel: default_opacity_value(),
        tab_bar: default_opacity_value(),
        status_bar: default_opacity_value(),
    }
}

fn default_shortcuts() -> HashMap<String, String> {
    HashMap::from([
        ("connectSession".to_string(), "Ctrl+T".to_string()),
        ("reconnectTab".to_string(), "Ctrl+R".to_string()),
        ("closeTab".to_string(), "Ctrl+W".to_string()),
        ("toggleSidebarTab".to_string(), "Ctrl+B".to_string()),
        ("fileRefresh".to_string(), "F5".to_string()),
        ("fileRename".to_string(), "F2".to_string()),
        ("fileUpload".to_string(), "Ctrl+U".to_string()),
        ("fileDownload".to_string(), "Ctrl+D".to_string()),
        ("focusLocalPane".to_string(), "Ctrl+1".to_string()),
        ("focusRemotePane".to_string(), "Ctrl+2".to_string()),
        ("fileSelectAll".to_string(), "Ctrl+A".to_string()),
        ("toggleWorkspaceView".to_string(), "Ctrl+Shift+T".to_string()),
    ])
}

fn default_file_conflict_policy() -> String {
    "ask".to_string()
}

fn default_max_concurrent_transfers() -> u16 {
    3
}

fn default_sidebar_width() -> u16 {
    240
}

fn default_locale() -> String {
    "ru".to_string()
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            schema_version: 1,
            theme: "dark".to_string(),
            terminal_font_size: 14,
            terminal_font_family: "Consolas, \"Courier New\", monospace".to_string(),
            default_ssh_port: 22,
            default_ftp_port: 21,
            default_editor_path: String::new(),
            sidebar_width: default_sidebar_width(),
            locale: default_locale(),
            default_file_conflict_policy: default_file_conflict_policy(),
            max_concurrent_transfers: default_max_concurrent_transfers(),
            shortcuts: default_shortcuts(),
            transparency_enabled: false,
            per_panel_opacity_enabled: false,
            opacity: default_panel_opacity(),
            vault_remember_mode: default_vault_remember_mode(),
            vault_remember_hours: default_vault_remember_hours(),
        }
    }
}
