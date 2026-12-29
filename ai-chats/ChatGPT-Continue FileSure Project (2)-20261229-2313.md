# Continue FileSure Project (2)

**User:** Anonymous  
**Created:** 12/29/2026 21:38:13  
**Updated:** 12/29/2026 21:59:30  
**Exported:** 12/29/2026 23:13:12  
**Link:** [https://chatgpt.com/g/g-p-6b33a76d70f88191ab56b12145f50bc7-filesure/c/6b33daec-d88c-83e8-9f0b-a3173c32a68c](https://chatgpt.com/g/g-p-6b33a76d70f88191ab56b12145f50bc7-filesure/c/6b33daec-d88c-83e8-9f0b-a3173c32a68c)  

## Response:
29/12/2026, 21:37:02 · gpt-6

Great\! Now `FinancialDataExtractor.java` is ready.

### Step 2: Update `DocumentUploadHandler.java`

Open\:

`src/main/java → com.filesure → DocumentUploadHandler.java`

Check whether it contains this import\:

```java
import java.util.Map;
```

And check whether the JSON upload response includes\:

```java
if (extension.equals(".json")) {
    Map<String, Object> financialData =
            FinancialDataExtractor.extractFinancialData(extractedText);

    response.put("financialData", financialData);
}
```

**Does your `DocumentUploadHandler.java` already contain this code?** Reply **yes** or **no**\.

## Prompt:
29/12/2026, 21:38:15

yes

## Response:
29/12/2026, 21:38:14 · gpt-6

Perfect\! The backend is ready to return the extracted financial data.

### Step 3: Restart FileSure

1. Stop the currently running Java application in Eclipse (red square **Terminate** button).
2. Open `App.java`\.
3. Right-click → **Run As → Java Application**\.
4. Wait until the console shows\:

```text
FileSure Server Started
Port: 8080
```

5. Open your local FileSure upload page.
6. Upload the same `filings.json` file again.

**Expected\:** The upload response should now include `financialData`, containing the company name, account filing count, revenue, profit, and profit margin.

Tell me when the upload is successful.

## Prompt:
29/12/2026, 21:39:53

**FileSure**

## Upload Financial Document

Upload your company's financial reports. FileSure will extract the document content for further financial analysis and verification.

**Company NameFinancial YearSelect Financial Document**

**Supported formats:**\
PDF (.pdf)\
JSON (.json)\
Excel (.xlsx)\
CSV (.csv)\
Word (.docx)\
Text (.txt)\
\
**Maximum file size:** 10 MB

**Upload Document**

[← Back to Dashboard](http://localhost:8080/)

## Response:
29/12/2026, 21:39:54 · gpt-6

Your upload page is opening correctly. However, I need to check whether the financial data is displayed after uploading.

### Step 4: Upload `filings.json` again

1. Enter the company name: `Tarangini Packaging Private Limited`\.
2. Select the financial year if required.
3. Choose `filings.json`\.
4. Click **Upload Document**\.

After uploading, check whether the result displays only the text preview or also financial data.

**Send me the upload result.** Next, we'll display the extracted revenue, profit, and profit margin in a financial analysis table on the page.

## Prompt:
29/12/2026, 21:40:16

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
29/12/2026, 21:40:17 · gpt-6

This is the beginning of your `filings.json` data. That's enough to confirm the structure.

You **don't need to paste the remaining JSON here**\. Please use the complete `filings.json` file on your computer for the upload.

### Next step

1. Return to `http://localhost:8080/document-upload.html`\.
2. Select the complete `filings.json` file.
3. Click **Upload Document**\.
4. Copy the result shown after uploading and send it here.

I want to verify that the response contains `financialData` before we update the page to display the financial analysis table.

## Prompt:
29/12/2026, 21:43:01

after uploading it is uploading only few

## Response:
29/12/2026, 21:43:02 · gpt-6

I understand. You mean FileSure is extracting or displaying only a few records from your JSON file instead of all the records.

Let's identify the issue.

There are two possibilities\:

1. **JSON file itself\:** The file may contain only a few records.
2. **Backend extraction\:** `FinancialDataExtractor.java` may be processing only the records with `"form": "Accounts"`\.

Important: Our current code intentionally extracts only `Accounts` filings for financial analysis. It skips `Incorporation`, `Annual return`, and `Share allotment` records.

For example, from your sample\:

- S1001 – Incorporation → skipped
- S1014 – Accounts → extracted
- S1015 – Annual return → skipped
- S1042 – Accounts → extracted

### One question

Which result are you seeing?

- **A\:** Only a few records appear in the text preview.
- **B\:** All JSON records appear in the preview, but only a few appear in financial analysis.
- **C\:** The upload stops before completing the entire file.

Tell me A, B, or C.

## Prompt:
29/12/2026, 21:47:48

B

## Response:
29/12/2026, 21:47:50 · gpt-6

Perfect\! That means your upload is working correctly. The issue is not with the JSON file.

**Why only a few records appear in financial analysis\:**

Our current `FinancialDataExtractor.java` contains this condition\:

```java
if (!filing.path("form").asText()
        .equalsIgnoreCase("Accounts")) {
    continue;
}
```

This intentionally skips all filings except `Accounts`\.

### What we should improve

FileSure should eventually extract and analyze **all filing types**, not just Accounts.

For example\:

| Filing type | Information to extract |
|--------|--------|
| Accounts | Revenue, profit, profit margin |
| Annual return | Shareholders |
| Incorporation | Company registration, directors, capital |
| Share allotment | Share allotment details |

Let's build this step by step.

**Next, we'll update `FinancialDataExtractor.java` to extract every filing type while keeping financial calculations for Accounts records.**

Do you want me to provide the complete updated Java code?

## Prompt:
29/12/2026, 21:48:19

next

## Response:
29/12/2026, 21:48:20 · gpt-6

### Step 5: Extract all filing types

Now we'll update `FinancialDataExtractor.java` so FileSure can extract\:

- Accounts
- Annual returns
- Incorporation
- Share allotment
- Any other filing types

Open `FinancialDataExtractor.java`, delete the existing code, and paste this complete replacement.

```java

package com.filesure;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class FinancialDataExtractor {

    private static final ObjectMapper mapper = new ObjectMapper();

    public static Map<String, Object> extractFinancialData(
            String jsonText) throws Exception {

        JsonNode root = mapper.readTree(jsonText);

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("companyName",
                root.path("company").asText("Unknown"));

        List<Map<String, Object>> allFilings = new ArrayList<>();
        List<Map<String, Object>> accounts = new ArrayList<>();

        JsonNode filings = root.path("filings");

        if (!filings.isArray()) {
            throw new IllegalArgumentException(
                    "Invalid JSON: filings must be an array");
        }

        for (JsonNode filing : filings) {

            String form = filing.path("form").asText("Unknown");

            Map<String, Object> record = new LinkedHashMap<>();

            record.put("filingId", filing.path("id").asText());
            record.put("form", form);
            record.put("filingDate", filing.path("filed").asText());
            record.put("financialYear",
                    filing.path("financial_year").isNull()
                            ? null
                            : filing.path("financial_year").asText());

            // Extract every field from the original filing.
            Map<String, Object> details = mapper.convertValue(
                    filing,
                    Map.class
            );

            record.put("details", details);

            allFilings.add(record);

            // Calculate financial values only for Accounts filings.
            if (form.equalsIgnoreCase("Accounts")) {

                String unit = filing.path("unit").asText("unknown");

                double revenue = filing.path("revenue").asDouble();
                double profit = filing.path("profit").asDouble();

                double multiplier = getMultiplier(unit);

                double revenueINR = revenue * multiplier;
                double profitINR = profit * multiplier;

                Double margin = null;

                if (revenueINR != 0) {
                    margin = (profitINR / revenueINR) * 100;
                }

                record.put("revenueINR", revenueINR);
                record.put("profitINR", profitINR);
                record.put("profitMargin", margin);

                accounts.add(record);
            }
        }

        result.put("totalFilings", allFilings.size());
        result.put("totalAccountFilings", accounts.size());

        result.put("allFilings", allFilings);
        result.put("accounts", accounts);

        return result;
    }

    private static double getMultiplier(String unit) {

        switch (unit.toLowerCase()) {

            case "rupees":
            case "rupee":
            case "inr":
            case "rs":
                return 1;

            case "lakhs":
            case "lakh":
                return 100000;

            case "crores":
            case "crore":
                return 10000000;

            default:
                throw new IllegalArgumentException(
                        "Unknown financial reporting unit: " + unit);
        }
    }
}
```

### What changed?

Previously, FileSure returned only Accounts records.

Now it returns\:

- `allFilings` - every filing and its original details.
- `accounts` - only financial records with calculated INR values.
- `totalFilings` - total number of filings.
- `totalAccountFilings` - number of Accounts filings.

### Your task

1. Save using `Ctrl + S`\.
2. Check for red errors in Eclipse.

**Tell me whether the file has any red errors.**

## Prompt:
29/12/2026, 21:50:29

yellow marks

## Response:
29/12/2026, 21:50:30 · gpt-6

That's okay\! (Usually harmless)

Yellow marks in Eclipse are generally **warnings**, not compilation errors.

In our new code, this line may produce an unchecked or raw-type warning\:

```java
Map<String, Object> details = mapper.convertValue(
        filing,
        Map.class
);
```

It should still work.

### Next step

1. Press `Ctrl + S`\.
2. Check that there are no red error marks.
3. Stop the currently running application.
4. Run `App.java` again.
5. Upload your complete `filings.json` file.

**Tell me when the upload is successful.**

## Prompt:
29/12/2026, 21:51:48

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
29/12/2026, 21:51:49 · gpt-6

You're pasting the JSON content again. That's okay, but you don't need to paste it into the chat.

Please upload the **complete `filings.json` file from your computer** using FileSure.

Remember, the code now extracts all filing types, not just Accounts.

After uploading, I need to see the result\:

- `totalFilings`
- `totalAccountFilings`
- `allFilings`
- `accounts`

**Did you upload the file and get a success message?**

## Prompt:
29/12/2026, 21:52:20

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
   "financial_year": null,
   "shares": 15000,
   "raised_inr": 4500000
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "29/10/2019",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1081",
   "form": "Accounts",
   "filed": "2019-10-29",
   "financial_year": "2018-19",
   "unit": "lakhs",
   "revenue": 214.7,
   "profit": 18.2
  },
  {
   "id": "S1102",
   "form": "Loan registered",
   "filed": "2020-01-20",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1129",
   "form": "Accounts",
   "filed": "2021-01-12",
   "financial_year": "2019-20",
   "unit": "lakhs",
   "revenue": 198.3,
   "profit": -22.6
  },
  {
   "id": "S1130",
   "form": "Director left",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Arvind Rao"
  },
  {
   "id": "S1131",
   "form": "Director joined",
   "filed": "2020-12-02",
   "financial_year": null,
   "name": "Farah Khan"
  },
  {
   "id": "S1166",
   "form": "Accounts",
   "filed": "2022-10-27",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 402.9,
   "profit": 31.5
  },
  {
   "id": "S1171",
   "form": "Accounts",
   "filed": "2022-12-15",
   "financial_year": "2021-22",
   "unit": "lakhs",
   "revenue": 412.9,
   "profit": 29.8,
   "note": "Revised"
  },
  {
   "id": "S1190",
   "form": "Loan repaid",
   "filed": "2019-06-30",
   "financial_year": null,
   "lender": "Sample Bank",
   "amount_inr": 12000000
  },
  {
   "id": "S1204",
   "form": "Accounts",
   "filed": "2023-10-29",
   "financial_year": "2022-23",
   "unit": "crores",
   "revenue": 6.38,
   "profit": 0.54
  },
  {
   "id": "S1205",
   "form": "Annual return",
   "filed": "2023-11-28",
   "financial_year": "2022-23",
   "shareholders": 5
  },
  {
   "id": "S1239",
   "form": "Accounts",
   "filed": "2024-10-30",
   "financial_year": "2023-24",
   "unit": "lakhs",
   "revenue": 8.91,
   "profit": 0.77
  },
  {
   "id": "S1266",
   "form": "Accounts",
   "filed": "2025-10-30",
   "financial_year": "2024-25",
   "unit": "lakhs",
   "revenue": 1124.6,
   "profit": 102.3
  }
 ]
}

