# Detailed Analytics Documentation

This document explains how the frontend team should interact with the `detailed-analytics` backend endpoint and what data is required from the frontend during patient/visit creation to power these analytics.

## 1. API Endpoint Details

- **URL**: `/api/dashboard/detailed-analytics`
- **Method**: `GET`
- **Authentication**: Bearer Token (JWT) required.
- **Description**: Returns a comprehensive dataset for Overview, NCD (Non-Communicable Diseases), Strategic, Clinical, and Geospatial charts.

### Query Parameters

| Parameter | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `year` | `number` | The year to aggregate analytics for. Defaults to current year. | `2026` |
| `month` | `string` | Optional month filter (e.g., 'Jan', 'Feb'). If provided, restricts the "Overview" and "Program Summary" to that month. | `Mar` |

---

## 2. Response Structure

The response is a JSON object with five main sections:

```json
{
  "overview": {
    "total": 125,
    "active": 98,
    "retentionRate": 78,
    "outcomes": [
      { "name": "OPD", "value": 60 },
      { "name": "Died", "value": 25 },
      { "name": "Lost to Followup", "value": 20 },
      { "name": "Transferred", "value": 15 },
      { "name": "Hospitalized", "value": 5 }
    ],
    "painManagement": {
      "percentage": 82,
      "morphineUsers": 41,
      "severePainPatients": 50
    },
    "endOfLifeCare": {
      "percentage": 68,
      "morphineDeaths": 17,
      "totalDeaths": 25
    },
    "communityIntegration": {
      "percentage": 12,
      "transferred": 15
    }
  },
  "ncd": {
    "total": 85,
    "categories": [
      {
        "key": "cancer",
        "name": "Cancer",
        "count": 45,
        "deaths": 12,
        "severePain": 20,
        "morphine": 18
      },
      {
        "key": "cardiovascular",
        "name": "Cardiovascular",
        "count": 25,
        "deaths": 8,
        "severePain": 15,
        "morphine": 10
      }
    ],
    "cancerTypes": [
      { "name": "Breast", "value": 12 },
      { "name": "Gastric", "value": 8 },
      { "name": "Other", "value": 25 }
    ],
    "ageGroups": {
      "under20": 10,
      "twentyTo60": 55,
      "over60": 20
    },
    "outcomes": {
      "died": 20,
      "active": 55,
      "other": 10
    },
    "painStats": {
      "total": 75,
      "severe": 35,
      "morphine": 28
    }
  },
  "monthlyProgramData": [
    {
      "month": "Jan",
      "year": 2026,
      "totalPatientsBeginning": {
        "under20F": 5,
        "under20M": 5,
        "over20F": 25,
        "over20M": 30
      },
      "newCasesFromCatchmentArea": 8,
      "newCasesOutsideCatchmentArea": 3,
      "patientsSeenFourTimes": 12,
      "lostToFollowUp": 2,
      "severePainPatients": 6,
      "severePainWithMorphine": 5,
      "totalDeaths": 2,
      "diedWithEndOfLifeCare": 1,
      "referredToOtherLevels": 1,
      "referredToCommunity": 4,
      "counterReferralsReceived": 2
    }
  ],
  "programSummary": {
    "severePain": 75,
    "morphineUsers": 60,
    "deaths": 25,
    "endOfLifeCare": 17,
    "lostToFollowUp": 20,
    "patientsSeenFourTimes": 45,
    "referredToOtherLevels": 15,
    "referredToCommunity": 25,
    "counterReferralsReceived": 10
  },
  "geospatial": {
    "patients": [
      {
        "id": "uuid-001",
        "name": "U-12345",
        "latitude": -1.2833,
        "longitude": 36.8167,
        "province": "Nairobi",
        "district": "Westlands",
        "facility": "Kenyatta National Hospital",
        "facilityLatitude": -1.3000,
        "facilityLongitude": 36.8000,
        "travelTimeMinutes": 22,
        "outcome": "OPD",
        "diagnosis": "Breast Cancer",
        "age": 42,
        "hasExactCoordinates": true
      }
    ],
    "facilities": [
      {
        "name": "Kenyatta National Hospital",
        "patientCount": 45,
        "latitude": -1.3000,
        "longitude": 36.8000,
        "province": "Nairobi"
      }
    ],
    "travelTimeDistribution": [
      { "name": "0-30 min", "value": 25 },
      { "name": "31-60 min", "value": 15 },
      { "name": "120+ min", "value": 5 }
    ],
    "summary": {
      "totalPatients": 45,
      "withCoordinates": 40,
      "withTravelTime": 40,
      "averageTravelTimeMinutes": 32,
      "goodAccessPercentage": 85
    }
  }
}
```

