
const API_URL = "/api/company";

let companyData = null;
let financialChart = null;

// Convert different financial units into INR lakhs
function convertToLakhs(value, unit) {
    if (value === undefined || value === null) return null;

    switch ((unit || "").toLowerCase()) {
        case "rupees":
            return value / 100000;

        case "lakhs":
            return value;

        case "crores":
            return value * 100;

        default:
            return null;
    }
}

// Format financial values
function formatLakhs(value) {
    if (value === null || value === undefined) return "N/A";

    return "₹" + value.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    }) + " L";
}

// Normalize filing dates
function parseDate(date) {
    if (!date) return null;

    const parts = date.includes("/")
        ? date.split("/")
        : date.split("-");

    if (parts.length !== 3) return null;

    let year, month, day;

    if (parts[0].length === 4) {
        [year, month, day] = parts;
    } else {
        [day, month, year] = parts;
    }

    const parsed = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (Number.isNaN(parsed.getTime())) return null;

    return parsed;
}

// Load company data from Java backend
async function loadCompanyData() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch company data");
        }

        companyData = await response.json();

        console.log("Company data loaded:", companyData);

        renderDashboard();

    } catch (error) {

        console.error(error);

        document.getElementById("companyName").textContent =
            "Unable to load company data";

        document.getElementById("insightsContainer").innerHTML =
            "<p>Could not connect to the Java backend. Please restart the server.</p>";
    }
}

// Main dashboard rendering
function renderDashboard() {

    document.getElementById("companyName").textContent =
        companyData.company;

    const filings = companyData.filings;

    document.getElementById("filings").textContent =
        filings.length;

    const financialData = processFinancialData(filings);

    renderKPI(financialData);
    renderFinancialChart(financialData);
    renderTimeline(filings);
    detectDataIssues(filings, financialData);
}

// Process financial records
function processFinancialData(filings) {

    const accounts = filings.filter(
        filing => filing.form === "Accounts"
    );

    const grouped = new Map();

    accounts.forEach(filing => {

        const revenue = convertToLakhs(
            filing.revenue, filing.unit
        );

        const profit = convertToLakhs(
            filing.profit, filing.unit
        );

        if (revenue === null || profit === null) return;

        const normalized = {
            ...filing,
            revenueLakhs: revenue,
            profitLakhs: profit,
            dateObject: parseDate(filing.filed)
        };

        const existing = grouped.get(filing.financial_year);

        // Keep the latest filed version for financial reporting.
        if (
            !existing ||
            normalized.dateObject > existing.dateObject
        ) {
            grouped.set(filing.financial_year, normalized);
        }
    });

    const years = [
        "2016-17",
        "2017-18",
        "2018-19",
        "2019-20",
        "2020-21",
        "2021-22",
        "2022-23",
        "2023-24",
        "2024-25"
    ];

    return years.map(year => {

        const record = grouped.get(year);

        return {
            year,
            revenue: record ? record.revenueLakhs : null,
            profit: record ? record.profitLakhs : null,
            filing: record || null
        };
    });
}

// Display KPI cards
function renderKPI(data) {

    const latest = [...data].reverse().find(
        item => item.revenue !== null
    );

    if (!latest) return;

    const margin =
        (latest.profit / latest.revenue) * 100;

    document.getElementById("revenue").textContent =
        formatLakhs(latest.revenue);

    document.getElementById("profit").textContent =
        formatLakhs(latest.profit);

    document.getElementById("margin").textContent =
        margin.toFixed(2) + "%";
}

// Draw financial charts
function renderFinancialChart(data) {

    const canvas = document.getElementById("financialChart");

    if (financialChart) {
        financialChart.destroy();
    }

    financialChart = new Chart(canvas, {

        type: "line",

        data: {

            labels: data.map(item => item.year),

            datasets: [

                {
                    label: "Revenue (₹ Lakhs)",
                    data: data.map(item => item.revenue),
                    borderColor: "#7357D9",
                    backgroundColor: "rgba(115,87,217,0.12)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: true,
                    spanGaps: false
                },

                {
                    label: "Profit (₹ Lakhs)",
                    data: data.map(item => item.profit),
                    borderColor: "#159B70",
                    backgroundColor: "rgba(21,155,112,0.08)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: false,
                    spanGaps: false
                }

            ]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    position: "bottom"
                }
            },

            scales: {

                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Amount in INR Lakhs"
                    }
                }

            }
        }
    });
}