## Response:
29/12/2026, 21:52:25 · gpt-6

> **Reviewing the JSON**
>
> I’m counting 19 records across 10 accounts, including one intentional duplicate ID and mixed date and currency formats. The current interface may only display the text preview, so I’m checking the API response separately.
>
> Worked for 4s

Excellent\! Now I have the complete JSON structure. We can verify FileSure against this dataset.

### Expected extraction results

# 19

**Total filings**

# 10

**Accounts filings**

| Filing type | Expected records |
|--------|--------|
| Accounts | 10 |
| Annual return | 3 |
| Incorporation | 1 |
| Share allotment | 1 |
| Loan registered | 1 |
| Loan repaid | 1 |
| Director left | 1 |
| Director joined | 1 |
| **Total** | **19** |

There is also a duplicate filing ID `S1081`, which FileSure should eventually flag as a data-quality issue rather than silently remove.

### Next step: Test the complete file

1. Save this complete JSON on your computer as `filings.json`\.
2. Open `http://localhost:8080/document-upload.html`\.
3. Upload that file again.

**Expected backend results\:**

- `totalFilings`\: 19
- `totalAccountFilings`\: 10
- `allFilings`\: 19 records
- `accounts`\: 10 records

One important point: your current upload page may still show only the text preview because we haven't updated its HTML to display the extracted financial data.

