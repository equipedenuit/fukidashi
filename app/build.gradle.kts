plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// The signing key stays out of the repository. Without it, the app is signed with the debug key
// of the computer, and cannot be installed over a released version.
val signing = File(System.getProperty("user.home"), ".local/share/explain-build")
// -Papi=http://10.0.2.2:PORT answers from a stand-in for OpenRouter, for tests in the emulator.
val api = (findProperty("api") as String?) ?: "https://openrouter.ai/api/v1"

android {
    namespace = "app.explain"
    compileSdk = 35

    defaultConfig {
        applicationId = "app.explain" // the first name: kept so that updates install over the app
        minSdk = 26
        targetSdk = 35
        versionCode = 16
        versionName = "1.15"
        buildConfigField("String", "API", "\"$api\"")
        manifestPlaceholders["cleartext"] = api.startsWith("http:").toString()
    }
    buildFeatures { buildConfig = true }

    signingConfigs {
        create("explain") {
            storeFile = File(signing, "explain.keystore")
            storePassword = File(signing, "password").takeIf { it.exists() }?.readText()?.trim()
            keyAlias = "explain"
            keyPassword = storePassword
        }
    }
    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName(if (File(signing, "explain.keystore").exists()) "explain" else "debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    lint { checkReleaseBuilds = false }
}
