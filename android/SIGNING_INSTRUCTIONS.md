# Power Meal — Google Play Signing & AAB Generation Guide

This guide walks you through generating a signed Android App Bundle (`.aab`) ready for upload to the **Google Play Console**.

---

### Step 1: Generate Release Keystore (if you don't already have one)
Run the following command in your terminal:
```bash
keytool -genkey -v -keystore powermeal-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias powermeal-key
```
Store this keystore file in a secure location and back it up.

---

### Step 2: Configure Signing in Android Studio or Gradle
Add your keystore credentials in `android/app/build.gradle.kts` (or using environment variables for CI/CD):

```kotlin
android {
    ...
    signingConfigs {
        create("release") {
            storeFile = file(System.getenv("KEYSTORE_PATH") ?: "powermeal-release-key.jks")
            storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "yourStorePassword"
            keyAlias = System.getenv("KEY_ALIAS") ?: "powermeal-key"
            keyPassword = System.getenv("KEY_PASSWORD") ?: "yourKeyPassword"
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}
```

---

### Step 3: Build Signed Android App Bundle (AAB)

#### Using Android Studio:
1. Open the `/android` folder in **Android Studio**.
2. Go to **Build** -> **Generate Signed Bundle / APK...**
3. Select **Android App Bundle** (`.aab`).
4. Choose your `powermeal-release-key.jks` and enter your passwords.
5. Select `release` destination.
6. Click **Create**.

#### Using Command Line:
```bash
cd android
./gradlew bundleRelease
```

The generated `.aab` file will be located at:
`android/app/build/outputs/bundle/release/app-release.aab`

---

### Step 4: Upload to Google Play Console
1. Navigate to [Google Play Console](https://play.google.com/console).
2. Select your app: **Power Meal** (`com.powermeal.app`).
3. Go to **Release** -> **Production** (or **Closed testing**).
4. Create a new release and upload `app-release.aab`.
5. Enter release notes and save.