Tell me when the upload succeeds. Next, we'll build the financial analysis display.

## Prompt:
29/12/2026, 21:54:03

same as before

## Response:
29/12/2026, 21:54:04 · gpt-6

I understand. The upload result still looks exactly the same as before.

I found the likely reason: **your backend may be returning `financialData`, but your `document-upload.html` page is not displaying it.**

Let's fix the frontend.

### Step 6: Update `document-upload.html`

Before changing the code, I want to check your current HTML so we don't accidentally remove your working upload functionality.

Open\:

`src/main/resources/public/document-upload.html`

**Copy and paste the complete HTML code here.**

I'll update it to display\:

- Total filings: 19
- Accounts filings: 10
- Revenue and profit
- All filing records
- Duplicate filing warnings

We'll keep your existing upload feature working.

## Prompt:
29/12/2026, 21:54:31

\<!**DOCTYPE** html>

<**html** lang=*"en"*>

<**head**>

&#x20;   <**meta** charset=*"UTF-8"*>

&#x20;   <**meta** name=*"viewport"* content=*"width=device-width, initial-scale=1.0"*>

&#x20;   <**title**>FileSure - Upload Financial Document\</**title**>

&#x20;   <**style**>

&#x20;       \* {

&#x20;           box-sizing: *border-box*;

