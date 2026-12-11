fn main() {
    // Bundled as a resource. CI and fresh clones build without the frontend,
    // so building the desktop app would fail without the directory.
    std::fs::create_dir_all("../../web/dist").expect("create web/dist");
    tauri_build::build()
}
