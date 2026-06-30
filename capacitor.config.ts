import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.cnc.asistan.ahmetyusufai",
  appName: "Ahmet Yusuf AI",
  webDir: "dist",
  bundledWebRuntime: false,
  server: {
    androidScheme: "https"
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: "#18324A",
      showSpinner: false
    }
  }
};

export default config;