&#x20;           margin: *0*;

&#x20;           padding: *0*;

&#x20;           font-family: *Arial, sans-serif*;

&#x20;       }

&#x20;       body {

&#x20;           background: *#f4f7fb*;

&#x20;           color: *#1e293b*;

&#x20;           min-height: *100vh*;

&#x20;           padding: *30px 15px*;

&#x20;       }

&#x20;       .container {

&#x20;           max-width: *650px*;

&#x20;           margin: *40px auto*;

&#x20;           background: *white*;

&#x20;           padding: *35px*;

&#x20;           border-radius: *14px*;

&#x20;           box-shadow: *0 5px 25px rgba(0,0,0,0.08)*;

&#x20;       }

&#x20;       .logo {

&#x20;           color: *#176b52*;

&#x20;           font-size: *30px*;

&#x20;           font-weight: *bold*;

&#x20;           margin-bottom: *10px*;

&#x20;       }

&#x20;       h2 {

&#x20;           margin: *20px 0 10px*;

&#x20;       }

&#x20;       .description {

&#x20;           color: *#64748b*;

&#x20;           line-height: *1.6*;

&#x20;           margin-bottom: *25px*;

&#x20;       }

&#x20;       label {

&#x20;           display: *block*;

&#x20;           margin: *18px 0 8px*;

&#x20;           font-weight: *bold*;

&#x20;       }

&#x20;       input {

&#x20;           width: *100%*;

&#x20;           padding: *12px*;

&#x20;           border: *1px solid #cbd5e1*;

&#x20;           border-radius: *7px*;

&#x20;           font-size: *15px*;

&#x20;       }

&#x20;       input:focus {

&#x20;           outline: *none*;

&#x20;           border-color: *#176b52*;

&#x20;       }

&#x20;       .formats {

&#x20;           background: *#eff8f4*;

&#x20;           border: *1px solid #cce8dc*;

&#x20;           padding: *15px*;

&#x20;           border-radius: *8px*;

&#x20;           margin-top: *20px*;

&#x20;           line-height: *1.7*;

&#x20;           font-size: *14px*;

&#x20;       }

&#x20;       button {

&#x20;           width: *100%*;

&#x20;           padding: *14px*;

&#x20;           margin-top: *25px*;

&#x20;           background: *#176b52*;

&#x20;           color: *white*;

&#x20;           border: *none*;

&#x20;           border-radius: *7px*;

&#x20;           font-size: *16px*;

&#x20;           font-weight: *bold*;

&#x20;           cursor: *pointer*;

&#x20;       }

&#x20;       button:hover {

&#x20;           background: *#10533f*;

&#x20;       }

&#x20;       button:disabled {

&#x20;           background: *#94a3b8*;

&#x20;           cursor: *not-allowed*;

&#x20;       }

&#x20;       \#result {

&#x20;           margin-top: *25px*;

&#x20;           padding: *15px*;

&#x20;           border-radius: *8px*;

&#x20;           display: *none*;

&#x20;           line-height: *1.7*;

&#x20;           overflow-wrap: *anywhere*;

&#x20;       }

&#x20;       .success {

&#x20;           display: *block !important*;

&#x20;           background: *#ecfdf5*;

&#x20;           border: *1px solid #a7f3d0*;

&#x20;           color: *#065f46*;

&#x20;       }

&#x20;       .error {

&#x20;           display: *block !important*;

&#x20;           background: *#fef2f2*;

&#x20;           border: *1px solid #fecaca*;

&#x20;           color: *#991b1b*;

&#x20;       }

&#x20;       pre {

&#x20;           white-space: *pre-wrap*;

&#x20;           overflow-wrap: *anywhere*;

&#x20;           background: *#f8fafc*;

&#x20;           color: *#334155*;

&#x20;           padding: *12px*;

&#x20;           border-radius: *6px*;

&#x20;           margin-top: *10px*;

&#x20;           max-height: *250px*;

&#x20;           overflow-y: *auto*;

&#x20;       }

&#x20;       .back {

&#x20;           display: *block*;

&#x20;           text-align: *center*;

&#x20;           margin-top: *25px*;

&#x20;           color: *#176b52*;

&#x20;           text-decoration: *none*;

&#x20;       }

&#x20;       .back:hover {

&#x20;           text-decoration: *underline*;

&#x20;       }

&#x20;   \</**style**>

