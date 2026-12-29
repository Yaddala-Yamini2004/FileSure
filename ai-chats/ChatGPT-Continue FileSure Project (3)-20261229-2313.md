# Continue FileSure Project (3)

**User:** Anonymous  
**Created:** 12/29/2026 22:02:59  
**Updated:** 12/29/2026 22:15:17  
**Exported:** 12/29/2026 23:13:29  
**Link:** [https://chatgpt.com/g/g-p-6b33a76d70f88191ab56b12145f50bc7-filesure/c/6b33e0ba-0fe0-83e8-9ead-50d2f9a5c485](https://chatgpt.com/g/g-p-6b33a76d70f88191ab56b12145f50bc7-filesure/c/6b33e0ba-0fe0-83e8-9ead-50d2f9a5c485)  

## Response:
29/12/2026, 21:59:13 · gpt-6

Sure. Replace your existing **`DocumentUploadHandler.java`** with the complete code below.

One important note: this version assumes your project already has `DocumentTextExtractor` and `FinancialDataExtractor` classes, as we created earlier.

```java

package com.filesure;

import com.fasterxml.jackson.databind.ObjectMapper;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class DocumentUploadHandler implements HttpHandler {

    private static final ObjectMapper mapper = new ObjectMapper();

    private static final long MAX_FILE_SIZE =
            10 * 1024 * 1024;

    private static final Path UPLOAD_DIRECTORY =
            Path.of("uploads");

    @Override
    public void handle(HttpExchange exchange)
            throws IOException {

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "*");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Methods",
                "POST, OPTIONS");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Headers",
                "Content-Type");

        if ("OPTIONS".equalsIgnoreCase(
                exchange.getRequestMethod())) {

            exchange.sendResponseHeaders(204, -1);
            return;
        }

        if (!"POST".equalsIgnoreCase(
                exchange.getRequestMethod())) {

            sendError(exchange, 405,
                    "Only POST requests are allowed.");

            return;
        }

        try {
            String contentType = exchange.getRequestHeaders()
                    .getFirst("Content-Type");

            if (contentType == null
                    || !contentType.contains("multipart/form-data")) {

                sendError(exchange, 400,
                        "Please upload a file using multipart/form-data.");

                return;
            }

            String boundary = getBoundary(contentType);

            if (boundary == null) {
                sendError(exchange, 400,
                        "Multipart boundary is missing.");
                return;
            }

            byte[] requestBody =
                    readRequestBody(exchange.getRequestBody());

            if (requestBody.length > MAX_FILE_SIZE + 1024 * 100) {
                sendError(exchange, 413,
                        "Request is too large. Maximum file size is 10 MB.");
                return;
            }

            String body = new String(
                    requestBody,
                    StandardCharsets.ISO_8859_1);

            String[] parts = body.split(
                    "--" + java.util.regex.Pattern.quote(boundary));

            String originalFileName = null;
            byte[] fileBytes = null;

            for (String part : parts) {

                if (!part.contains("Content-Disposition")) {
                    continue;
                }

                int headerEnd = part.indexOf("\r\n\r\n");

                if (headerEnd == -1) {
                    continue;
                }

                String headers = part.substring(0, headerEnd);

                int fileNamePosition =
                        headers.indexOf("filename=\"");

                if (fileNamePosition == -1) {
                    continue;
                }

                int nameStart = fileNamePosition
                        + "filename=\"".length();

                int nameEnd = headers.indexOf("\"", nameStart);

                if (nameEnd == -1) {
                    continue;
                }

                originalFileName =
                        headers.substring(nameStart, nameEnd);

                String fileContent =
                        part.substring(headerEnd + 4);

                if (fileContent.endsWith("\r\n")) {
                    fileContent = fileContent.substring(
                            0, fileContent.length() - 2);
                }

                fileBytes = fileContent.getBytes(
                        StandardCharsets.ISO_8859_1);

                break;
            }

            if (originalFileName == null
                    || fileBytes == null
                    || fileBytes.length == 0) {

                sendError(exchange, 400,
                        "No file was selected.");

                return;
            }

            if (fileBytes.length > MAX_FILE_SIZE) {
                sendError(exchange, 413,
                        "File exceeds the 10 MB limit.");
                return;
            }

            String extension = getExtension(originalFileName);

            if (!isAllowedExtension(extension)) {
                sendError(exchange, 400,
                        "Unsupported format. Upload PDF, JSON, XLSX, CSV, DOCX or TXT.");
                return;
            }

            Files.createDirectories(UPLOAD_DIRECTORY);

            String fileId = UUID.randomUUID().toString();

            String savedFileName =
                    fileId + extension;

            Path savedPath =
                    UPLOAD_DIRECTORY.resolve(savedFileName);

            Files.write(savedPath, fileBytes);

            String extractedText =
                    DocumentTextExtractor.extractText(
                            savedPath.toString());

            Map<String, Object> response =
                    new HashMap<>();

            response.put("status", "success");
            response.put("message",
                    "Document uploaded successfully!");

            response.put("fileId", fileId);
            response.put("fileName", originalFileName);
            response.put("fileSize", fileBytes.length);
            response.put("format", extension);

            response.put("extractedCharacters",
                    extractedText.length());

            response.put("textPreview",
                    extractedText.length() > 1000
                            ? extractedText.substring(0, 1000)
                            : extractedText);

            // Extract financial information from JSON files.
            if (extension.equals(".json")) {

                Map<String, Object> financialData =
                        FinancialDataExtractor
                                .extractFinancialData(extractedText);

                response.put("financialData", financialData);

                // Detect possible filing and financial anomalies.
                List<Map<String, Object>> anomalies =
                        AnomalyDetectionService
                                .detectAnomalies(financialData);

                response.put("anomalies", anomalies);

                response.put("totalAnomalies",
                        anomalies.size());
            }

            sendJson(exchange, 200, response);

        } catch (Exception e) {

            e.printStackTrace();

            sendError(exchange, 500,
                    "Upload failed: " + e.getMessage());
        }
    }

    private byte[] readRequestBody(InputStream input)
            throws IOException {

        ByteArrayOutputStream output =
                new ByteArrayOutputStream();

        byte[] buffer = new byte[8192];

        int bytesRead;

        while ((bytesRead = input.read(buffer)) != -1) {

            output.write(buffer, 0, bytesRead);

            if (output.size() > MAX_FILE_SIZE + 1024 * 100) {
                throw new IOException(
                        "Request exceeds the maximum allowed size.");
            }
        }

        return output.toByteArray();
    }

    private String getBoundary(String contentType) {

        for (String parameter : contentType.split(";")) {

            parameter = parameter.trim();

            if (parameter.startsWith("boundary=")) {

                return parameter.substring(
                        "boundary=".length())
                        .replace("\"", "");
            }
        }

        return null;
    }

    private String getExtension(String fileName) {

        int dotPosition = fileName.lastIndexOf(".");

        if (dotPosition == -1) {
            return "";
        }

        return fileName.substring(dotPosition)
                .toLowerCase();
    }

    private boolean isAllowedExtension(String extension) {

        return extension.equals(".pdf")
                || extension.equals(".json")
                || extension.equals(".xlsx")
                || extension.equals(".csv")
                || extension.equals(".docx")
                || extension.equals(".txt");
    }

    private void sendJson(
            HttpExchange exchange,
            int statusCode,
            Map<String, Object> response)
            throws IOException {

        byte[] responseBytes =
                mapper.writeValueAsBytes(response);

        exchange.getResponseHeaders().set(
                "Content-Type",
                "application/json; charset=UTF-8");

        exchange.sendResponseHeaders(
                statusCode,
                responseBytes.length);

        try (OutputStream output =
                exchange.getResponseBody()) {

            output.write(responseBytes);
        }
    }

    private void sendError(
            HttpExchange exchange,
            int statusCode,
            String message)
            throws IOException {

        Map<String, Object> error =
                new HashMap<>();

        error.put("status", "error");
        error.put("message", message);

        sendJson(exchange, statusCode, error);
    }
}
```

### Now do this

1. Open `DocumentUploadHandler.java`\.
2. Select all existing code and replace it with the code above.
3. Press **Ctrl + S**\.
4. Check Eclipse for red errors.
5. Run the project and upload your `filings.json` again.

**Expected result\:** The response should now include `financialData`, `anomalies`, and `totalAnomalies`\.

Tell me whether it saves without red errors. We'll then display the anomaly results on the FileSure webpage.

## Prompt:
29/12/2026, 22:02:59

## Financial Analysis

### Tarangini Packaging Private Limited

**19**Total Filings

**10**Accounts Filings

### Accounts Summary

| Filing ID | Financial Year | Revenue (INR) | Profit (INR) | Profit Margin |
| :-------- | :------------- | :------------ | :----------- | :------------ |
| S1014     | 2016-17        | ₹18,40,000    | ₹-3,10,000   | -16.85%       |
| S1042     | 2017-18        | ₹96,40,000    | ₹4,10,000    | 4.25%         |
| S1081     | 2018-19        | ₹2,14,70,000  | ₹18,20,000   | 8.48%         |
| S1081     | 2018-19        | ₹2,14,70,000  | ₹18,20,000   | 8.48%         |
| S1129     | 2019-20        | ₹1,98,30,000  | ₹-22,60,000  | -11.40%       |
| S1166     | 2021-22        | ₹4,02,90,000  | ₹31,50,000   | 7.82%         |
| S1171     | 2021-22        | ₹4,12,90,000  | ₹29,80,000   | 7.22%         |
| S1204     | 2022-23        | ₹6,38,00,000  | ₹54,00,000   | 8.46%         |
| S1239     | 2023-24        | ₹8,91,000     | ₹77,000      | 8.64%         |
| S1266     | 2024-25        | ₹11,24,60,000 | ₹1,02,30,000 | 9.10%         |

### All Filing Records

| Filing ID | Filing Type     | Filing Date | Financial Year | Details                                                                                                                                        |
| :-------- | :-------------- | :---------- | :------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| S1001     | Incorporation   | 2016-07-11  | N/A            | {"id":"S1001","form":"Incorporation","filed":"2016-07-11","financial_year":null,"directors":["Meera Joshi","Arvind Rao"],"capital_inr":100000} |
| S1014     | Accounts        | 2017-10-28  | 2016-17        | {"id":"S1014","form":"Accounts","filed":"2017-10-28","financial_year":"2016-17","unit":"rupees","revenue":1840000,"profit":-310000}            |
| S1015     | Annual return   | 2017-11-26  | 2016-17        | {"id":"S1015","form":"Annual return","filed":"2017-11-26","financial_year":"2016-17","shareholders":2}                                         |
| S1042     | Accounts        | 2018-10-30  | 2017-18        | {"id":"S1042","form":"Accounts","filed":"2018-10-30","financial_year":"2017-18","unit":"lakhs","revenue":96.4,"profit":4.1}                    |
| S1043     | Annual return   | 2018-11-29  | 2017-18        | {"id":"S1043","form":"Annual return","filed":"2018-11-29","financial_year":"2017-18","shareholders":2}                                         |
| S1077     | Share allotment | 2019-02-15  | N/A            | {"id":"S1077","form":"Share allotment","filed":"2019-02-15","financial_year":null,"shares":15000,"raised_inr":4500000}                         |
| S1081     | Accounts        | 29/10/2019  | 2018-19        | {"id":"S1081","form":"Accounts","filed":"29/10/2019","financial_year":"2018-19","unit":"lakhs","revenue":214.7,"profit":18.2}                  |
| S1081     | Accounts        | 2019-10-29  | 2018-19        | {"id":"S1081","form":"Accounts","filed":"2019-10-29","financial_year":"2018-19","unit":"lakhs","revenue":214.7,"profit":18.2}                  |
| S1102     | Loan registered | 2020-01-20  | N/A            | {"id":"S1102","form":"Loan registered","filed":"2020-01-20","financial_year":null,"lender":"Sample Bank","amount_inr":12000000}                |
| S1129     | Accounts        | 2021-01-12  | 2019-20        | {"id":"S1129","form":"Accounts","filed":"2021-01-12","financial_year":"2019-20","unit":"lakhs","revenue":198.3,"profit":-22.6}                 |
| S1130     | Director left   | 2020-12-02  | N/A            | {"id":"S1130","form":"Director left","filed":"2020-12-02","financial_year":null,"name":"Arvind Rao"}                                           |
| S1131     | Director joined | 2020-12-02  | N/A            | {"id":"S1131","form":"Director joined","filed":"2020-12-02","financial_year":null,"name":"Farah Khan"}                                         |
| S1166     | Accounts        | 2022-10-27  | 2021-22        | {"id":"S1166","form":"Accounts","filed":"2022-10-27","financial_year":"2021-22","unit":"lakhs","revenue":402.9,"profit":31.5}                  |
| S1171     | Accounts        | 2022-12-15  | 2021-22        | {"id":"S1171","form":"Accounts","filed":"2022-12-15","financial_year":"2021-22","unit":"lakhs","revenue":412.9,"profit":29.8,"note":"Revised"} |
| S1190     | Loan repaid     | 2019-06-30  | N/A            | {"id":"S1190","form":"Loan repaid","filed":"2019-06-30","financial_year":null,"lender":"Sample Bank","amount_inr":12000000}                    |
| S1204     | Accounts        | 2023-10-29  | 2022-23        | {"id":"S1204","form":"Accounts","filed":"2023-10-29","financial_year":"2022-23","unit":"crores","revenue":6.38,"profit":0.54}                  |
| S1205     | Annual return   | 2023-11-28  | 2022-23        | {"id":"S1205","form":"Annual return","filed":"2023-11-28","financial_year":"2022-23","shareholders":5}                                         |
| S1239     | Accounts        | 2024-10-30  | 2023-24        | {"id":"S1239","form":"Accounts","filed":"2024-10-30","financial_year":"2023-24","unit":"lakhs","revenue":8.91,"profit":0.77}                   |
| S1266     | Accounts        | 2025-10-30  | 2024-25        | {"id":"S1266","form":"Accounts","filed":"2025-10-30","financial_year":"2024-25","unit":"lakhs","revenue":1124.6,"                              |

## Response:
29/12/2026, 22:03:02 · gpt-6

Great\! Your **FileSure Financial Analysis is working successfully.**

The uploaded JSON is being processed correctly\:

- **Company\:** Tarangini Packaging Private Limited
- **Total filings\:** 19
- **Accounts filings\:** 10
- Revenue and profit are converted into INR.
- Profit margins are calculated.
- All filing records are displayed.

### Next step: Anomaly Detection

We have already created `AnomalyDetectionService.java` to identify\:

1. Duplicate filing IDs.
2. Missing financial years.
3. Unusual revenue changes.
4. Financial losses.
5. Multiple accounts filings for the same financial year.

**One question\:** After the All Filing Records table, can you see an **Anomaly Detection** section on your webpage, or is it missing?

Based on that, we'll connect the results to the frontend.

## Prompt:
29/12/2026, 22:04:41

{
 "note": "This company and every figure are made up.",
 "company": "Tarangini Packaging Private Limited",
 "filings": [
  {
   "id": "S1001",
   "form": "Incorporation",
   "filed": "2016-07-11",
   "financial_year": null,
   "directors": [
    "Meera Joshi",
    "Arvind Rao"
   ],
   "capital_inr": 100000
  },
  {
   "id": "S1014",
   "form": "Accounts",
   "filed": "2017-10-28",
   "financial_year": "2016-17",
   "unit": "rupees",
   "revenue": 1840000,
   "profit": -310000
  },
  {
   "id": "S1015",
   "form": "Annual return",
   "filed": "2017-11-26",
   "financial_year": "2016-17",
   "shareholders": 2
  },
  {
   "id": "S1042",
   "form": "Accounts",
   "filed": "2018-10-30",
   "financial_year": "2017-18",
   "unit": "lakhs",
   "revenue": 96.4,
   "profit": 4.1
  },
  {
   "id": "S1043",
   "form": "Annual return",
   "filed": "2018-11-29",
   "financial_year": "2017-18",
   "shareholders": 2
  },
  {
   "id": "S1077",
   "form": "Share allotment",
   "filed": "2019-02-15",

## Response:
29/12/2026, 22:04:41 · gpt-6

This is the beginning of your `filings.json` sample data. It is currently incomplete—it ends at the Share allotment record `S1077`\.

**What would you like to do with this JSON?**

- Validate and correct the JSON.
- Add more sample company filings.
- Test FileSure anomaly detection.
- Generate a complete JSON file with all 19 filing records.

## Prompt:
29/12/2026, 22:04:59

**One question:** After the All Filing Records table, can you see an **Anomaly Detection** section on your webpage, or is it missing?  no

## Response:
29/12/2026, 22:05:00 · gpt-6

Okay. The **Anomaly Detection section is missing** because we haven't added it to `document-upload.html` yet.

Your backend already has the anomaly detection logic. Now we need to display its results on the webpage.

### Step 1: Open your HTML file

In Eclipse, open\:

`src/main/resources/public/document-upload.html`

I can give you the complete updated HTML code, including\:

1. Financial Analysis
2. Accounts Summary
3. All Filing Records
4. **Anomaly Detection**
   
   - Duplicate filing IDs
   - Missing financial years
   - Unusual revenue changes
   - Financial losses
   - Multiple accounts filings
5. Severity labels (HIGH / MEDIUM)
6. Total anomalies count

**Do you want the full updated `document-upload.html` code?**

## Prompt:
29/12/2026, 22:05:22

yes

## Response:
29/12/2026, 22:05:22 · gpt-6

Replace your complete **`document-upload.html`** file with the code below.

This version displays Financial Analysis, Accounts Summary, All Filing Records, and the new Anomaly Detection section.

### Step 1: Open the file

`src/main/resources/public/document-upload.html`

Press `Ctrl + A`, delete the old code, and paste this complete code.

### Step 2: Complete HTML code

```html

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>FileSure - Document Analysis</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            padding: 30px;
            font-family: Arial, sans-serif;
            background: #f4f6fa;
            color: #202938;
        }

        .container {
            max-width: 1250px;
            margin: auto;
        }

        h1 {
            color: #182b49;
        }

        h2 {
            margin-top: 30px;
            color: #243b5a;
        }

        .card {
            background: white;
            padding: 22px;
            margin: 20px 0;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.06);
        }

        label {
            display: block;
            margin: 15px 0 6px;
            font-weight: bold;
        }

        input {
            width: 100%;
            padding: 11px;
            border: 1px solid #ccd3df;
            border-radius: 6px;
        }

        button {
            margin-top: 20px;
            padding: 12px 25px;
            background: #2457c5;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 15px;
        }

        button:hover {
            background: #173e91;
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }

        .stat-card {
            background: #eef3ff;
            padding: 20px;
            border-radius: 8px;
        }

        .stat-card h3 {
            margin: 0;
            font-size: 14px;
            color: #52627a;
        }

        .stat-card p {
            font-size: 25px;
            font-weight: bold;
            margin-bottom: 0;
            color: #194a9b;
        }

        .table-wrapper {
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            background: white;
            min-width: 650px;
        }

        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e3e7ee;
            vertical-align: top;
        }

        th {
            background: #edf2fa;
            color: #243b5a;
        }

        pre {
            white-space: pre-wrap;
            word-break: break-word;
            background: #f4f6fa;
            padding: 12px;
            border-radius: 6px;
            max-height: 300px;
            overflow: auto;
        }

        .anomaly-card {
            padding: 16px;
            border: 1px solid #e0e5ed;
            border-left: 5px solid #e0a020;
            border-radius: 8px;
            margin: 12px 0;
            background: #fff;
        }

        .anomaly-card.high {
            border-left-color: #dc3545;
        }

        .anomaly-card.medium {
            border-left-color: #e0a020;
        }

        .severity {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 12px;
            font-weight: bold;
        }

        .severity.high {
            background: #ffe4e4;
            color: #b42318;
        }

        .severity.medium {
            background: #fff0ce;
            color: #946200;
        }

        .success {
            color: #16834b;
            font-weight: bold;
        }

        .error {
            color: #c62828;
            font-weight: bold;
        }

        .hidden {
            display: none;
        }

        .muted {
            color: #667085;
        }

        @media (max-width: 600px) {
            body {
                padding: 12px;
            }
        }
    </style>
</head>

<body>

<div class="container">

    <h1>FileSure</h1>
    <p class="muted">
        AI-powered Company Filing and Financial Analysis
    </p>

    <!-- DOCUMENT UPLOAD -->

    <div class="card">

        <h2>Upload Company Documents</h2>

        <form id="uploadForm">

            <label for="companyName">Company Name</label>

            <input
                type="text"
                id="companyName"
                name="companyName"
                placeholder="Enter company name"
                required
            >

            <label for="financialYear">Financial Year</label>

            <input
                type="text"
                id="financialYear"
                name="financialYear"
                placeholder="Example: 2024-25"
            >

            <label for="document">Select Document</label>

            <input
                type="file"
                id="document"
                name="file"
                accept=".pdf,.json,.xlsx,.csv,.docx,.txt"
                required
            >

            <button type="submit" id="uploadButton">
                Upload and Analyze
            </button>

        </form>

        <p id="uploadMessage"></p>

    </div>

    <!-- RESULTS -->

    <div id="results" class="hidden">

        <!-- FILE INFORMATION -->

        <div class="card">

            <h2>Document Information</h2>

            <div id="fileInformation"></div>

        </div>

        <!-- FINANCIAL ANALYSIS -->

        <div class="card">

            <h2>Financial Analysis</h2>

            <h3 id="companyTitle"></h3>

            <div class="stats">

                <div class="stat-card">
                    <h3>Total Filings</h3>
                    <p id="totalFilings">0</p>
                </div>

                <div class="stat-card">
                    <h3>Accounts Filings</h3>
                    <p id="totalAccounts">0</p>
                </div>

            </div>

            <h3>Accounts Summary</h3>

            <div class="table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>Filing ID</th>
                            <th>Financial Year</th>
                            <th>Revenue (INR)</th>
                            <th>Profit (INR)</th>
                            <th>Profit Margin</th>
                        </tr>
                    </thead>

                    <tbody id="accountsTable"></tbody>

                </table>

            </div>

        </div>

        <!-- ALL FILINGS -->

        <div class="card">

            <h2>All Filing Records</h2>

            <div class="table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>Filing ID</th>
                            <th>Filing Type</th>
                            <th>Filing Date</th>
                            <th>Financial Year</th>
                            <th>Details</th>
                        </tr>
                    </thead>

                    <tbody id="filingsTable"></tbody>

                </table>

            </div>

        </div>

        <!-- ANOMALY DETECTION -->

        <div class="card">

            <h2>Anomaly Detection</h2>

            <div class="stats">

                <div class="stat-card">
                    <h3>Total Anomalies</h3>
                    <p id="totalAnomalies">0</p>
                </div>

                <div class="stat-card">
                    <h3>High Severity</h3>
                    <p id="highAnomalies">0</p>
                </div>

                <div class="stat-card">
                    <h3>Medium Severity</h3>
                    <p id="mediumAnomalies">0</p>
                </div>

            </div>

            <div id="anomalyList"></div>

        </div>

        <!-- EXTRACTED TEXT -->

        <div class="card">

            <h2>Extracted Document Text</h2>

            <pre id="textPreview"></pre>

        </div>

    </div>

</div>

<script>

    const uploadForm =
        document.getElementById("uploadForm");

    const uploadButton =
        document.getElementById("uploadButton");

    const uploadMessage =
        document.getElementById("uploadMessage");

    const results =
        document.getElementById("results");

    // Escape HTML to prevent unsafe document content
    // from being interpreted as webpage markup.

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Format INR currency.

    function formatINR(value) {

        return "₹" + Number(value || 0).toLocaleString(
            "en-IN",
            {
                maximumFractionDigits: 2
            }
        );
    }

    // Upload document.

    uploadForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const fileInput =
            document.getElementById("document");

        const file = fileInput.files[0];

        if (!file) {
            uploadMessage.innerHTML =
                '<span class="error">Please select a file.</span>';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            uploadMessage.innerHTML =
                '<span class="error">Maximum file size is 10 MB.</span>';
            return;
        }

        const formData = new FormData(uploadForm);

        uploadButton.disabled = true;
        uploadButton.textContent = "Uploading...";

        uploadMessage.textContent = "Please wait...";

        results.classList.add("hidden");

        try {

            const response = await fetch(
                "/api/documents/upload",
                {
                    method: "POST",
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok || data.status === "error") {
                throw new Error(
                    data.message || "Upload failed."
                );
            }

            uploadMessage.innerHTML =
                '<span class="success">' +
                escapeHTML(data.message) +
                '</span>';

            displayResults(data);

        } catch(error) {

            uploadMessage.innerHTML =
                '<span class="error">' +
                escapeHTML(error.message) +
                '</span>';

        } finally {

            uploadButton.disabled = false;
            uploadButton.textContent = "Upload and Analyze";

        }

    });

    // Display all results.

    function displayResults(data) {

        results.classList.remove("hidden");

        displayFileInformation(data);

        document.getElementById("textPreview").textContent =
            data.textPreview || "No text extracted.";

        if (data.financialData) {

            displayFinancialAnalysis(data.financialData);

            displayAnomalies(data);

        } else {

            document.getElementById("companyTitle").textContent =
                "Financial analysis is available for JSON filing documents.";

            document.getElementById("accountsTable").innerHTML = "";
            document.getElementById("filingsTable").innerHTML = "";

            document.getElementById("totalFilings").textContent = "0";
            document.getElementById("totalAccounts").textContent = "0";

            document.getElementById("totalAnomalies").textContent = "0";
            document.getElementById("highAnomalies").textContent = "0";
            document.getElementById("mediumAnomalies").textContent = "0";

            document.getElementById("anomalyList").textContent =
                "Anomaly detection is available for JSON filing documents.";
        }

    }

    // File information.

    function displayFileInformation(data) {

        document.getElementById("fileInformation").innerHTML = `

            <p><strong>File ID:</strong>
                ${escapeHTML(data.fileId)}</p>

            <p><strong>File Name:</strong>
                ${escapeHTML(data.fileName)}</p>

            <p><strong>Format:</strong>
                ${escapeHTML(data.format)}</p>

            <p><strong>File Size:</strong>
                ${escapeHTML(data.fileSize)} bytes</p>

            <p><strong>Extracted Characters:</strong>
                ${escapeHTML(data.extractedCharacters)}</p>

        `;

    }

    // Financial analysis.

    function displayFinancialAnalysis(financialData) {

        document.getElementById("companyTitle").textContent =
            financialData.companyName || "Unknown Company";

        document.getElementById("totalFilings").textContent =
            financialData.totalFilings ?? 0;

        document.getElementById("totalAccounts").textContent =
            financialData.totalAccountFilings ?? 0;

        // Accounts summary.

        const accountsTable =
            document.getElementById("accountsTable");

        accountsTable.innerHTML = "";

        const accounts = financialData.accounts || [];

        accounts.forEach(account => {

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>${escapeHTML(account.filingId)}</td>

                <td>${escapeHTML(account.financialYear)}</td>

                <td>${formatINR(account.revenueINR)}</td>

                <td>${formatINR(account.profitINR)}</td>

                <td>${Number(account.profitMargin || 0).toFixed(2)}%</td>

            `;

            accountsTable.appendChild(row);

        });

        // All filing records.

        const filingsTable =
            document.getElementById("filingsTable");

        filingsTable.innerHTML = "";

        const filings = financialData.allFilings || [];

        filings.forEach(filing => {

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>${escapeHTML(filing.filingId)}</td>

                <td>${escapeHTML(filing.form)}</td>

                <td>${escapeHTML(filing.filingDate)}</td>

                <td>${escapeHTML(filing.financialYear || "N/A")}</td>

                <td>
                    <pre>${escapeHTML(
                        JSON.stringify(filing.details, null, 2)
                    )}</pre>
                </td>

            `;

            filingsTable.appendChild(row);

        });

    }

    // Anomaly detection display.

    function displayAnomalies(data) {

        const anomalies = Array.isArray(data.anomalies)
            ? data.anomalies
            : [];

        const highCount = anomalies.filter(
            anomaly =>
                String(anomaly.severity).toUpperCase() === "HIGH"
        ).length;

        const mediumCount = anomalies.filter(
            anomaly =>
                String(anomaly.severity).toUpperCase() === "MEDIUM"
        ).length;

        document.getElementById("totalAnomalies").textContent =
            data.totalAnomalies ?? anomalies.length;

        document.getElementById("highAnomalies").textContent =
            highCount;

        document.getElementById("mediumAnomalies").textContent =
            mediumCount;

        const anomalyList =
            document.getElementById("anomalyList");

        anomalyList.innerHTML = "";

        if (anomalies.length === 0) {

            anomalyList.innerHTML = `
                <p class="success">
                    No anomalies detected.
                </p>
            `;

            return;
        }

        anomalies.forEach(anomaly => {

            const severity =
                String(anomaly.severity || "MEDIUM").toUpperCase();

            const severityClass =
                severity.toLowerCase() === "high"
                    ? "high"
                    : "medium";

            const card =
                document.createElement("div");

            card.className =
                "anomaly-card " + severityClass;

            card.innerHTML = `

                <h3>${escapeHTML(anomaly.type)}</h3>

                <span class="severity ${severityClass}">
                    ${escapeHTML(severity)}
                </span>

                <p>${escapeHTML(anomaly.description)}</p>

            `;

            anomalyList.appendChild(card);

        });

    }

</script>

</body>
</html>
```

### Step 3: Test FileSure

1. Save using `Ctrl + S`\.
2. Restart your Java application.
3. Open `http://localhost:8080/document-upload.html`\.
4. Upload your complete `filings.json` again.
5. Scroll below **All Filing Records**\.

### Expected anomaly results

For your fictional sample company, the current detection logic should identify\:

- Duplicate filing ID: S1081.
- Missing financial year: 2020-21.
- Unusual revenue changes.
- Financial losses in FY 2016-17 and FY 2019-20.
- Multiple Accounts filings in FY 2018-19 and FY 2021-22.

These are review flags, not proof of fraud.

**Important\:** The current anomaly service does not yet detect the loan repayment chronology issue. We can add that as another detection rule later.

Tell me when the Anomaly Detection section appears on your webpage.

## Prompt:
29/12/2026, 22:07:35

yes

## Response:
29/12/2026, 22:07:36 · gpt-6

Excellent\! Your FileSure frontend now displays the **Anomaly Detection** section.

### Next step: Improve anomaly detection

Let's add three important checks to make FileSure more useful for company filing analysis\:

1. **Loan chronology check** – detect when a loan is repaid before it was registered.
2. **Financial unit inconsistency** – flag unusual changes between rupees, lakhs, and crores.
3. **Revised filing check** – identify revised accounts and compare them with earlier filings.

We'll update `AnomalyDetectionService.java` with complete code.

**Shall we proceed with these three checks?**

## Prompt:
29/12/2026, 22:08:13

yes

## Response:
29/12/2026, 22:08:14 · gpt-6

Great\! Let's upgrade FileSure's anomaly detection with three additional checks.

### Step 1: Open `AnomalyDetectionService.java`

Location\:

`src/main/java → com.filesure → AnomalyDetectionService.java`

Replace the entire existing code with this version.

### Complete code

```java

package com.filesure;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class AnomalyDetectionService {

    public static List<Map<String, Object>> detectAnomalies(
            Map<String, Object> financialData) {

        List<Map<String, Object>> anomalies = new ArrayList<>();

        List<Map<String, Object>> filings =
                (List<Map<String, Object>>) financialData.get("allFilings");

        List<Map<String, Object>> accounts =
                (List<Map<String, Object>>) financialData.get("accounts");

        if (filings == null) {
            filings = new ArrayList<>();
        }

        if (accounts == null) {
            accounts = new ArrayList<>();
        }

        // 1. Duplicate filing IDs.

        Set<String> filingIds = new HashSet<>();

        for (Map<String, Object> filing : filings) {

            String id = String.valueOf(filing.get("filingId"));

            if (!filingIds.add(id)) {

                addAnomaly(
                        anomalies,
                        "Duplicate Filing",
                        "HIGH",
                        "Duplicate filing ID detected: " + id
                );
            }
        }

        // 2. Missing financial years.

        Set<String> financialYears = new HashSet<>();

        for (Map<String, Object> account : accounts) {

            Object year = account.get("financialYear");

            if (year != null && !year.toString().isBlank()) {
                financialYears.add(year.toString());
            }
        }

        String[] expectedYears = {
                "2016-17",
                "2017-18",
                "2018-19",
                "2019-20",
                "2020-21",
                "2021-22",
                "2022-23",
                "2023-24",
                "2024-25"
        };

        for (String year : expectedYears) {

            if (!financialYears.contains(year)) {

                addAnomaly(
                        anomalies,
                        "Missing Financial Year",
                        "MEDIUM",
                        "No Accounts filing found for FY " + year
                );
            }
        }

        // 3. Unusual revenue changes.

        for (int i = 1; i < accounts.size(); i++) {

            Map<String, Object> previous = accounts.get(i - 1);
            Map<String, Object> current = accounts.get(i);

            double previousRevenue =
                    toDouble(previous.get("revenueINR"));

            double currentRevenue =
                    toDouble(current.get("revenueINR"));

            if (previousRevenue > 0) {

                double change =
                        ((currentRevenue - previousRevenue)
                                / previousRevenue) * 100;

                if (Math.abs(change) > 50) {

                    addAnomaly(
                            anomalies,
                            "Unusual Revenue Change",
                            "HIGH",
                            "Revenue changed by "
                                    + String.format("%.2f", change)
                                    + "% between FY "
                                    + previous.get("financialYear")
                                    + " and FY "
                                    + current.get("financialYear")
                    );
                }
            }
        }

        // 4. Financial losses.

        for (Map<String, Object> account : accounts) {

            double profit =
                    toDouble(account.get("profitINR"));

            if (profit < 0) {

                addAnomaly(
                        anomalies,
                        "Financial Loss",
                        "MEDIUM",
                        "Loss reported in FY "
                                + account.get("financialYear")
                );
            }
        }

        // 5. Multiple Accounts filings in the same year.

        Map<String, Integer> yearCounts = new HashMap<>();

        for (Map<String, Object> account : accounts) {

            String year =
                    String.valueOf(account.get("financialYear"));

            yearCounts.put(
                    year,
                    yearCounts.getOrDefault(year, 0) + 1
            );
        }

        for (Map.Entry<String, Integer> entry :
                yearCounts.entrySet()) {

            if (entry.getValue() > 1) {

                addAnomaly(
                        anomalies,
                        "Multiple Accounts Filings",
                        "MEDIUM",
                        "Found " + entry.getValue()
                                + " Accounts filings for FY "
                                + entry.getKey()
                                + ". Verify whether these are revisions."
                );
            }
        }

        // 6. Loan chronology check.

        Map<String, LocalDate> loanRegistrations =
                new HashMap<>();

        for (Map<String, Object> filing : filings) {

            String form = String.valueOf(filing.get("form"));

            String lender = String.valueOf(filing.get("details") instanceof Map
                    ? ((Map<?, ?>) filing.get("details")).get("lender")
                    : "");

            String filingDate = String.valueOf(
                    filing.get("filingDate"));

            try {

                LocalDate date = LocalDate.parse(filingDate);

                if (form.equalsIgnoreCase("Loan registered")) {

                    loanRegistrations.put(lender, date);
                }

                if (form.equalsIgnoreCase("Loan repaid")) {

                    LocalDate registrationDate =
                            loanRegistrations.get(lender);

                    if (registrationDate == null
                            || date.isBefore(registrationDate)) {

                        addAnomaly(
                                anomalies,
                                "Loan Chronology Issue",
                                "HIGH",
                                "Loan repayment for " + lender
                                        + " is dated " + filingDate
                                        + ", before its registration date "
                                        + (registrationDate == null
                                        ? "could be verified."
                                        : registrationDate + ".")
                        );
                    }
                }

            } catch (DateTimeParseException ignored) {
                // Skip dates that cannot be parsed.
            }
        }

        // 7. Financial reporting unit consistency.

        Map<String, String> yearUnits = new HashMap<>();

        for (Map<String, Object> account : accounts) {

            String year = String.valueOf(
                    account.get("financialYear"));

            Object detailsObject = account.get("details");

            if (!(detailsObject instanceof Map)) {
                continue;
            }

            Map<?, ?> details = (Map<?, ?>) detailsObject;

            String unit = String.valueOf(details.get("unit"));

            if (yearUnits.containsKey(year)
                    && !yearUnits.get(year).equalsIgnoreCase(unit)) {

                addAnomaly(
                        anomalies,
                        "Financial Unit Inconsistency",
                        "MEDIUM",
                        "Different financial reporting units found "
                                + "for FY " + year + ": "
                                + yearUnits.get(year) + " and " + unit
                );

            } else {

                yearUnits.put(year, unit);
            }
        }

        // 8. Revised filing detection.

        for (Map<String, Object> account : accounts) {

            Object detailsObject = account.get("details");

            if (!(detailsObject instanceof Map)) {
                continue;
            }

            Map<?, ?> details = (Map<?, ?>) detailsObject;

            Object note = details.get("note");

            if (note != null
                    && note.toString().toLowerCase().contains("revised")) {

                addAnomaly(
                        anomalies,
                        "Revised Accounts Filing",
                        "MEDIUM",
                        "Revised Accounts filing detected: "
                                + account.get("filingId")
                                + " for FY "
                                + account.get("financialYear")
                );
            }
        }

        return anomalies;
    }

    private static double toDouble(Object value) {

        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }

        return 0;
    }

    private static void addAnomaly(
            List<Map<String, Object>> anomalies,
            String type,
            String severity,
            String description) {

        Map<String, Object> anomaly = new HashMap<>();

        anomaly.put("type", type);
        anomaly.put("severity", severity);
        anomaly.put("description", description);

        anomalies.add(anomaly);
    }
}
```

### Step 2: Save and test

1. Press `Ctrl + S`\.
2. Check for red errors in Eclipse.
3. Restart your Java application.
4. Upload `filings.json` again.
5. Check the Anomaly Detection section.

### Expected new findings

| New check | Expected result |
|--------|--------|
| Loan chronology | S1190 repayment predates S1102 registration |
| Financial units | No same-year unit mismatch in current data |
| Revised filing | S1171 identified as revised |

**Important\:** The loan chronology check assumes ISO dates (`yyyy-MM-dd`\) and currently compares the first registration date for each lender. It is a preliminary check, not a complete loan-by-loan reconciliation. The existing revenue comparison also still needs improvement to handle revised and duplicate accounts correctly.

Tell me whether the Java file saves without red errors.

## Prompt:
29/12/2026, 22:09:36

yes

## Response:
29/12/2026, 22:09:37 · gpt-6

Excellent\! Your FileSure anomaly detection now includes the three additional checks.

### Next step: Add AI-powered risk scoring

Let's make FileSure more intelligent by calculating a risk score based on detected anomalies.

The system will display\:

- **Risk Score\:** 0–100
- **Risk Level\:** Low, Medium, High, or Critical
- **High-risk findings\:** Important filing inconsistencies
- **Risk explanation\:** Why the company received that score

Example\:

**Tarangini Packaging Private Limited**

# 78/100

(High Risk)

Illustrative score only, not a calculated result.

We'll implement this using Java, then display it on your existing webpage.

**Next file\:** `RiskScoringService.java`

I'll provide the complete code in the next step.

## Prompt:
29/12/2026, 22:10:22

how much percent we finished our project

## Response:
29/12/2026, 22:10:24 · gpt-6

Based on the features we've implemented so far, **FileSure is approximately 60% complete** as a working prototype.

**Overall project progress**

# 60%

Estimated development progress, not a measured code-completion percentage.

### Completed features

(Working)

1. Java 21 Maven backend.
2. HTML, CSS and JavaScript frontend.
3. File upload functionality.
4. PDF, JSON, XLSX, CSV, DOCX and TXT text extraction.
5. JSON filing data extraction.
6. Financial analysis and INR conversion.
7. Accounts summary and filing records.
8. Anomaly detection.
9. Loan chronology checks.
10. Revised filing detection.
11. Render deployment.

### Remaining work

| Feature | Status |
|--------|--------|
| Risk scoring | Pending |
| AI-powered document analysis | Pending |
| Advanced financial analysis | Pending |
| Dashboard charts | Improvement needed |
| Database integration | Pending |
| User authentication | Pending |
| Document history | Pending |
| Security improvements | Pending |
| Testing and validation | Pending |

### My recommended development roadmap

1. **Risk scoring system**
   
   Calculate company risk based on detected anomalies.
2. **AI-powered analysis**
   
   Generate explanations and insights from company filings.
3. **Database integration**
   
   Store companies, uploaded documents, and analysis history.
4. **Professional dashboard**
   
   Add charts, financial trends, and risk indicators.
5. **Authentication and security**
   
   Add login, access control, and secure document handling.
6. **Final testing and deployment**
   
   Test different document formats and validate results.

**My suggestion\:** Let's complete FileSure as a proper portfolio and internship project, not just a basic file-upload application. Our next milestone should be the Risk Scoring System.

## Prompt:
29/12/2026, 22:10:58

next

## Response:
29/12/2026, 22:10:59 · gpt-6

Let's implement the **FileSure Risk Scoring System**\.

### Step 1: Create `RiskScoringService.java`

In Eclipse\:

1. Open `src/main/java`\.
2. Right-click `com.filesure`\.
3. Select **New → Class**\.
4. Class name: `RiskScoringService`
5. Click Finish.

### Step 2: Paste the complete code

```java

package com.filesure;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RiskScoringService {

    public static Map<String, Object> calculateRisk(
            List<Map<String, Object>> anomalies) {

        int riskScore = 0;

        int highCount = 0;
        int mediumCount = 0;
        int lowCount = 0;

        List<String> riskReasons = new ArrayList<>();

        if (anomalies == null) {
            anomalies = new ArrayList<>();
        }

        for (Map<String, Object> anomaly : anomalies) {

            String severity = String.valueOf(
                    anomaly.get("severity"));

            String type = String.valueOf(
                    anomaly.get("type"));

            String description = String.valueOf(
                    anomaly.get("description"));

            int points = 0;

            if (severity.equalsIgnoreCase("HIGH")) {

                points = 20;
                highCount++;

            } else if (severity.equalsIgnoreCase("MEDIUM")) {

                points = 10;
                mediumCount++;

            } else {

                points = 5;
                lowCount++;
            }

            riskScore += points;

            riskReasons.add(
                    type + ": " + description
                            + " (+" + points + " points)"
            );
        }

        // Keep the score between 0 and 100.

        riskScore = Math.min(riskScore, 100);

        // Determine risk level.

        String riskLevel;

        if (riskScore >= 75) {

            riskLevel = "CRITICAL";

        } else if (riskScore >= 50) {

            riskLevel = "HIGH";

        } else if (riskScore >= 25) {

            riskLevel = "MEDIUM";

        } else {

            riskLevel = "LOW";
        }

        Map<String, Object> result = new HashMap<>();

        result.put("riskScore", riskScore);
        result.put("riskLevel", riskLevel);

        result.put("highSeverityCount", highCount);
        result.put("mediumSeverityCount", mediumCount);
        result.put("lowSeverityCount", lowCount);

        result.put("totalAnomalies", anomalies.size());

        result.put("riskReasons", riskReasons);

        result.put("message",
                getRiskMessage(riskLevel));

        return result;
    }

    private static String getRiskMessage(String riskLevel) {

        switch (riskLevel) {

            case "CRITICAL":
                return "Critical risk detected. Immediate manual review is recommended.";

            case "HIGH":
                return "High risk detected. Important filing inconsistencies require review.";

            case "MEDIUM":
                return "Moderate risk detected. Review the identified anomalies.";

            default:
                return "Low risk detected. No major anomalies were identified.";
        }
    }
}
```

### Step 3: Save

Press `Ctrl + S`\.

Check Eclipse\:

- No red errors = good.
- Yellow warnings are generally not compilation errors.

**Important\:** This is a preliminary rule-based scoring model, not a validated financial risk rating. Each anomaly adds points, so repeated or related findings can increase the score. We'll refine the weighting later.

Next milestone

After this class is created, we'll connect it to `DocumentUploadHandler.java` so the backend returns the risk score together with the anomaly results.

**Tell me when the file is created and saved without red errors.**

## Prompt:
29/12/2026, 22:11:58

next

## Response:
29/12/2026, 22:11:59 · gpt-6

Next, we'll connect the **Risk Scoring System** to your FileSure backend.

### Step 4: Update `DocumentUploadHandler.java`

Open\:

`src/main/java → com.filesure → DocumentUploadHandler.java`

Find this existing code\:

```java
response.put("anomalies", anomalies);

response.put("totalAnomalies", anomalies.size());
```

Replace it with\:

```java
response.put("anomalies", anomalies);

response.put("totalAnomalies", anomalies.size());

// Calculate company risk score
Map<String, Object> riskResult =
        RiskScoringService.calculateRisk(anomalies);

response.put("riskAnalysis", riskResult);
```

### Step 5: Save and test

1. Press `Ctrl + S`\.
2. Check for red errors.
3. Restart your Java application.
4. Upload `filings.json` again.

Your backend response should now contain\:

- `riskScore`
- `riskLevel`
- `highSeverityCount`
- `mediumSeverityCount`
- `lowSeverityCount`
- `totalAnomalies`
- `riskReasons`
- `message`

**Expected response structure\:**

```json
{
  "riskAnalysis": {
    "riskScore": 75,
    "riskLevel": "CRITICAL",
    "totalAnomalies": 7,
    "message": "Critical risk detected."
  }
}
```

The numbers above are illustrative, not your actual calculated result.

Tell me when this step is working. Next, we'll display the Risk Score on your webpage.

## Prompt:
29/12/2026, 22:12:14

full

## Response:
29/12/2026, 22:12:15 · gpt-6

Sure. Here is the **complete updated `DocumentUploadHandler.java`** with\:

- Document upload
- Text extraction
- Financial data extraction
- Anomaly detection
- Risk scoring

Replace your entire existing file with this code.

```java

package com.filesure;

import com.fasterxml.jackson.databind.ObjectMapper;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class DocumentUploadHandler implements HttpHandler {

    private static final ObjectMapper mapper =
            new ObjectMapper();

    private static final long MAX_FILE_SIZE =
            10 * 1024 * 1024;

    private static final Path UPLOAD_DIRECTORY =
            Path.of("uploads");

    @Override
    public void handle(HttpExchange exchange)
            throws IOException {

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "*");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Methods",
                "POST, OPTIONS");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Headers",
                "Content-Type");

        if ("OPTIONS".equalsIgnoreCase(
                exchange.getRequestMethod())) {

            exchange.sendResponseHeaders(204, -1);
            return;
        }

        if (!"POST".equalsIgnoreCase(
                exchange.getRequestMethod())) {

            sendError(exchange, 405,
                    "Only POST requests are allowed.");

            return;
        }

        try {

            String contentType = exchange.getRequestHeaders()
                    .getFirst("Content-Type");

            if (contentType == null
                    || !contentType.contains("multipart/form-data")) {

                sendError(exchange, 400,
                        "Please upload a file using multipart/form-data.");

                return;
            }

            String boundary = getBoundary(contentType);

            if (boundary == null) {

                sendError(exchange, 400,
                        "Multipart boundary is missing.");

                return;
            }

            byte[] requestBody =
                    readRequestBody(exchange.getRequestBody());

            String body = new String(
                    requestBody,
                    StandardCharsets.ISO_8859_1);

            String[] parts = body.split(
                    "--" + java.util.regex.Pattern.quote(boundary));

            String originalFileName = null;
            byte[] fileBytes = null;

            for (String part : parts) {

                if (!part.contains("Content-Disposition")) {
                    continue;
                }

                int headerEnd = part.indexOf("\r\n\r\n");

                if (headerEnd == -1) {
                    continue;
                }

                String headers =
                        part.substring(0, headerEnd);

                int fileNamePosition =
                        headers.indexOf("filename=\"");

                if (fileNamePosition == -1) {
                    continue;
                }

                int nameStart =
                        fileNamePosition + "filename=\"".length();

                int nameEnd =
                        headers.indexOf("\"", nameStart);

                if (nameEnd == -1) {
                    continue;
                }

                originalFileName =
                        headers.substring(nameStart, nameEnd);

                String fileContent =
                        part.substring(headerEnd + 4);

                if (fileContent.endsWith("\r\n")) {

                    fileContent = fileContent.substring(
                            0, fileContent.length() - 2);
                }

                fileBytes = fileContent.getBytes(
                        StandardCharsets.ISO_8859_1);

                break;
            }

            if (originalFileName == null
                    || fileBytes == null
                    || fileBytes.length == 0) {

                sendError(exchange, 400,
                        "No file was selected.");

                return;
            }

            if (fileBytes.length > MAX_FILE_SIZE) {

                sendError(exchange, 413,
                        "File exceeds the 10 MB limit.");

                return;
            }

            String extension =
                    getExtension(originalFileName);

            if (!isAllowedExtension(extension)) {

                sendError(exchange, 400,
                        "Unsupported format. Upload PDF, JSON, XLSX, CSV, DOCX or TXT.");

                return;
            }

            Files.createDirectories(UPLOAD_DIRECTORY);

            String fileId =
                    UUID.randomUUID().toString();

            String savedFileName =
                    fileId + extension;

            Path savedPath =
                    UPLOAD_DIRECTORY.resolve(savedFileName);

            Files.write(savedPath, fileBytes);

            // Extract text from uploaded document.

            String extractedText =
                    DocumentTextExtractor.extractText(
                            savedPath.toString());

            Map<String, Object> response =
                    new HashMap<>();

            response.put("status", "success");

            response.put("message",
                    "Document uploaded successfully!");

            response.put("fileId", fileId);
            response.put("fileName", originalFileName);
            response.put("fileSize", fileBytes.length);
            response.put("format", extension);

            response.put("extractedCharacters",
                    extractedText.length());

            response.put("textPreview",
                    extractedText.length() > 1000
                            ? extractedText.substring(0, 1000)
                            : extractedText);

            // =====================================
            // FINANCIAL DATA EXTRACTION
            // =====================================

            if (extension.equals(".json")) {

                Map<String, Object> financialData =
                        FinancialDataExtractor
                                .extractFinancialData(extractedText);

                response.put(
                        "financialData",
                        financialData);

                // =====================================
                // ANOMALY DETECTION
                // =====================================

                List<Map<String, Object>> anomalies =
                        AnomalyDetectionService
                                .detectAnomalies(financialData);

                response.put(
                        "anomalies",
                        anomalies);

                response.put(
                        "totalAnomalies",
                        anomalies.size());

                // =====================================
                // RISK SCORING
                // =====================================

                Map<String, Object> riskResult =
                        RiskScoringService.calculateRisk(
                                anomalies);

                response.put(
                        "riskAnalysis",
                        riskResult);
            }

            sendJson(exchange, 200, response);

        } catch (Exception e) {

            e.printStackTrace();

            sendError(exchange, 500,
                    "Upload failed: " + e.getMessage());
        }
    }

    // Read uploaded request body.

    private byte[] readRequestBody(InputStream input)
            throws IOException {

        ByteArrayOutputStream output =
                new ByteArrayOutputStream();

        byte[] buffer = new byte[8192];

        int bytesRead;

        while ((bytesRead = input.read(buffer)) != -1) {

            output.write(buffer, 0, bytesRead);

            if (output.size() >
                    MAX_FILE_SIZE + 1024 * 100) {

                throw new IOException(
                        "Request exceeds maximum allowed size.");
            }
        }

        return output.toByteArray();
    }

    // Extract multipart boundary.

    private String getBoundary(String contentType) {

        for (String parameter : contentType.split(";")) {

            parameter = parameter.trim();

            if (parameter.startsWith("boundary=")) {

                return parameter.substring(
                        "boundary=".length())
                        .replace("\"", "");
            }
        }

        return null;
    }

    // Extract file extension.

    private String getExtension(String fileName) {

        int dotPosition =
                fileName.lastIndexOf(".");

        if (dotPosition == -1) {
            return "";
        }

        return fileName.substring(dotPosition)
                .toLowerCase();
    }

    // Validate supported file formats.

    private boolean isAllowedExtension(String extension) {

        return extension.equals(".pdf")
                || extension.equals(".json")
                || extension.equals(".xlsx")
                || extension.equals(".csv")
                || extension.equals(".docx")
                || extension.equals(".txt");
    }

    // Send JSON response.

    private void sendJson(
            HttpExchange exchange,
            int statusCode,
            Map<String, Object> response)
            throws IOException {

        byte[] responseBytes =
                mapper.writeValueAsBytes(response);

        exchange.getResponseHeaders().set(
                "Content-Type",
                "application/json; charset=UTF-8");

        exchange.sendResponseHeaders(
                statusCode,
                responseBytes.length);

        try (OutputStream output =
                exchange.getResponseBody()) {

            output.write(responseBytes);
        }
    }

    // Send error response.

    private void sendError(
            HttpExchange exchange,
            int statusCode,
            String message)
            throws IOException {

        Map<String, Object> error =
                new HashMap<>();

        error.put("status", "error");
        error.put("message", message);

        sendJson(exchange, statusCode, error);
    }
}
```

### Step 2: Save and run

1. Press `Ctrl + S`\.
2. Check for red errors.
3. Restart your Java application.
4. Open your FileSure upload page.
5. Upload your complete `filings.json` again.

### Expected result

Your backend should now return three major sections\:

| Section | Purpose |
|--------|--------|
| `financialData` | Financial information |
| `anomalies` | Detected filing inconsistencies |
| `riskAnalysis` | Company risk score and explanation |

The risk score is a preliminary rule-based indicator, not a validated credit or fraud rating.

**Tell me whether the code saves without red errors.** Then we'll add the Risk Score card to your webpage.

## Prompt:
29/12/2026, 22:13:16

red marks

## Response:
29/12/2026, 22:13:16 · gpt-6

No problem. Let's fix the errors before moving forward.

### Step 1: Identify the red errors

In Eclipse\:

1. Open `DocumentUploadHandler.java`\.
2. Look for red underlines.
3. Open the **Problems** tab at the bottom.
4. Check the error descriptions.

### Step 2: Send me the errors

Please send a screenshot of\:

- The red-marked code in `DocumentUploadHandler.java`\.
- The Eclipse **Problems** tab showing the error messages.

**Don't delete or change any more code yet.**

I'll identify the exact problem and give you the corrected full code.

## Prompt:
29/12/2026, 22:14:04

&#x20;Map\<String, Object> riskResult =

&#x20;                       <u>RiskScoringService</u>.calculateRisk(

&#x20;                               anomalies);

## Response:
29/12/2026, 22:14:05 · gpt-6

The red mark is on `RiskScoringService`\. This usually means Eclipse cannot find the class or its method.

Let's check two things.

### Step 1: Check the Java file

In Eclipse, confirm that this file exists\:

`src/main/java/com/filesure/RiskScoringService.java`

Check that its first line is\:

```java
package com.filesure;
```

And the class declaration is\:

```java
public class RiskScoringService {
```

### Step 2: Check the method name

Inside that class, confirm this method exists\:

```java
public static Map<String, Object> calculateRisk(
        List<Map<String, Object>> anomalies) {
```

### Step 3: Refresh Eclipse

1. Save all files (`Ctrl + Shift + S`\).
2. Right-click your project.
3. Select **Maven → Update Project**\.
4. Click OK.

### Tell me one thing\:

Does `RiskScoringService.java` exist inside `com.filesure`?

If yes, send me its code or a screenshot of the file. I'll fix the exact issue.

## Prompt:
29/12/2026, 22:15:03

give  full

## Response:
29/12/2026, 22:15:04 · gpt-6

Replace your complete **`RiskScoringService.java`** file with the code below.

### Step 1: Open or create the file

In Eclipse\:

`src/main/java → com.filesure → RiskScoringService.java`

If it doesn't exist, right-click `com.filesure` → New → Class → enter `RiskScoringService`\.

### Step 2: Replace the complete code

```java

package com.filesure;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RiskScoringService {

    public static Map<String, Object> calculateRisk(
            List<Map<String, Object>> anomalies) {

        int riskScore = 0;

        int highCount = 0;
        int mediumCount = 0;
        int lowCount = 0;

        List<String> riskReasons = new ArrayList<>();

        if (anomalies == null) {
            anomalies = new ArrayList<>();
        }

        for (Map<String, Object> anomaly : anomalies) {

            String severity = String.valueOf(
                    anomaly.get("severity"));

            String type = String.valueOf(
                    anomaly.get("type"));

            String description = String.valueOf(
                    anomaly.get("description"));

            int points;

            if (severity.equalsIgnoreCase("HIGH")) {

                points = 20;
                highCount++;

            } else if (severity.equalsIgnoreCase("MEDIUM")) {

                points = 10;
                mediumCount++;

            } else {

                points = 5;
                lowCount++;
            }

            riskScore += points;

            riskReasons.add(
                    type + ": " + description
                    + " (+" + points + " points)"
            );
        }

        // Maximum risk score is 100
        riskScore = Math.min(riskScore, 100);

        String riskLevel;

        if (riskScore >= 75) {
            riskLevel = "CRITICAL";
        } else if (riskScore >= 50) {
            riskLevel = "HIGH";
        } else if (riskScore >= 25) {
            riskLevel = "MEDIUM";
        } else {
            riskLevel = "LOW";
        }

        Map<String, Object> result = new HashMap<>();

        result.put("riskScore", riskScore);
        result.put("riskLevel", riskLevel);

        result.put("highSeverityCount", highCount);
        result.put("mediumSeverityCount", mediumCount);
        result.put("lowSeverityCount", lowCount);

        result.put("totalAnomalies", anomalies.size());

        result.put("riskReasons", riskReasons);

        result.put("message", getRiskMessage(riskLevel));

        return result;
    }

    private static String getRiskMessage(String riskLevel) {

        switch (riskLevel) {

            case "CRITICAL":
                return "Critical risk detected. Immediate manual review is recommended.";

            case "HIGH":
                return "High risk detected. Important filing inconsistencies require review.";

            case "MEDIUM":
                return "Moderate risk detected. Review the identified anomalies.";

            default:
                return "Low risk detected. No major anomalies were identified.";
        }
    }
}
```

### Step 3: Save and update

1. Press `Ctrl + S`\.
2. Right-click your project.
3. Select **Maven → Update Project**\.
4. Click **OK**\.

### Step 4: Check the result

Go back to `DocumentUploadHandler.java`\.

This code should now work without a red mark if the class is saved in the correct package\:

```java
Map<String, Object> riskResult =
        RiskScoringService.calculateRisk(anomalies);
```

**Tell me when you finish this step.** We'll then test the risk analysis in FileSure.



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)