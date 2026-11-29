# Jak opublikować stronę za darmo na GitHub Pages (`github.io`)

Folder `01_Portfolio/strona_www/` jest **w pełni samowystarczalny** — zawiera stronę, style, skrypty oraz autentyczne kadry z portfolio (`assets/img/`). Nie ujawnia żadnych prywatnych danych ani baz klientów z innych katalogów projektu.

---

## KROK 1: Podłącz darmowy formularz kontaktowy (Web3Forms)

Dzięki **Web3Forms** (darmowy plan do 250 wiadomości miesięcznie, bez serwera i bez zakładania konta z kartą) zapytania z formularza trafią prosto na Twój e-mail **`karolwysocki.vyso@gmail.com`**.

1. Wejdź na **[https://web3forms.com](https://web3forms.com)**.
2. Wpisz swój adres e-mail: `karolwysocki.vyso@gmail.com` i kliknij **Create Access Key**.
3. Odbierz maila od Web3Forms i skopiuj swój **Access Key** (ciąg znaków, np. `a1b2c3d4-...`).
4. Otwórz plik `assets/js/config.js` i wklej klucz w miejsce `'WKLEJ_TUTAJ_KLUCZ_WEB3FORMS'`:
   ```js
   web3formsAccessKey: 'twój-skopiowany-klucz',
   ```
5. Zapisz plik. Od tej chwili formularz wysyła wiadomości bezpośrednio na Twojego Gmaila.

> **Wskazówka:** Jeśli jeszcze nie wkleisz klucza, formularz nie zawiedzie — automatycznie skopiuje brief do schowka i pozwoli wysłać go jednym kliknięciem przez program pocztowy (`mailto:`).

---

## KROK 2: Utwórz darmowe repozytorium na GitHub i opublikuj na `github.io`

1. Zaloguj się na **[https://github.com](https://github.com)** (lub załóż darmowe konto).
2. Kliknij **New repository** (`+` -> **New repository**).
3. Nazwij repozytorium dokładnie tak, jak ma wyglądać Twój adres strony:
   - Jeśli chcesz adres **`https://TWOJA-NAZWA.github.io/`** (najbardziej profesjonalny), nazwij repozytorium dokładnie: **`TWOJA-NAZWA.github.io`** (gdzie `TWOJA-NAZWA` to Twój login na GitHub, np. `karolwysocki.github.io`).
   - Zaznacz **Public** (darmowy hosting GitHub Pages wymaga publicznego repozytorium) i kliknij **Create repository**.
4. Wrzuć **zawartość folderu `strona_www/`** (tzn. `index.html`, `404.html`, `.nojekyll`, `robots.txt`, `sitemap.xml` oraz folder `assets/` — samego pliku `JAK_OPUBLIKOWAC_GITHUB_PAGES.md` nie musisz wrzucać do repozytorium) do głównego katalogu tego repozytorium:
   - **Przez przeglądarkę (najprościej):** kliknij *uploading an existing file* i przeciągnij wybrane pliki oraz folder `assets/` ze środka `01_Portfolio/strona_www/`, po czym kliknij **Commit changes**.
   - **LUB przez Git w terminalu** (otwartym wewnątrz `01_Portfolio/strona_www/`):
     ```powershell
     git init
     git branch -M main
     git add index.html 404.html .nojekyll robots.txt sitemap.xml assets/
     git commit -m "Start strony portfolio Karola Wysockiego"
     git remote add origin https://github.com/TWOJA-NAZWA/TWOJA-NAZWA.github.io.git
     git push -u origin main
     ```
5. Wejdź w **Settings** -> **Pages** w swoim repozytorium:
   - W sekcji **Build and deployment** -> **Source** wybierz **Deploy from a branch**.
   - Wybierz gałąź **`main`** i folder **`/ (root)`**, kliknij **Save**.
6. Po 1–2 minutach strona będzie dostępna pod adresem `https://TWOJA-NAZWA.github.io/` (z automatycznym darmowym certyfikatem SSL `https://`).
7. Na koniec podmień adres `https://TWOJA-NAZWA.github.io/` w pliku `sitemap.xml` na swój prawdziwy URL (oraz opcjonalnie zmień ścieżkę `og:image` i `twitter:image` w `index.html` na pełny adres `https://TWOJA-NAZWA.github.io/assets/img/og-cover.png`, aby miniatury linków na Messengerze/LinkedIn zawsze wczytywały się poprawnie).

---

## KROK 3: Jak łatwo dodawać nowe filmy i realizacje?

Wszystkie karty realizacji znajdują się w jednym pliku: **`assets/js/projects.js`**.

- Jeśli wrzucisz film na **YouTube** (może być jako *Niepubliczny* lub *Publiczny*):
  1. W `assets/js/projects.js` ustaw `previewType: 'youtube'` i wklej do `youtubeId` albo samo ID filmu (`AbCdEf12345`), albo cały link (`https://youtu.be/AbCdEf12345`) — skrypt automatycznie wyciągnie poprawne ID (a jeśli nie podasz `imageSrc`, strona sama pobierze miniaturę z YouTube).
  2. Po kliknięciu karty na stronie otworzy się okno z odtwarzaczem YouTube bezpośrednio na Twoim portfolio.
- Jeśli chcesz dodać nowy projekt z **Behance** lub lokalny klip **MP4**:
  1. Wrzuć miniaturę do `assets/img/` (opcjonalnie utwórz folder `assets/media/` z lekkim MP4 — pamiętaj, żeby pojedynczy plik na GitHub miał rozsądny rozmiar, najlepiej do 10–20 MB).
  2. Dopisz nowy obiekt w tablicy `PORTFOLIO_PROJECTS` w `assets/js/projects.js` (używając kategorii `'youtube'`, `'reels'` lub `'realestate'`).

---

## Podgląd lokalny przed wysłaniem

Aby przetestować stronę na swoim komputerze przed wrzuceniem na GitHub, uruchom terminal w folderze `01_Portfolio/strona_www` i wpisz:
```powershell
python -m http.server 8080
```
Następnie otwórz w przeglądarce adres `http://localhost:8080`.
