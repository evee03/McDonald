# Kiosk samoobsługowy — wersje A i B

Projekt odtwarza pionowy interfejs kiosku do zamawiania jedzenia w dwóch wariantach do badania porównawczego: wersja A (bazowa) i wersja B (usprawniona). Obejmuje wybór produktów i zestawów, personalizację, koszyk, wybór płatności oraz ekrany scenariuszy S1–S3. Płatność i inne elementy urządzenia są symulowane — aplikacja nie łączy się z terminalem ani backendem.

## Wymagania

- Node.js 20.19 lub nowszy z linii 20, albo Node.js 22.12 lub nowszy
- npm (jest instalowany razem z Node.js)

Sprawdź wersje:

```powershell
node --version
npm --version
```

## Instalacja i uruchomienie

1. Sklonuj repozytorium i przejdź do katalogu projektu:

```powershell
git clone https://github.com/evee03/McDonald.git
cd McDonald
```

2. Zainstaluj zależności zgodnie z plikiem blokady:

```powershell
npm ci
```

3. Uruchom serwer deweloperski:

```powershell
npm run dev
```

Otwórz adres wyświetlony przez Vite w terminalu. Domyślnie jest to <http://localhost:5173/>. Zatrzymaj serwer skrótem `Ctrl+C`.

## Pliki do badania w iMotions (A.html i B.html)

Folder [`imotions/`](./imotions) zawiera dwa gotowe pliki: `A.html` (wersja A) i `B.html` (wersja B). Każdy ma w środku cały kod, style i grafiki, więc działa otwarty prosto z dysku (`file:///`), bez serwera, bez internetu i bez Node.js. Skopiuj oba pliki na komputer badawczy, np. do `C:\Badanie\`.

Po zmianach w kodzie zbuduj je ponownie na komputerze deweloperskim:

```powershell
npm run build:imotions
```

### Jak działa plik w badaniu

- **Jedno wczytanie pliku = jedno zadanie.** Strona startuje od ekranu powitalnego z pustym koszykiem i od razu zaczyna pomiar (`scenariusz_start`). Okna „Zadanie N” nie ma — treść zadania pokazuje iMotions na karcie przed bodźcem.
- **Numer zadania nadawany automatycznie.** Kolejne wczytania `A.html` dla tego samego uczestnika to S1, S2, S3; osobno liczone są wczytania `B.html`. Można go wymusić końcówką adresu: `A.html#S2`.
- **Koniec zadania.** Po płatności uczestnik widzi „Zadanie zakończone — poczekaj na prowadzącego badanie”. Badacz przechodzi do kolejnego bodźca w iMotions.
- **Kolejność AB/BA** ustawiasz w sekwencji iMotions (np. karta S1 → `A.html`, karta S2 → `A.html`, karta S3 → `A.html`, potem trzy razy `B.html`). W panelu badacza wybierasz ją tylko jako etykietę w CSV.

### Slajdy do iMotions

Folder [`imotions/slajdy/`](./imotions/slajdy) zawiera gotowe obrazy JPG 1920×1080 do użycia jako bodźce-obrazy w iMotions. Każdy slajd to sam tekst — nagłówek i krótki opis — duży i wyśrodkowany, na białym tle.

| Plik | Kiedy |
|---|---|
| `00-wprowadzenie.jpg` | na początku sesji |
| `01-zadanie-1.jpg`, `02-zadanie-2.jpg`, `03-zadanie-3.jpg` | przed każdym zadaniem — w obu wersjach (A i B) |
| `04-przerwa.jpg` | między wersjami |
| `05-koniec.jpg` | na końcu sesji |

Przykładowa sekwencja dla kolejności AB: `00` → `01` → `A.html` → `02` → `A.html` → `03` → `A.html` → `04` → `01` → `B.html` → `02` → `B.html` → `03` → `B.html` → `05`.

### Logi w localStorage

Każde wczytanie pliku zapisuje swoje zdarzenia jako osobny fragment w `localStorage` przeglądarki (klucze `kiosk.log.*`). Fragmenty wszystkich zadań uczestnika łączą się w jeden plik CSV.

Przed sesją: otwórz `A.html`, naciśnij `Ctrl+B` i wpisz **Kod uczestnika** oraz **Kolejność**. Oba ustawienia są zapamiętywane dla kolejnych wczytań. Zmiana kodu uczestnika zaczyna jego zadania od S1.

Po sesji: w panelu (`Ctrl+B`) kliknij **Pobierz CSV (cała sesja)** albo **Kopiuj CSV**. Plik `PUN_zdarzenia_I06_P07_AB.csv` zawiera wszystkie zadania uczestnika z obu wersji; kolumny `wersja` i `scenariusz` je rozróżniają. **Następny uczestnik** zwiększa numer uczestnika, **Wyczyść zapisane logi** usuwa wszystkie fragmenty (po potwierdzeniu).

