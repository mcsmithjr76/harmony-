import JSZip from 'jszip';
import { DebugSettings, LauncherConfig } from '../types/launcher';
import { WALLPAPER_PRESETS } from '../data/presets';

export function generateThemeConfigKt(config: LauncherConfig, debug: DebugSettings): string {
  const hexClean = config.accentColor.replace('#', '').toUpperCase();
  const wp = WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId);
  const cornerDp =
    config.iconShape === 'circle'
      ? 32
      : config.iconShape === 'rounded'
      ? 14
      : config.iconShape === 'sharp'
      ? 6
      : 18;

  return `package com.harmony.debuglauncher.theme

import androidx.compose.ui.graphics.Color

/**
 * Konfigurasi otomatis yang diekspor dari HarmonyOS Debug Launcher Studio.
 * Target: Android 16 (API 36) · Jetpack Compose · Material 3
 */
object ThemeConfig {
    const val ICON_PACK_STYLE: String = "${config.iconPack}"
    const val ICON_SHAPE: String = "${config.iconShape}"
    const val ICON_CORNER_DP: Int = ${cornerDp}
    const val ICON_SCALE: Float = ${config.iconScale.toFixed(2)}f
    const val GRID_COLUMNS: Int = ${config.gridColumns}
    const val BLUR_RADIUS_DP: Int = ${config.blurStrength}
    const val SHOW_LABELS: Boolean = ${config.showLabels}
    const val SHOW_BADGES: Boolean = ${config.showBadges}
    const val DARK_GLASS: Boolean = ${config.darkGlass}
    const val WALLPAPER_PRESET: String = "${wp?.name ?? 'Custom'}"

    const val DEBUG_HUD_DEFAULT: Boolean = ${debug.showHud}
    const val DEBUG_LAYOUT_BOUNDS: Boolean = ${debug.showLayoutBounds}

    val AccentColor = Color(0xFF${hexClean})
}
`;
}

export function generateAndroidManifestXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:label="Harmony Debug Launcher"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:clearTaskOnLaunch="true"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustPan">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>
</manifest>
`;
}

function generateMainActivityKt(): string {
  return `package com.harmony.debuglauncher

import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.drawable.toBitmap
import com.harmony.debuglauncher.theme.ThemeConfig
import java.text.SimpleDateFormat
import java.util.*

data class InstalledApp(
    val label: String,
    val packageName: String,
    val icon: Bitmap
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val apps = loadInstalledApps()
        setContent {
            MaterialTheme {
                HarmonyLauncherScreen(
                    apps = apps,
                    onLaunch = { pkg ->
                        packageManager.getLaunchIntentForPackage(pkg)?.let { startActivity(it) }
                    }
                )
            }
        }
    }

    private fun loadInstalledApps(): List<InstalledApp> {
        val intent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolveInfos = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(
                intent,
                PackageManager.ResolveInfoFlags.of(0L)
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(intent, 0)
        }

        return resolveInfos.mapNotNull { ri ->
            val pkg = ri.activityInfo.packageName
            if (pkg == packageName) return@mapNotNull null
            val label = ri.loadLabel(packageManager).toString()
            val bmp = ri.loadIcon(packageManager).toBitmap(width = 144, height = 144)
            InstalledApp(label = label, packageName = pkg, icon = bmp)
        }.sortedBy { it.label.lowercase(Locale.getDefault()) }
    }
}

@Composable
fun HarmonyLauncherScreen(
    apps: List<InstalledApp>,
    onLaunch: (String) -> Unit
) {
    var showDebug by remember { mutableStateOf(ThemeConfig.DEBUG_HUD_DEFAULT) }
    val clockText = remember {
        SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
    }
    val dateText = remember {
        SimpleDateFormat("EEEE, d MMMM", Locale("id", "ID")).format(Date())
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF0A1633), Color(0xFF090D18), Color(0xFF04070D))
                )
            )
            .systemBarsPadding()
    ) {
        Column(modifier = Modifier.fillMaxSize().padding(horizontal = 18.dp)) {
            Spacer(modifier = Modifier.height(14.dp))

            // Kartu Layanan Jam bergaya HarmonyOS
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(24.dp))
                    .background(Color.White.copy(alpha = if (ThemeConfig.DARK_GLASS) 0.12f else 0.85f))
                    .clickable { showDebug = !showDebug }
                    .padding(horizontal = 20.dp, vertical = 18.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = clockText,
                        fontSize = 36.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = if (ThemeConfig.DARK_GLASS) Color.White else Color(0xFF0F172A)
                    )
                    Text(
                        text = dateText,
                        fontSize = 13.sp,
                        color = (if (ThemeConfig.DARK_GLASS) Color.White else Color(0xFF0F172A)).copy(alpha = 0.7f)
                    )
                }
                Surface(
                    color = ThemeConfig.AccentColor.copy(alpha = 0.25f),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(
                        text = if (showDebug) "DEBUG ON" else "Ketuk Debug",
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        fontSize = 11.sp,
                        color = Color.White,
                        fontWeight = FontWeight.Medium
                    )
                }
            }

            AnimatedVisibility(visible = showDebug) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 10.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xCC060B14))
                        .padding(12.dp)
                ) {
                    Text(
                        text = "Android SDK: \${Build.VERSION.SDK_INT} · Model: \${Build.MODEL}",
                        color = Color(0xFF38BDF8),
                        fontSize = 11.sp
                    )
                    Text(
                        text = "Pack: \${ThemeConfig.ICON_PACK_STYLE} · Grid: \${ThemeConfig.GRID_COLUMNS} col · Apps: \${apps.size}",
                        color = Color(0xFFE2E8F0),
                        fontSize = 11.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            LazyVerticalGrid(
                columns = GridCells.Fixed(ThemeConfig.GRID_COLUMNS),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(apps, key = { it.packageName }) { app ->
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .clickable { onLaunch(app.packageName) }
                            .padding(vertical = 4.dp)
                    ) {
                        Image(
                            bitmap = app.icon.asImageBitmap(),
                            contentDescription = app.label,
                            modifier = Modifier
                                .size(56.dp)
                                .scale(ThemeConfig.ICON_SCALE)
                                .clip(RoundedCornerShape(ThemeConfig.ICON_CORNER_DP.dp))
                        )
                        if (ThemeConfig.SHOW_LABELS) {
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = app.label,
                                fontSize = 11.sp,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))
        }
    }
}
`;
}

function generateGitHubWorkflowYml(): string {
  return `name: Build Android 16 Debug APK

