# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.

# Preserve line numbers and attributes for debugging stack traces
-keepattributes SourceFile,LineNumberTable
-keepattributes *Annotation*
-keepattributes JavascriptInterface

# Keep all Javascript Interfaces for WebView
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Capacitor Core & Bridge
-keep class com.getcapacitor.** { *; }
-keep interface com.getcapacitor.** { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep public class * extends com.getcapacitor.Bridge { *; }

# Keep App's custom classes & services (AudioRoutePlugin, MainActivity, call helpers)
-keep class com.juicychat.app.** { *; }

# SQLite & Storage (capacitor-community-sqlite)
-keep class com.getcapacitor.community.database.sqlite.** { *; }
-keep class net.sqlcipher.** { *; }
-keep class androidx.sqlite.db.** { *; }

# Google Auth & Play Services
-keep class com.codetrixstudio.capacitor.GoogleAuth.** { *; }
-keep class com.google.android.gms.auth.api.signin.** { *; }

# Firebase
-keep class com.google.firebase.** { *; }

# Cordova Compatibility
-keep class org.apache.cordova.** { *; }
-keep public class * extends org.apache.cordova.CordovaPlugin { *; }

# Native methods
-keepclasseswithmembernames class * {
    native <methods>;
}
