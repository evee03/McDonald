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

## Wersja do badania w iMotions (jeden plik)

Na komputerze badawczym nie trzeba instalować Node.js. Plik buduje się na komputerze deweloperskim:

```powershell
npm run build:imotions
```

Powstaje jeden plik `dist-imotions/index.html` (ok. 560 kB), w którym są cały kod, style i grafiki. Skopiuj go na komputer badawczy w dowolne miejsce i podaj jego ścieżkę jako bodziec w iMotions, np. `file:///C:/Badanie/index.html`. Plik działa bez serwera i bez internetu.

Zwykły `npm run build` (folder `dist/`) wymaga serwera — otwarty bezpośrednio z dysku pokaże pusty ekran.

## Przydatne polecenia

```powershell
npm run lint       # kontrola lint
npm run build      # sprawdzenie TypeScript i kompilacja produkcyjna
npm run build:imotions  # jeden plik dist-imotions/index.html do otwarcia z dysku (iMotions)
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