on:
  workflow_dispatch:
  push:
    branches: [ "main", "master" ]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Source
        uses: actions/checkout@v4

      - name: Setup Java 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.11.1'

      - name: Setup Android SDK (API 36)
        uses: android-actions/setup-android@v3

      - name: Compile Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: HarmonyDebugLauncher-Android16-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`;
}

function generateReadmeId(config: LauncherConfig): string {
  return `# HarmonyOS Debug Launcher — Proyek APK Android 16 (API 36)

Proyek ini berisi kode sumber asli Android (Kotlin + Jetpack Compose) yang sudah disesuaikan dengan pengaturan Anda:
- Paket Ikon: ${config.iconPack}
- Bentuk Ikon: ${config.iconShape}
- Warna Aksen: ${config.accentColor}
- Kolom Grid: ${config.gridColumns} kolom
- Intensitas Blur: ${config.blurStrength}px

## Cara 1: Build APK Otomatis tanpa Laptop (via GitHub Actions)
1. Ekstrak file ZIP ini.
2. Buat repository baru di GitHub lalu upload seluruh isi folder ini.
3. Buka tab **Actions** -> pilih workflow **Build Android 16 Debug APK** -> klik **Run workflow**.
4. Setelah selesai (~2 menit), unduh file **HarmonyDebugLauncher-Android16-debug-apk** di bagian Artifacts.
5. Ekstrak dan langsung install file \`app-debug.apk\` di HP Android 16 Anda.
6. Buka Pengaturan -> Aplikasi -> Aplikasi Default -> Aplikasi Layar Utama -> pilih **Harmony Debug Launcher**.

## Cara 2: Build Lokal via Android Studio
1. Buka folder proyek ini menggunakan **Android Studio Meerkat / terbaru** (Android SDK 36).
2. Jalankan perintah di terminal:
   \`\`\`bash
   gradle assembleDebug
   \`\`\`
3. File APK akan tersedia di:
   \`app/build/outputs/apk/debug/app-debug.apk\`
`;
}

export async function downloadAndroid16ProjectZip(
  config: LauncherConfig,
  debug: DebugSettings
): Promise<void> {
  const zip = new JSZip();

  zip.file('README_ID.md', generateReadmeId(config));
  zip.file(
    'settings.gradle.kts',
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "HarmonyDebugLauncher"
include(":app")
`
  );

  zip.file(
    'build.gradle.kts',
    `plugins {
    id("com.android.application") version "8.8.0" apply false
    id("org.jetbrains.kotlin.android") version "2.1.0" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.0" apply false
}
`
  );

  zip.file(
    'gradle.properties',
    `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
`
  );

  zip.file(
    'app/build.gradle.kts',
    `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.harmony.debuglauncher"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.harmony.debuglauncher"
        minSdk = 28
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0-debug"
    }

    buildTypes {
        debug {
            isDebuggable = true
            applicationIdSuffix = ".debug"
        }
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.01.00")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
}
`
  );

  zip.file('app/src/main/AndroidManifest.xml', generateAndroidManifestXml());
  zip.file(
    'app/src/main/java/com/harmony/debuglauncher/theme/ThemeConfig.kt',
    generateThemeConfigKt(config, debug)
  );
  zip.file(
    'app/src/main/java/com/harmony/debuglauncher/MainActivity.kt',
    generateMainActivityKt()
  );
  zip.file('.github/workflows/build-apk.yml', generateGitHubWorkflowYml());

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `HarmonyDebugLauncher-Android16-${config.iconPack}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