### Section Breakdown

| Section | Description | Key Charts Powered |
| :--- | :--- | :--- |
| `overview` | High-level KPIs like total patients, active cases, and retention rate. | Summary stats, Outcome distribution pie chart. |
| `ncd` | Analytics specifically for NCD patients (Cancer, Cardiac, etc.). | Age distribution, NCD category breakdown. |
| `monthlyProgramData` | Array of data points for each month of the selected year. | Line charts for "New Cases", "Deaths", "Lost to Followup". |
| `programSummary` | Aggregated totals for the program across the filtered period. | Dashboard summary cards. |
| `geospatial` | List of patients and facilities with coordinates and travel times. | Map visualizations, Travel time distribution. |

---

## 3. Data Submission Requirements (Ingestion)

To ensure the analytics charts are accurate, the following fields must be correctly populated during patient registration and visit logging:

### Patient Model (Ingestion Fields)

These fields are typically submitted via the **Patient Registration** or **Profile Update** forms.

| Field | Type | Description | Example | Chart Impact |
| :--- | :--- | :--- | :--- | :--- |
| `enrollmentDate` | `ISO Date` | Date the patient joined the program. | `"2026-03-01"` | Filtering by Year/Month |
| `painScore` | `Number` | Current pain intensity (0-10). | `8` | Severe Pain Management |
| `painMedicine` | `String` | Medications prescribed. Include "morphine" for tracking. | `"Morphine 10mg"` | Morphine Usage / EOL Care |
| `freeTextDiagnosis` | `String` | Clinical diagnosis. | `"Stage 4 Breast Cancer"` | NCD Categorization |
| `latitude` | `Number` | WGS84 decimal latitude. | `-1.2833` | Geospatial Map |
| `longitude` | `Number` | WGS84 decimal longitude. | `36.8167` | Geospatial Map |
| `province` | `String` | Regional administrative level. | `"Nairobi"` | Regional Filtering |
| `district` | `String` | Local administrative level. | `"Westlands"` | Geospatial Summary |
| `age` | `Number` | Patient age in years. | `45` | Age Group Distribution |
| `gender` | `String` | Patient gender ('Male'/'Female'). | `"Female"` | Demographic Breakdown |
| `status` | `String` | Program status ('active', 'inactive'). | `"active"` | Active Patient Count |

### Visit Model (Ingestion Fields)

These fields are submitted every time a patient has a **Follow-up Visit** or **Consultation**.

| Field | Type | Description | Example | Chart Impact |
| :--- | :--- | :--- | :--- | :--- |
| `visit_date` | `ISO Date` | Date of the medical encounter. | `"2026-03-15"` | Activity Tracking |
| `next_follow_up` | `ISO Date` | **Critical**. Date of the next scheduled visit. | `"2026-04-15"` | Lost to Followup Logic |
| `visit_type` | `String` | Type of visit ('IPD' or 'OPD'). | `"OPD"` | Hospital vs Community |
| `discharge_date` | `ISO Date` | (IPD only) Date of discharge. | `"2026-03-18"` | Hospitalization Duration |

---

## 4. Key Logic (Glossary)

- **Lost to Followup**: Calculated if the patient's `next_follow_up_date` is more than 6 months in the past OR if the patient's `outcome` is explicitly set to "Lost to Followup".
- **Retention Rate**: Calculated as `(Total Patients - Lost to Followup) / Total Patients`.
- **Severe Pain**: A `painScore` of 7 or higher.
- **Morphine Usage**: Any `painMedicine` string containing "morphine" (case-insensitive).
- **Travel Time**: Estimated based on Haversine distance between patient coordinates and facility coordinates, assuming an average speed of 35 km/h + 8 mins base overhead.
