# © 2026 Emmanuel Surace (Garadron). Uso gratuito non commerciale: vedi LICENSE e LICENZA.md.
"""Makes «Casellario Digitale.lnk» with its own icon: in the project folder, in the Start menu and on the Desktop
(Regola Mondiale of 13-14 November 2026). It opens the online program with the computer's default browser
(Garadron, 2 December 2026: links such as «Apri in Google Maps» must open there, not in Edge). A Chromium browser
(Brave, Chrome, Edge, Vivaldi, Opera) opens it as an app: a window without the browser bars, with the page's own
icon; any other browser opens it as a normal tab. Run it again after changing the default browser.

    python -I tools\\collegamento.py
"""
import ctypes
import ctypes.wintypes as wt
import os
import shlex
import winreg

import pythoncom
from win32com.shell import shell

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'https://garadron.github.io/casellino/'
NAME = 'Casellario Digitale'
ICON = os.path.join(ROOT, 'app', 'icons', 'casellino.ico')
EDGE = [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe']
APP_MODE = {'brave.exe', 'chrome.exe', 'msedge.exe', 'vivaldi.exe', 'opera.exe', 'chromium.exe'}


def default_browser():
    """The .exe Windows opens https links with, or None."""
    try:
        key = r'Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice'
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key) as k:
            prog = winreg.QueryValueEx(k, 'ProgId')[0]
        with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, prog + r'\shell\open\command') as k:
            command = winreg.QueryValueEx(k, '')[0]
        exe = shlex.split(command, posix=False)[0].strip('"')
        return exe if os.path.exists(exe) else None
    except OSError:
        return None


def places():
    buf = ctypes.create_unicode_buffer(wt.MAX_PATH)
    ctypes.windll.shell32.SHGetFolderPathW(None, 0x0010, None, 0, buf)   # the Desktop (also when it is on OneDrive)
    start = os.path.join(os.environ['APPDATA'], 'Microsoft', 'Windows', 'Start Menu', 'Programs')
    found = [os.path.join(d, NAME + '.lnk') for d in (ROOT, start, buf.value)]
    for d in (ROOT, start, buf.value):   # the old name (until 3 December 2026: Casellino) goes away: same program
        old = os.path.join(d, 'Casellino.lnk')
        if os.path.exists(old):
            os.remove(old)
    # pinning makes its own copy of the shortcut: it is updated too (keeping its file name, so it stays pinned)
    pinned = os.path.join(os.environ['APPDATA'], 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar', 'Casellino.lnk')
    return found + ([pinned] if os.path.exists(pinned) else [])


def main():
    browser = default_browser() or next(p for p in EDGE if os.path.exists(p))
    args = ('--app=' if os.path.basename(browser).lower() in APP_MODE else '') + URL
    print('browser:', browser, args)
    for lnk in places():
        link = pythoncom.CoCreateInstance(shell.CLSID_ShellLink, None, pythoncom.CLSCTX_INPROC_SERVER, shell.IID_IShellLink)
        link.SetPath(browser)
        link.SetArguments(args)
        link.SetWorkingDirectory(ROOT)
        link.SetIconLocation(ICON, 0)
        link.SetDescription('Casellario Digitale: il giro e le strisce da stampare')
        link.QueryInterface(pythoncom.IID_IPersistFile).Save(lnk, 0)
        print(lnk)


if __name__ == '__main__':
    main()
