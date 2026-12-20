use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::TcpListener,
};

/// Local HTTP server that answers each request with `respond(request)`.
/// The request is lowercased.
async fn spawn_test_server(respond: impl Fn(&str) -> String + Send + 'static) -> String {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}/feed", listener.local_addr().unwrap());

    tokio::spawn(async move {
        loop {
            let (mut socket, _) = listener.accept().await.unwrap();
            let mut buffer = [0u8; 4096];
            let read = socket.read(&mut buffer).await.unwrap();
            let request = String::from_utf8_lossy(&buffer[..read]).to_ascii_lowercase();
            socket
                .write_all(respond(&request).as_bytes())
                .await
                .unwrap();
        }
    });

    url
}

/// Local server that answers 304 when the request carries
/// `If-None-Match: "v1"`, and otherwise 200 with that ETag.
pub(super) async fn spawn_etag_server() -> String {
    spawn_test_server(|request| {
        if request.contains("if-none-match: \"v1\"") {
            "HTTP/1.1 304 Not Modified\r\nconnection: close\r\n\r\n".to_string()
        } else {
            "HTTP/1.1 200 OK\r\netag: \"v1\"\r\ncontent-length: 4\r\nconnection: close\r\n\r\nbody"
                .to_string()
        }
    })
    .await
}

/// Local server that answers every request with a 302 to `target`.
pub(super) async fn spawn_redirect_server(target: String) -> String {
    spawn_test_server(move |_| {
        format!(
            "HTTP/1.1 302 Found\r\nlocation: {target}\r\ncontent-length: 0\r\nconnection: close\r\n\r\n"
        )
    })
    .await
}

/// Local server that answers 200 with the request's `x-api-key` value as the body,
/// or `none` when the header is missing.
pub(super) async fn spawn_api_key_echo_server() -> String {
    spawn_test_server(|request| {
        let api_key = request
            .lines()
            .find_map(|line| line.strip_prefix("x-api-key:"))
            .map(str::trim)
            .unwrap_or("none");
        format!(
            "HTTP/1.1 200 OK\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{api_key}",
            api_key.len()
        )
    })
    .await
}
