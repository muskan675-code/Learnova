package com.learnova.server;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

public class LearnovaServer {

    private static final String YOUTUBE_API_KEY =
            System.getenv("LEARNOVA_YOUTUBE_API_KEY");

    private static final HttpClient HTTP_CLIENT =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

    private static final Map<String, String> VIDEO_CACHE =
            new ConcurrentHashMap<>();

    public static void main(String[] args) throws IOException {

        Path projectFolder = Path.of(
                System.getProperty("user.dir")
        ).toAbsolutePath().normalize();

        HttpServer server = HttpServer.create(
                new InetSocketAddress("localhost", 5500), 0
        );

        // ==========================================
        // YOUTUBE VIDEO SEARCH API
        // ==========================================

        server.createContext("/api/videos/best", exchange -> {

            if (!exchange.getRequestMethod().equals("GET")) {
                sendJson(exchange, 405,
                        "{\"error\":\"Method not allowed\"}");
                return;
            }

            if (YOUTUBE_API_KEY == null
                    || YOUTUBE_API_KEY.isBlank()) {

                sendJson(exchange, 500,
                        "{\"error\":\"API key not configured\"}");
                return;
            }

            String query = exchange.getRequestURI().getQuery();

            if (query == null || !query.startsWith("q=")) {

                sendJson(exchange, 400,
                        "{\"error\":\"Search topic required\"}");
                return;
            }

            String topic = query.substring(2).trim();

            if (topic.isEmpty() || topic.length() > 200) {
                sendJson(exchange, 400,
                        "{\"error\":\"Invalid search topic\"}");
                return;
            }

            try {

                String videoId = VIDEO_CACHE.get(topic);

                if (videoId == null) {

                    String searchUrl =
                            "https://www.googleapis.com/youtube/v3/search"
                            + "?part=snippet"
                            + "&type=video"
                            + "&maxResults=10"
                            + "&order=viewCount"
                            + "&videoEmbeddable=true"
                            + "&videoSyndicated=true"
                            + "&regionCode=IN"
                            + "&q=" + URLEncoder.encode(
                                    topic + " tutorial",
                                    StandardCharsets.UTF_8)
                            + "&key=" + URLEncoder.encode(
                                    YOUTUBE_API_KEY,
                                    StandardCharsets.UTF_8);

                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(searchUrl))
                            .timeout(Duration.ofSeconds(20))
                            .GET()
                            .build();

                    HttpResponse<String> response =
                            HTTP_CLIENT.send(
                                    request,
                                    HttpResponse.BodyHandlers.ofString()
                            );

                    if (response.statusCode() != 200) {

                        sendJson(exchange, 502,
                                "{\"error\":\"YouTube API request failed\"}");

                        return;
                    }

                    Pattern pattern = Pattern.compile(
                            "\"videoId\"\\s*:\\s*\"([a-zA-Z0-9_-]{11})\""
                    );

                    Matcher matcher =
                            pattern.matcher(response.body());

                    if (matcher.find()) {

                        videoId = matcher.group(1);

                        VIDEO_CACHE.put(topic, videoId);

                    } else {

                        sendJson(exchange, 404,
                                "{\"error\":\"No video found\"}");

                        return;
                    }
                }

                String result =
                        "{\"type\":\"youtube\","
                        + "\"videoId\":\"" + videoId + "\","
                        + "\"url\":\"https://www.youtube.com/watch?v="
                        + videoId + "\"}";

                sendJson(exchange, 200, result);

            } catch (InterruptedException e) {

                Thread.currentThread().interrupt();

                sendJson(exchange, 503,
                        "{\"error\":\"Search interrupted\"}");

            } catch (Exception e) {
            	System.err.println("YouTube error: " + e.getClass().getName());
            	

                sendJson(exchange, 500,
                        "{\"error\":\"Unable to load video\"}");
            }
        });

        // ==========================================
        // WEBSITE FILE SERVER
        // ==========================================

        server.createContext("/", exchange -> {

            String requestedPath =
                    exchange.getRequestURI().getPath();

            if (requestedPath.equals("/")) {
                requestedPath = "/index.html";
            }

            Path file = projectFolder
                    .resolve(requestedPath.substring(1))
                    .normalize();

            String fileName =
                    file.getFileName().toString().toLowerCase();

            String contentType;

            if (fileName.endsWith(".html")) {
                contentType = "text/html; charset=UTF-8";

            } else if (fileName.endsWith(".css")) {
                contentType = "text/css; charset=UTF-8";

            } else if (fileName.endsWith(".js")) {
                contentType = "text/javascript; charset=UTF-8";

            } else if (fileName.endsWith(".mp4")) {
                contentType = "video/mp4";

            } else if (fileName.endsWith(".png")) {
                contentType = "image/png";

            } else if (fileName.endsWith(".jpg")
                    || fileName.endsWith(".jpeg")) {
                contentType = "image/jpeg";

            } else if (fileName.endsWith(".svg")) {
                contentType = "image/svg+xml";

            } else if (fileName.endsWith(".webp")) {
                contentType = "image/webp";

            } else {
                contentType = null;
            }

            if (!file.startsWith(projectFolder)
                    || !Files.isRegularFile(file)
                    || contentType == null
                    || !file.toRealPath().startsWith(
                            projectFolder.toRealPath())) {

                byte[] message =
                        "404 - File Not Found"
                                .getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(404, message.length);

                try (OutputStream output =
                             exchange.getResponseBody()) {

                    output.write(message);
                }

                return;
            }

            exchange.getResponseHeaders().set(
                    "Content-Type", contentType
            );

            exchange.sendResponseHeaders(
                    200, Files.size(file)
            );

            try (OutputStream output =
                         exchange.getResponseBody()) {

                Files.copy(file, output);
            }
        });

        server.start();

        System.out.println("==============================");
        System.out.println(" LEARNOVA SERVER STARTED!");
        System.out.println("==============================");

        System.out.println("Website:");
        System.out.println("http://localhost:5500/");

        System.out.println("YouTube API Key: "
                + (YOUTUBE_API_KEY != null
                && !YOUTUBE_API_KEY.isBlank()
                ? "Configured" : "Missing"));

        System.out.println("Keep Eclipse running!");
    }

    private static void sendJson(
            HttpExchange exchange,
            int status,
            String response) throws IOException {

        exchange.getResponseHeaders().set(
                "Content-Type",
                "application/json; charset=UTF-8"
        );

        byte[] data =
                response.getBytes(StandardCharsets.UTF_8);

        exchange.sendResponseHeaders(status, data.length);

        try (OutputStream output =
                     exchange.getResponseBody()) {

            output.write(data);
        }
    }
}