Warunek: wszystkie wczytania `A.html` i `B.html` muszą działać w **tym samym profilu przeglądarki** — `localStorage` dla plików z dysku jest wspólny dla wszystkich plików `file:///` w danym profilu. Jeśli przeglądarka blokuje `localStorage`, panel pokaże ostrzeżenie; wtedy pobierz CSV po każdym zadaniu.

### Pełny ekran w trybie kiosku

Strona sama skaluje się do wysokości ekranu (pionowy kiosk wyśrodkowany na monitorze). Pełny ekran zależy od przeglądarki, która ją wyświetla:

1. **Przeglądarka wbudowana w iMotions (bodziec typu strona WWW)** — w ustawieniach bodźca wybierz wyświetlanie na pełnym ekranie i ukrycie paska adresu, jeśli iMotions 11 je udostępnia. Sprawdź w pilotażu, czy ta przeglądarka zachowuje `localStorage` między bodźcami.
2. **Microsoft Edge w trybie kiosku (bodziec typu nagrywanie ekranu)** — uruchom stronę poleceniem (jedna linia):

   ```powershell
   & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --kiosk "file:///C:/Badanie/A.html" --edge-kiosk-type=fullscreen --no-first-run --user-data-dir="C:\Badanie\profil-kiosk"
   ```

   Google Chrome: gotowe skrypty i pełne polecenie — zobacz sekcję „Gotowe skrypty dla Google Chrome” poniżej. Okno zamyka `Alt+F4`. Ten sam `--user-data-dir` dla wszystkich uruchomień zapewnia wspólny `localStorage`.

W obu przypadkach ustaw skalowanie ekranu Windows na 100% — od tego zależą współrzędne dotknięć w CSV.

### Gotowe skrypty dla Google Chrome

