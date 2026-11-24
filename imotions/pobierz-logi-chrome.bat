@echo off
setlocal
rem ============================================================
rem  Kiosk - otwarcie A.html w zwyklym oknie Chrome (bez trybu kiosku)
rem  z tym samym profilem, aby pobrac logi po sesji:
rem  Ctrl+B -> "Pobierz CSV (cala sesja)".
rem  Plik CSV trafi do domyslnego folderu Pobrane.
rem ============================================================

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

start "" "%CHROME%" "%BASEURL%A.html" --user-data-dir="%PROFILE%" --no-first-run
endlocal