\</**head**>

<**body**>

<**div** class=*"container"*>

&#x20;   <**div** class=*"logo"*>FileSure\</**div**>

&#x20;   <**h2**>Upload Financial Document\</**h2**>

&#x20;   <**p** class=*"description"*>

&#x20;       Upload your company's financial reports.

&#x20;       FileSure will extract the document content

&#x20;       for further financial analysis and verification.

&#x20;   \</**p**>

&#x20;   <**form** id=*"uploadForm"*>

&#x20;       <**label** for=*"companyName"*>Company Name\</**label**>

&#x20;       <**input**

&#x20;           type=*"text"*

&#x20;           id=*"companyName"*

&#x20;           name=*"companyName"*

&#x20;           placeholder=*"Enter company name"*

&#x20;           required

&#x20;       \>

&#x20;       <**label** for=*"financialYear"*>Financial Year\</**label**>

&#x20;       <**input**

&#x20;           type=*"text"*

&#x20;           id=*"financialYear"*

&#x20;           name=*"financialYear"*

&#x20;           placeholder=*"Example: 2024-25"*

&#x20;           required

&#x20;       \>

&#x20;       <**label** for=*"file"*>Select Financial Document\</**label**>

&#x20;       <**input**

&#x20;           type=*"file"*

&#x20;           id=*"file"*

&#x20;           name=*"file"*

&#x20;           accept=*".pdf,.json,.xlsx,.csv,.docx,.txt"*

&#x20;           required

&#x20;       \>

&#x20;       <**div** class=*"formats"*>

&#x20;           <**strong**>Supported formats:\</**strong**><**br**>

&#x20;           PDF (.<u>pdf</u>)<**br**>

&#x20;           JSON (.<u>json</u>)<**br**>

&#x20;           Excel (.<u>xlsx</u>)<**br**>

&#x20;           CSV (.<u>csv</u>)<**br**>

&#x20;           Word (.<u>docx</u>)<**br**>

&#x20;           Text (.<u>txt</u>)<**br**><**br**>

&#x20;           <**strong**>Maximum file size:\</**strong**> 10 MB

&#x20;       \</**div**>

&#x20;       <**button** type=*"submit"* id=*"uploadButton"*>

&#x20;           Upload Document

&#x20;       \</**button**>

&#x20;   \</**form**>

&#x20;   <**div** id=*"result"*>\</**div**>

&#x20;   <**a** href=*"/"* class=*"back"*>← Back to <u>Dashboard</u>\</**a**>

\</**div**>

<**script**>

&#x20;   **const** uploadForm = document.getElementById("uploadForm");

&#x20;   **const** fileInput = document.getElementById("file");

&#x20;   **const** uploadButton = document.getElementById("uploadButton");

&#x20;   **const** result = document.getElementById("result");

&#x20;   **const** allowedExtensions = [

&#x20;       ".pdf", ".json", ".xlsx", ".csv", ".docx", ".txt"

&#x20;   ];

&#x20;   uploadForm.addEventListener("submit", async **function**(event) {

&#x20;       event.preventDefault();

&#x20;       result.style.display = "none";

&#x20;       result.className = "";

&#x20;       **const** file = fileInput.files[0];

&#x20;       **if** (!file) {

&#x20;           showError("Please select a financial document.");

&#x20;           **return**;

&#x20;       }

&#x20;       **const** extension = "." + file.name.split(".").pop().toLowerCase();

&#x20;       **if** (!allowedExtensions.includes(extension)) {

&#x20;           showError("Unsupported file format.");

&#x20;           **return**;

&#x20;       }

&#x20;       **if** (file.size > 10 \* 1024 \* 1024) {

&#x20;           showError("File size must not exceed 10 MB.");

&#x20;           **return**;

&#x20;       }

&#x20;       **const** formData = **new** FormData();

&#x20;       formData.append("companyName",

&#x20;           document.getElementById("companyName").value);

&#x20;       formData.append("financialYear",

&#x20;           document.getElementById("financialYear").value);

&#x20;       formData.append("file", file);

&#x20;       uploadButton.disabled = **true**;

&#x20;       uploadButton.textContent = "Uploading and processing...";

&#x20;       **try** {

&#x20;           **const** response = await fetch("/api/documents/upload", {

&#x20;               method: "POST",

&#x20;               body: formData

&#x20;           });

&#x20;           **const** data = await response.json();

&#x20;           **if** (!response.ok) {

&#x20;               **throw** **new** Error(data.error || "Upload failed.");

&#x20;           }

&#x20;           result.className = "success";

&#x20;           result.innerHTML = \`

&#x20;               \<h3>Document uploaded successfully!\</h3>

&#x20;               \<p>\<strong>File ID:\</strong>

&#x20;               ${escapeHTML(data.fileId || "")}\</p>

&#x20;               \<p>\<strong>File Name:\</strong>

&#x20;               ${escapeHTML(data.fileName || "")}\</p>

&#x20;               \<p>\<strong>Format:\</strong>

&#x20;               ${escapeHTML(data.format || "")}\</p>

&#x20;               \<p>\<strong>File Size:\</strong>

&#x20;               ${escapeHTML(String(data.fileSize || 0))} bytes\</p>

&#x20;               \<p>\<strong>Extracted Characters:\</strong>

&#x20;               ${escapeHTML(String(data.extractedCharacters || 0))}\</p>

&#x20;               \<h4>Extracted Text Preview\</h4>

&#x20;               \<pre>${escapeHTML(data.textPreview || "No text extracted.")}\</pre>

&#x20;           \`;

&#x20;       } **catch** (error) {

&#x20;           showError(error.message);

&#x20;       } **finally** {

&#x20;           uploadButton.disabled = **false**;

&#x20;           uploadButton.textContent = "Upload Document";

&#x20;       }

&#x20;   });

&#x20;   **function** showError(message) {

&#x20;       result.className = "error";

&#x20;       result.textContent = message;

&#x20;   }

&#x20;   **function** escapeHTML(value) {

&#x20;       **return** String(value).replace(/[&<>"']/g, function(character) {

&#x20;           **const** entities = {

&#x20;               "&": "\&amp;",

&#x20;               "<": "\&lt;",

&#x20;               ">": "\&gt;",

&#x20;               '"': "\&quot;",

&#x20;               "'": "\&#039;"

&#x20;           };

&#x20;           **return** entities[character];

&#x20;       });

&#x20;   }

\</**script**>

\</**body**>

\</**html**>

## Response:
29/12/2026, 21:54:32 · gpt-6

I found the issue. Your current HTML displays only file information and `textPreview`\. It does not display the `financialData` returned by Java.

Let's fix that without changing your existing upload functionality.

### Step 6: Replace `document-upload.html`

Open `src/main/resources/public/document-upload.html`\.

Delete the existing code and paste this complete updated version.

```html

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FileSure - Upload Financial Document</title>

    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
        }

        body {
            background: #f4f7fb;
            color: #1e293b;
            min-height: 100vh;
            padding: 30px 15px;
        }

        .container {
            max-width: 900px;
            margin: 40px auto;
            background: white;
            padding: 35px;
            border-radius: 14px;
            box-shadow: 0 5px 25px rgba(0,0,0,0.08);
        }

        .logo {
            color: #176b52;
            font-size: 30px;
            font-weight: bold;
        }

        h2 {
            margin: 20px 0 10px;
        }

        .description {
            color: #64748b;
            line-height: 1.6;
            margin-bottom: 25px;
        }

        label {
            display: block;
            margin: 18px 0 8px;
            font-weight: bold;
        }

        input {
            width: 100%;
            padding: 12px;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            font-size: 15px;
        }

        .formats {
            background: #eff8f4;
            border: 1px solid #cce8dc;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
            line-height: 1.7;
            font-size: 14px;
        }

        button {
            width: 100%;
            padding: 14px;
            margin-top: 25px;
            background: #176b52;
            color: white;
            border: none;
            border-radius: 7px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        button:disabled {
            background: #94a3b8;
            cursor: not-allowed;
        }

        #result {
            margin-top: 25px;
            padding: 15px;
            border-radius: 8px;
            display: none;
            line-height: 1.7;
            overflow-wrap: anywhere;
        }

        .success {
            display: block !important;
            background: #ecfdf5;
            border: 1px solid #a7f3d0;
            color: #065f46;
        }

        .error {
            display: block !important;
            background: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
        }

        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 12px;
            margin: 20px 0;
        }

        .stat {
            background: #eff8f4;
            border: 1px solid #cce8dc;
            padding: 16px;
            border-radius: 8px;
        }

        .stat strong {
            display: block;
            font-size: 24px;
            color: #176b52;
        }

        .table-wrapper {
            overflow-x: auto;
            margin-top: 15px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            min-width: 650px;
        }

        th, td {
            padding: 11px;
            border: 1px solid #e2e8f0;
            text-align: left;
        }

        th {
            background: #176b52;
            color: white;
        }

        tr:nth-child(even) {
            background: #f8fafc;
        }

        .section {
            margin-top: 30px;
        }

        pre {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            background: #f8fafc;
            color: #334155;
            padding: 12px;
            border-radius: 6px;
            margin-top: 10px;
            max-height: 250px;
            overflow-y: auto;
        }

        .back {
            display: block;
            text-align: center;
            margin-top: 25px;
            color: #176b52;
            text-decoration: none;
        }
    </style>
</head>

<body>

<div class="container">

    <div class="logo">FileSure</div>

    <h2>Upload Financial Document</h2>

    <p class="description">
        Upload your company's financial reports.
        FileSure extracts filing information and financial data
        for further analysis and verification.
    </p>

    <form id="uploadForm">

        <label for="companyName">Company Name</label>
        <input type="text" id="companyName"
               name="companyName"
               placeholder="Enter company name" required>

        <label for="financialYear">Financial Year</label>
        <input type="text" id="financialYear"
               name="financialYear"
               placeholder="Example: 2024-25" required>

        <label for="file">Select Financial Document</label>
        <input type="file" id="file" name="file"
               accept=".pdf,.json,.xlsx,.csv,.docx,.txt"
               required>

        <div class="formats">
            <strong>Supported formats:</strong><br>
            PDF, JSON, Excel, CSV, Word and Text<br><br>
            <strong>Maximum file size:</strong> 10 MB
        </div>

        <button type="submit" id="uploadButton">
            Upload Document
        </button>

    </form>

    <div id="result"></div>

    <a href="/" class="back">← Back to Dashboard</a>

</div>

<script>

const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("file");
const uploadButton = document.getElementById("uploadButton");
const result = document.getElementById("result");

const allowedExtensions = [
    ".pdf", ".json", ".xlsx", ".csv", ".docx", ".txt"
];

uploadForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    result.style.display = "none";
    result.className = "";

    const file = fileInput.files[0];

    if (!file) {
        showError("Please select a document.");
        return;
    }

    const extension = "." + file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        showError("Unsupported file format.");
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showError("File size must not exceed 10 MB.");
        return;
    }

    const formData = new FormData();

    formData.append("companyName",
        document.getElementById("companyName").value);

    formData.append("financialYear",
        document.getElementById("financialYear").value);

    formData.append("file", file);

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading and processing...";

    try {

        const response = await fetch("/api/documents/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Upload failed.");
        }

        result.className = "success";

        let html = `
            <h3>Document uploaded successfully!</h3>

            <p><strong>File ID:</strong> ${escapeHTML(data.fileId || "")}</p>
            <p><strong>File Name:</strong> ${escapeHTML(data.fileName || "")}</p>
            <p><strong>Format:</strong> ${escapeHTML(data.format || "")}</p>
            <p><strong>File Size:</strong> ${escapeHTML(data.fileSize || 0)} bytes</p>
            <p><strong>Extracted Characters:</strong>
                ${escapeHTML(data.extractedCharacters || 0)}</p>
        `;

        const financialData = data.financialData;

        if (financialData) {

            html += `
                <div class="section">
                    <h2>Financial Analysis</h2>

                    <h3>${escapeHTML(financialData.companyName || "Unknown Company")}</h3>

                    <div class="summary">

                        <div class="stat">
                            <strong>${escapeHTML(financialData.totalFilings ?? 0)}</strong>
                            Total Filings
                        </div>

                        <div class="stat">
                            <strong>${escapeHTML(financialData.totalAccountFilings ?? 0)}</strong>
                            Accounts Filings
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
                            <tbody>
            `;

            (financialData.accounts || []).forEach(account => {

                html += `
                    <tr>
                        <td>${escapeHTML(account.filingId || "")}</td>
                        <td>${escapeHTML(account.financialYear || "")}</td>
                        <td>${formatINR(account.revenueINR)}</td>
                        <td>${formatINR(account.profitINR)}</td>
                        <td>${account.profitMargin == null
                            ? "N/A"
                            : escapeHTML(Number(account.profitMargin).toFixed(2)) + "%"}</td>
                    </tr>
                `;
            });

            html += `
                            </tbody>
                        </table>
                    </div>

                    <h3 class="section">All Filing Records</h3>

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
                            <tbody>
            `;

            (financialData.allFilings || []).forEach(filing => {

                html += `
                    <tr>
                        <td>${escapeHTML(filing.filingId || "")}</td>
                        <td>${escapeHTML(filing.form || "")}</td>
                        <td>${escapeHTML(filing.filingDate || "")}</td>
                        <td>${escapeHTML(filing.financialYear || "N/A")}</td>
                        <td>${escapeHTML(JSON.stringify(filing.details || {}))}</td>
                    </tr>
                `;
            });

            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } else {
            html += `
                <p><strong>Financial analysis:</strong>
                No financialData was returned by the server.
                Please check the Java backend.</p>
            `;
        }

        html += `
            <div class="section">
                <h3>Extracted Text Preview</h3>
                <pre>${escapeHTML(data.textPreview || "No text extracted.")}</pre>
            </div>
        `;

        result.innerHTML = html;

    } catch (error) {

        showError(error.message);

    } finally {

        uploadButton.disabled = false;
        uploadButton.textContent = "Upload Document";

    }

});

function formatINR(value) {

    if (value == null || !Number.isFinite(Number(value))) {
        return "N/A";
    }

    return "₹" + Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function showError(message) {
    result.className = "error";
    result.textContent = message;
}

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });
}

</script>

</body>
</html>
```

### Step 7: Test it

1. Save the file using `Ctrl + S`\.
2. Restart `App.java`\.
3. Open `http://localhost:8080/document-upload.html`\.
4. Press `Ctrl + F5` to refresh.
5. Upload your complete `filings.json`\.

Expected result

- 19 total filings
- 10 Accounts filings
- Financial analysis table
- All filing records table
- Extracted text preview

**Important\:** If you see "No financialData was returned by the server", the issue is in the backend response, not this HTML. Send me that message and we'll fix the Java handler next.

## Prompt:
29/12/2026, 21:56:26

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

## Response:
29/12/2026, 21:56:30 · gpt-6

Excellent\! (Financial extraction successful)

FileSure is now correctly extracting all **10 Accounts records**, converting different reporting units into INR, and calculating profit margins.

### What FileSure has successfully detected

I can already identify four important data-quality issues in your sample dataset\:

| Issue | Finding |
|--------|--------|
| Duplicate filing | S1081 appears twice for FY 2018–19 |
| Missing financial year | No Accounts filing for FY 2020–21 |
| Unusual revenue change | Revenue drops from ₹6.38 crore to ₹8.91 lakh |
| Multiple accounts | FY 2021–22 has original and revised filings |

The FY 2023–24 revenue may have a reporting-unit inconsistency. FileSure should flag it for verification rather than assume the figure is correct.

### Next development: FileSure anomaly detection

Let's build an automated verification engine that detects\:

1. Duplicate filing IDs.
2. Missing financial years.
3. Unusual revenue changes.
4. Profit and loss abnormalities.
5. Conflicting or revised filings.
6. Inconsistent financial reporting units.

This will make FileSure more than a document uploader—it will become a financial document verification system.

**Next, we'll create `AnomalyDetectionService.java` in your Java project.**

## Prompt:
29/12/2026, 21:57:00

next

## Response:
29/12/2026, 21:57:01 · gpt-6

### Step 8: Create the anomaly detection service

Now we'll build the Java component that automatically identifies suspicious or inconsistent financial records.

**In Eclipse\:**

1. Open `src/main/java`\.
2. Right-click the `com.filesure` package.
3. Select **New → Class**\.
4. Class name: `AnomalyDetectionService`
5. Click **Finish**\.

Paste this complete code.

```java

package com.filesure;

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

        Set<String> filingIds = new HashSet<>();
        Set<String> financialYears = new HashSet<>();

        // 1. Detect duplicate filing IDs.
        for (Map<String, Object> filing : filings) {

            String id = String.valueOf(filing.get("filingId"));

            if (!filingIds.add(id)) {
                addAnomaly(anomalies,
                        "Duplicate Filing",
                        "HIGH",
                        "Duplicate filing ID detected: " + id);
            }
        }

        // 2. Collect available financial years.
        for (Map<String, Object> account : accounts) {

            Object year = account.get("financialYear");

            if (year != null && !year.toString().isBlank()) {
                financialYears.add(year.toString());
            }
        }

        // 3. Detect missing financial years.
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
                addAnomaly(anomalies,
                        "Missing Financial Year",
                        "MEDIUM",
                        "No Accounts filing found for FY " + year);
            }
        }

        // 4. Detect unusual revenue changes.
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

                    addAnomaly(anomalies,
                            "Unusual Revenue Change",
                            "HIGH",
                            "Revenue changed by "
                                    + String.format("%.2f", change)
                                    + "% between FY "
                                    + previous.get("financialYear")
                                    + " and FY "
                                    + current.get("financialYear"));
                }
            }
        }

        // 5. Detect losses.
        for (Map<String, Object> account : accounts) {

            double profit = toDouble(account.get("profitINR"));

            if (profit < 0) {

                addAnomaly(anomalies,
                        "Financial Loss",
                        "MEDIUM",
                        "Loss reported in FY "
                                + account.get("financialYear"));
            }
        }

        // 6. Detect multiple Accounts filings for the same year.
        Map<String, Integer> yearCounts = new HashMap<>();

        for (Map<String, Object> account : accounts) {

            String year = String.valueOf(account.get("financialYear"));

            yearCounts.put(year,
                    yearCounts.getOrDefault(year, 0) + 1);
        }

        for (Map.Entry<String, Integer> entry : yearCounts.entrySet()) {

            if (entry.getValue() > 1) {

                addAnomaly(anomalies,
                        "Multiple Accounts Filings",
                        "MEDIUM",
                        "Found " + entry.getValue()
                                + " Accounts filings for FY "
                                + entry.getKey()
                                + ". Verify whether these are revisions.");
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

### What this service detects

| Detection | Example in your dataset |
|--------|--------|
| Duplicate filing | S1081 |
| Missing year | 2020-21 |
| Revenue change | 2022-23 to 2023-24 |
| Financial loss | 2016-17 and 2019-20 |
| Multiple filings | 2018-19 and 2021-22 |

**Important\:** These are preliminary verification rules, not proof of fraud. The year sequence and revenue-change threshold are configurable assumptions. The service currently checks revenue changes in the order of the Accounts array, so later we'll improve it to sort by financial year and handle revised filings separately.

### Your task

Save the file using `Ctrl + S`\.

**Tell me whether you see any red errors or only yellow warnings.**

## Prompt:
29/12/2026, 21:57:44

no

## Response:
29/12/2026, 21:57:44 · gpt-6

Great\! `AnomalyDetectionService.java` is created successfully.

### Step 9: Connect anomaly detection to the upload API

Now we need to connect the anomaly detection service to `DocumentUploadHandler.java`\.

Open\:

`src/main/java → com.filesure → DocumentUploadHandler.java`

Find this existing code\:

```java
response.put("financialData", financialData);
```

Replace it with\:

```java
response.put("financialData", financialData);

List<Map<String, Object>> anomalies =
        AnomalyDetectionService.detectAnomalies(financialData);

response.put("anomalies", anomalies);
response.put("totalAnomalies", anomalies.size());
```

Also make sure these imports exist at the top\:

```java
import java.util.List;
import java.util.Map;
```

Save using `Ctrl + S`\.

**Tell me when this step is done.**

## Prompt:
29/12/2026, 21:59:14

full code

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



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)