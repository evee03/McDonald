@echo off
setlocal
rem ============================================================
rem  Kiosk - uruchomienie wersji A lub B w Google Chrome (tryb kiosku)
rem
rem  Uzycie:   uruchom-kiosk-chrome.bat A        (wersja A)
rem            uruchom-kiosk-chrome.bat B        (wersja B)
rem            uruchom-kiosk-chrome.bat A S2     (wymuszenie scenariusza S2)
rem  Bez parametru uruchamia wersje A. Okno zamyka Alt+F4.
rem
rem  Przed uruchomieniem zamknij inne okna Chrome z profilem "profil-kiosk",
rem  inaczej strona otworzy sie jako karta bez trybu kiosku.
rem ============================================================

set "VERSION=%~1"
if "%VERSION%"=="" set "VERSION=A"
if /i not "%VERSION%"=="A" if /i not "%VERSION%"=="B" (
  echo Nieznana wersja "%VERSION%". Uzyj A albo B.
  pause
  exit /b 1
)
set "HASH="
if not "%~2"=="" set "HASH=#%~2"

rem --- Wyszukanie Google Chrome (instalacja systemowa lub dla uzytkownika) ---
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" (
  echo Nie znaleziono Google Chrome. Zainstaluj Chrome albo popraw sciezke w tym pliku.
  pause
  exit /b 1
)

rem --- Pliki obok tego skryptu; wspolny profil = wspolny localStorage dla A.html i B.html ---
set "BASEDIR=%~dp0"
set "PROFILE=%BASEDIR%profil-kiosk"
set "BASEURL=file:///%BASEDIR:\=/%"

if not exist "%BASEDIR%%VERSION%.html" (
  echo Brak pliku %VERSION%.html w folderze %BASEDIR%
  pause
  exit /b 1
)

start "" "%CHROME%" --kiosk "%BASEURL%%VERSION%.html%HASH%" --user-data-dir="%PROFILE%" --no-first-run --disable-pinch --overscroll-history-navigation=0 --noerrdialogs --disable-session-crashed-bubble --disable-features=TranslateUI
endlocal