// Display company timeline
function renderTimeline(filings) {

    const container =
        document.getElementById("timelineContainer");

    const sorted = [...filings].sort((a, b) => {

        return parseDate(b.filed) - parseDate(a.filed);

    });

    container.innerHTML = sorted.map(filing => {

        let description = "";

        switch (filing.form) {

            case "Incorporation":
                description =
                    "Company incorporated with capital of ₹" +
                    filing.capital_inr.toLocaleString("en-IN");
                break;

            case "Accounts":
                description =
                    "Financial year " + filing.financial_year +
                    " | Revenue: " +
                    formatLakhs(convertToLakhs(
                        filing.revenue, filing.unit
                    )) +
                    " | Profit: " +
                    formatLakhs(convertToLakhs(
                        filing.profit, filing.unit
                    ));

                if (filing.note === "Revised") {
                    description += " | Revised filing";
                }
                break;

            case "Annual return":
                description =
                    "Annual return filed. Shareholders: " +
                    filing.shareholders;
                break;

            case "Share allotment":
                description =
                    filing.shares + " shares allotted. Funds raised: ₹" +
                    filing.raised_inr.toLocaleString("en-IN");
                break;

            case "Loan registered":
            case "Loan repaid":
                description =
                    filing.form + ": ₹" +
                    filing.amount_inr.toLocaleString("en-IN") +
                    " | Lender: " + filing.lender;
                break;

            case "Director joined":
                description =
                    filing.name + " joined as director.";
                break;

            case "Director left":
                description =
                    filing.name + " left as director.";
                break;

            default:
                description = filing.form;
        }

        return `
            <div class="timeline-item">
                <h3>${escapeHTML(filing.form)}</h3>
                <p>
                    ${escapeHTML(filing.filed)} ·
                    Filing ID: ${escapeHTML(filing.id)}
                </p>
                <p>${escapeHTML(description)}</p>
            </div>
        `;

    }).join("");
}

// Prevent HTML injection in displayed filing information
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Detect data-quality issues
function detectDataIssues(filings, financialData) {

    const issues = [];

    // 1. Duplicate filing IDs
    const idGroups = new Map();

    filings.forEach(filing => {
        if (!idGroups.has(filing.id)) {
            idGroups.set(filing.id, []);
        }

        idGroups.get(filing.id).push(filing);
    });

    idGroups.forEach((records, id) => {

        if (records.length > 1) {

            const sameRecords = records.every(record =>
                JSON.stringify(record) ===
                JSON.stringify(records[0])
            );

            issues.push({
                title: "Duplicate filing ID: " + id,
                description: sameRecords
                    ? "The same filing appears more than once. Review duplicate records before counting unique filings."
                    : "Multiple records use the same filing ID but contain different information. Manual verification is required.",
                severity: "high"
            });
        }
    });

    // 2. Missing financial year
    financialData.forEach(item => {

        if (item.revenue === null) {

            issues.push({
                title: "Missing financial data: " + item.year,
                description:
                    "No valid accounts record was supplied for " +
                    item.year + ". This does not prove that the company failed to file.",
                severity: "medium"
            });
        }
    });

    // 3. Revenue changes
    for (let i = 1; i < financialData.length; i++) {

        const current = financialData[i];
        const previous = financialData[i - 1];

        if (
            current.revenue !== null &&
            previous.revenue !== null &&
            previous.revenue > 0
        ) {

            const change =
                ((current.revenue - previous.revenue) /
                previous.revenue) * 100;

            if (change < -50) {

                issues.push({
                    title: "Significant revenue decline: " +
                        current.year,

                    description:
                        "Revenue decreased by " +
                        Math.abs(change).toFixed(2) +
                        "% compared with the previous reported year. " +
                        "Check reporting units and underlying accounts.",

                    severity: "high"
                });
            }

            if (change > 100) {

                issues.push({
                    title: "Unusual revenue increase: " +
                        current.year,

                    description:
                        "Revenue increased by " +
                        change.toFixed(2) +
                        "%. Verify the reported figures and business context.",

                    severity: "medium"
                });
            }
        }
    }

    // 4. Revised accounts
    filings.filter(filing =>
        filing.form === "Accounts" &&
        filing.note === "Revised"
    ).forEach(filing => {

        issues.push({
            title: "Revised financial statement: " +
                filing.financial_year,

            description:
                "A revised accounts filing was submitted on " +
                filing.filed +
                ". The latest version is used for the dashboard while the original is retained.",

            severity: "medium"
        });
    });

    // 5. Date chronology check for loans
    const loan = filings.find(filing =>
        filing.form === "Loan registered"
    );

    const repayment = filings.find(filing =>
        filing.form === "Loan repaid"
    );

    if (
        loan && repayment &&
        parseDate(repayment.filed) < parseDate(loan.filed)
    ) {

        issues.push({
            title: "Loan chronology inconsistency",

            description:
                "Loan repayment is dated " + repayment.filed +
                ", before the loan registration dated " + loan.filed +
                ". Verify filing dates and event references.",

            severity: "high"
        });
    }

    // 6. Missing or inconsistent units
    const units = new Set(
        filings.filter(filing => filing.form === "Accounts")
            .map(filing => filing.unit)
            .filter(Boolean)
    );

    if (units.size > 1) {

        issues.push({
            title: "Multiple financial reporting units",

            description:
                "Accounts use different units: " +
                [...units].join(", ") +
                ". Values are converted into INR lakhs for comparison.",

            severity: "medium"
        });
    }

    // Render all findings
    const container =
        document.getElementById("insightsContainer");

    container.innerHTML = issues.map(issue => {

        return `
            <div class="insight-card ${issue.severity === "high" ? "high" : ""}">
                <h3>${escapeHTML(issue.title)}</h3>
                <p>${escapeHTML(issue.description)}</p>
                <span class="severity">
                    ${escapeHTML(issue.severity.toUpperCase())}
                </span>
            </div>
        `;

    }).join("");

    console.log("Detected issues:", issues);
}

// Start application
loadCompanyData();
