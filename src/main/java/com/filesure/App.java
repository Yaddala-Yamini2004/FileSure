
package com.filesure;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

import java.io.InputStream;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;

public class App {

    public static void main(String[] args) throws IOException {

        int port = Integer.parseInt(
            System.getenv().getOrDefault("PORT", "8080")
        );

        HttpServer server = HttpServer.create(
            new InetSocketAddress("0.0.0.0", port), 0
        );

        // Company JSON API
        server.createContext("/api/company", exchange -> {

            if (!exchange.getRequestMethod().equals("GET")) {
                sendResponse(exchange, 405,
                    "Method Not Allowed", "text/plain");
                return;
            }

            try (InputStream input =
                App.class.getResourceAsStream(
                    "/company-filings.json")) {

                if (input == null) {
                    sendResponse(exchange, 404,
                        "Company data not found", "text/plain");
                    return;
                }

                String json = new String(
                    input.readAllBytes(),
                    StandardCharsets.UTF_8
                );

                sendResponse(exchange, 200, json,
                    "application/json; charset=UTF-8");

            } catch (Exception e) {
                e.printStackTrace();

                sendResponse(exchange, 500,
                    "Unable to load company data",
                    "text/plain");
            }
        });

        // Health check API
        server.createContext("/api/health", exchange -> {

            sendResponse(exchange, 200,
                "{\"status\":\"running\"}",
                "application/json");
        });

        // Frontend files
        server.createContext("/", exchange -> {

            String path = exchange.getRequestURI().getPath();

            if (path.equals("/")) {
                path = "/index.html";
            }

            if (path.contains("..")) {
                sendResponse(exchange, 400,
                    "Invalid path", "text/plain");
                return;
            }

            try (InputStream input =
                App.class.getResourceAsStream("/public" + path)) {

                if (input == null) {
                    sendResponse(exchange, 404,
                        "Page not found", "text/plain");
                    return;
                }

                String type = "text/plain";

                if (path.endsWith(".html")) {
                    type = "text/html; charset=UTF-8";
                } else if (path.endsWith(".css")) {
                    type = "text/css; charset=UTF-8";
                } else if (path.endsWith(".js")) {
                    type = "application/javascript; charset=UTF-8";
                }

                byte[] content = input.readAllBytes();

                exchange.getResponseHeaders().set(
                    "Content-Type", type
                );

                exchange.sendResponseHeaders(200, content.length);
                exchange.getResponseBody().write(content);
                exchange.close();

            } catch (Exception e) {
                e.printStackTrace();

                sendResponse(exchange, 500,
                    "Server error", "text/plain");
            }
        });

        server.setExecutor(Executors.newFixedThreadPool(10));
        server.start();

        System.out.println("FileSure server started!");
        System.out.println("Open http://localhost:" + port);
    }

    private static void sendResponse(
        HttpExchange exchange,
        int status,
        String response,
        String contentType
    ) throws IOException {

        byte[] data = response.getBytes(StandardCharsets.UTF_8);

        exchange.getResponseHeaders().set(
            "Content-Type", contentType
        );

        exchange.sendResponseHeaders(status, data.length);

        exchange.getResponseBody().write(data);
        exchange.close();
    }
}
