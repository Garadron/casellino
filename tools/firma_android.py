# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""Builds the Android package for Google Play: the .aab signed with the upload key (World Rules, 4 December 2026).
The key and its password stay in dati/store/ (never on GitHub); this writes mobile/android/keystore.properties (ignored
by git) from them, copies the site into the app (cap sync) and runs Gradle. The .aab ends up in dati/store/.

    python tools/firma_android.py
"""
import os
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "dati" / "store"
ANDROID = ROOT / "mobile" / "android"
JDK = next((p for p in [Path(os.environ.get("JAVA_HOME", ""))] + sorted(Path(os.environ["LOCALAPPDATA"], "Programs", "jdk").glob("jdk-21*")) +
            sorted(Path.home().joinpath(".jdks").glob("jdk-21*")) if p and (p / "bin" / "java.exe").exists()), None)
SDK = Path(os.environ["LOCALAPPDATA"], "Android", "Sdk")


def main():
    text = (STORE / "firma-android.txt").read_text(encoding="utf-8")
    password = re.search(r"^Password[^:]*:\s*(\S+)", text, re.M).group(1)
    (ANDROID / "keystore.properties").write_text(
        "storeFile=%s\nstorePassword=%s\nkeyAlias=upload\nkeyPassword=%s\n" % ((STORE / "casellario-upload.jks").as_posix(), password, password),
        encoding="utf-8")
    (ANDROID / "local.properties").write_text("sdk.dir=%s\n" % SDK.as_posix(), encoding="utf-8")
    env = dict(os.environ, JAVA_HOME=str(JDK), ANDROID_HOME=str(SDK))
    node = r"C:\Program Files\nodejs"
    env["PATH"] = node + os.pathsep + env["PATH"]
    subprocess.run([os.path.join(node, "npx.cmd"), "cap", "sync", "android"], cwd=ROOT / "mobile", env=env, check=True)
    subprocess.run([str(ANDROID / "gradlew.bat"), "bundleRelease", "--no-daemon", "-q"], cwd=ANDROID, env=env, check=True)
    aab = ANDROID / "app" / "build" / "outputs" / "bundle" / "release" / "app-release.aab"
    ver = re.search(r"## v(\d+\.\d+\.\d+)", (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")).group(1)
    out = STORE / ("Casellario Digitale %s.aab" % ver)
    shutil.copy(aab, out)
    print("Pacchetto pronto:", out, "(%.1f MB)" % (out.stat().st_size / 1e6))


if __name__ == "__main__":
    main()
