# SpotifyStats History

Rozpakuj paczkę w głównym katalogu aplikacji po zapisaniu lokalnych zmian. Uruchom z tego katalogu `node install-history.mjs`, potem `npm run lint` i `npm run build`. Skrypt instalacyjny i ten plik możesz po instalacji usunąć. W repozytorium wystarczy zapisać zmiany w src.

Jeśli skrypt nie rozpozna układu routingu, dodaj w src/App.tsx import

```tsx
import { HistoryPage } from "./pages/History/HistoryPage";
```

Wewnątrz trasy AppLayout, obok Rankings, zastąp dotychczasową trasę history albo dodaj ją, jeśli jej brakuje.

```tsx
<Route path="history" element={<HistoryPage />} />
```

Jeśli nie został żaden inny placeholder, usuń nieużywany import PlaceholderPage. W menu History powinno prowadzić do /history.

## Kontrola działania

- W Statistics kliknij aktywny dzień. History otworzy tylko ten lokalny dzień. Wybierz All time, żeby wrócić do całości.
- Wpisz fragment nazwy albumu lub wykonawcy. Czas i liczba odtworzeń w nagłówkach obejmują tylko pasujące rekordy.
- Przewiń ponad 60 odsłuchań. Dzień powinien wystąpić tylko raz. Sprawdź też pusty zakres.
- Przy imporcie basic brakujące informacje o shuffle i pomijaniu są ukryte. Liczone są rekordy z msPlayed > 0, spójnie ze Statistics.