W folderze `imotions/` są dwa skrypty do skopiowania razem z plikami HTML (wszystkie cztery pliki w jednym folderze, np. `C:\Badanie\`):

| Skrypt | Działanie |
|---|---|
| `uruchom-kiosk-chrome.bat A` | otwiera `A.html` w Chrome w trybie kiosku |
| `uruchom-kiosk-chrome.bat B` | otwiera `B.html` w trybie kiosku |
| `uruchom-kiosk-chrome.bat A S2` | jak wyżej, z wymuszonym scenariuszem S2 |
| `pobierz-logi-chrome.bat` | otwiera `A.html` w zwykłym oknie tego samego profilu — `Ctrl+B` → **Pobierz CSV (cała sesja)**; plik trafia do folderu Pobrane |

Skrypt sam znajduje Chrome (instalacja systemowa lub dla użytkownika) i używa profilu `profil-kiosk` obok plików, więc wszystkie uruchomienia mają wspólny `localStorage`. Pełne polecenie uruchamiane przez skrypt:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk "file:///C:/Badanie/A.html" --user-data-dir="C:\Badanie\profil-kiosk" --no-first-run --disable-pinch --overscroll-history-navigation=0 --noerrdialogs --disable-session-crashed-bubble --disable-features=TranslateUI
```

- `--kiosk` — pełny ekran bez paska adresu i kart; okno zamyka `Alt+F4`.
- `--user-data-dir` — osobny profil badania; ten sam dla wszystkich uruchomień A i B.
- `--disable-pinch`, `--overscroll-history-navigation=0` — blokada powiększania palcami i cofania strony gestem na ekranie dotykowym.
- `--no-first-run`, `--noerrdialogs`, `--disable-session-crashed-bubble`, `--disable-features=TranslateUI` — brak ekranu powitalnego, okien błędów, komunikatu o przywracaniu stron i propozycji tłumaczenia.

Przed uruchomieniem zamknij inne okna Chrome z profilem `profil-kiosk` — inaczej strona otworzy się jako karta w istniejącym oknie, bez trybu kiosku.

## Przydatne polecenia

```powershell
npm run lint       # kontrola lint
npm run build      # sprawdzenie TypeScript i kompilacja produkcyjna
npm run build:imotions  # pliki imotions/A.html i imotions/B.html do otwarcia z dysku (iMotions)
npm run preview    # lokalny podgląd zbudowanej wersji (po npm run build)
```

## Technologia

React, TypeScript, Vite, Zustand i CSS. Stan zamówienia jest zarządzany po stronie przeglądarki; projekt nie wymaga serwera aplikacyjnego ani bazy danych.

## Wersja B

Wersję wybiera się w panelu badacza (skrót `Ctrl+B`, pole **Wersja**). Obie wersje korzystają z tych samych ekranów i stanu; różnice są włączane warunkiem `interfaceVersion === 'B'` i klasą `.kiosk-version-b` na głównym kontenerze. Wersja A pozostaje bez zmian.

Najważniejsze różnice wersji B:

- **Dolny pasek dostępności na każdym ekranie:** rozmiar czcionki (A / A+ / A++) i obniżenie ekranu.
- **Forma zamówienia w nagłówku:** przycisk „Na Miejscu / Na Wynos” z oknem zmiany.
- **Menu:** kafelki kategorii z animacją przejścia, wyszukiwarka z klawiaturą ekranową.
- **Zestawy:** konfigurator z krokami, podsumowaniem, liczbą zestawów i edycją z koszyka.
- **Potwierdzenia:** okno usuwania pozycji i anulowania zestawu, podsumowanie po dodaniu produktu.
- **Spójne etykiety:** „Wróć” oznacza nawigację wstecz, „Anuluj” zamknięcie bez zapisu.
- **Dostępność:** kafelki obsługiwane klawiaturą, przyciski ± z podpisami, cele dotyku co najmniej 44 px.

Struktura kodu wersji B:

| Miejsce | Zawartość |
|---|---|
| `src/styles/kioskB.css` | style wersji B; na początku tokeny `--b-color-*`, `--b-radius-*`, `--b-font-*` |
| `src/components/common/Icon.tsx` | wspólne ikony liniowe |
| `src/components/common/QuantityStepper.tsx` | przełącznik ilości − / + |
| `src/components/common/ComboElements.tsx` | podgląd elementów zestawu |
| `src/components/common/BrandLogo.tsx` | neutralne logo „M” |
| `src/components/modals/ConfirmDialog.tsx` | okno potwierdzenia akcji |
| `src/utils/buttonLike.ts` | obsługa klawiatury dla klikalnych kafelków |

Nowe kolory, rozmiary czcionki i zaokrąglenia w wersji B dodawaj jako tokeny w `kioskB.css`, a nie jako wartości wpisane wprost.

## Mapa przejść

Edytowalna mapa ekranów dla S1–S3 znajduje się w [`mapa-przejsc-wersja-A.drawio`](./mapa-przejsc-wersja-A.drawio). Otwórz plik w [diagrams.net](https://app.diagrams.net/).

## Scenariusze

- **S1:** dwa burgery z bekonem na wynos i płatność bezgotówkowa.
- **S2:** zwykły burger na miejscu, personalizacja do trzech plastrów sera i płatność kartą.
- **S3:** zestaw na wynos z burgerem, dużymi frytkami i wodą, płatność gotówką przy kasie (symulowana).

Aplikacja prezentuje interfejs kiosku w przeglądarce. Nie obsługuje rzeczywistej drukarki paragonów, fizycznej klawiatury PIN ani transakcji płatniczych.

## Rejestrowanie zdarzeń PUN

Moduł `src/logger/eventLogger.ts` zapisuje zdarzenia w pamięci przeglądarki. Nie wysyła ich na serwer.

Przebieg sesji jednego uczestnika:

1. Otwórz panel badacza (`Ctrl+B`), wpisz kod uczestnika i wybierz **Kolejność**: AB albo BA. Zmiana kolejności lub kodu uczestnika rozpoczyna nowy plik sesji i ustawia pierwszą wersję z kolejności, scenariusz S1.
2. Uczestnik wykonuje S1, S2 i S3 w pierwszej wersji. Każde zadanie zaczyna się od okna z treścią zadania (przycisk **Rozumiem** zapisuje `scenariusz_start`), a po płatności przycisk **Zakończ** przechodzi do kolejnego scenariusza.
3. Po S3 pierwszej wersji uczestnik widzi okno „Pierwsza część zakończona” i czeka. Badacz klika w panelu **Rozpocznij część 2 (wersja …)** — aplikacja przełącza się na drugą wersję i wraca do S1 z pustym koszykiem.
4. Po S3 drugiej wersji pojawia się podziękowanie za udział. Pobierz **Eksportuj CSV** — jeden plik zawiera obie części; kolumna `wersja` wskazuje wersję każdego zdarzenia.

Przycisk **Przygotuj do kolejnego badania** zwiększa numer uczestnika i zaczyna nową sesję od pierwszej wersji, więc wcześniej pobierz CSV.

Plik ma nazwę `PUN_zdarzenia_I{interfejs}_{uczestnik}_{kolejnosc}.csv` (np. `PUN_zdarzenia_I06_P07_BA.csv`) i format zgodny z dostarczonym szablonem: 20 kolumn, separator średnik, UTF‑8 z BOM i wiersze uporządkowane według czasu. Zawiera zdarzenia sesji, startu i końca scenariusza, wejścia na ekran, pojawienia się i zniknięcia AOI, dotknięć oraz błędów. Eksport JSON jest dostępny dodatkowo.

Pozycje i dotknięcia są zapisywane w pikselach względem ekranu. Do pomiaru zgodnego z dokumentacją uruchom kioski w trybie pełnoekranowym i przy skalowaniu systemowym 100%. Nie wpisuj danych osobowych podczas sesji; etykiety pól z numerami NIP, BLIK i kodami są maskowane.
