# Google Play Data Safety Questionnaire — Power Meal

Below are the exact responses required for the Google Play Console **Data Safety** section:

### 1. Data Collection and Sharing
- **Does your app collect or share any of the required user data types?** -> `Yes`
- **Is all of the user data collected by your app encrypted in transit?** -> `Yes` (All cloud communication uses HTTPS / TLS 1.3).
- **Do you provide a way for users to request that their data be deleted?** -> `Yes` (Built-in "Delete Account" button in settings + email request).

---

### 2. Data Types Collected & Purpose

| Data Category | Specific Data Type | Collected? | Shared? | Required / Optional | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Personal Info** | Email address | Yes | No | Optional (for cloud sync) | Account Management |
| **Health and Fitness** | Fitness & Nutrition Info (Weight, Body Fat %, Calorie & Macro logs, Meals, Water Intake) | Yes | No | Required for core functionality | App Functionality / Personalization |
| **App info and performance** | Crash logs / Diagnostics | No (unless enabled) | No | Optional | Analytics & App Stability |

---

### 3. Security Practices
- **Data encrypted in transit**: Yes.
- **Data deletion mechanism**: Users can delete all their data directly inside the application under Profile -> Delete Account, which purges local Room DB records and cloud database records instantly.
