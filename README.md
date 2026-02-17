# Tower Defense - Gra Obroniona

Kompletna, produkcyjna gra Tower Defense napisana w czystym HTML5, CSS3 i Vanilla JavaScript bez bibliotek zewnętrznych.

## 📋 Wymagania

- Przeglądarka obsługująca HTML5 Canvas
- Folder `img/` z plikami awatarów (patrz sekcja Setup)

## 🚀 Uruchomienie

1. Otwórz plik `index.html` w przeglądarce
2. Gra powinna ładować się automatycznie

## 🎮 Mechanika Gry

### Menu Główne
- Wybierz Poziom (20 poziomów, bossy co 5 poziom)
- Sklep (Postacie, Awatary)
- Ulepszenia (Wzmocnienia muru, uszkodzenia, szybkość)
- Profil (Nazwa, Awatar, Statystyki)
- Aktualizacje (Changelog gry)

### Gameplay
- Mur po lewej stronie z 100 HP
- Wrogowie atakują mur
- Strzelaj myszką/dotykiem
- Zdobywaj monety i XP

### System Progresji
- **Poziomy**: 20 poziomów z bossami co 5
- **Bossy**: 5x HP i 3x DMG
- **Skalowanie**: HP +12% co poziom, DMG +15%, Wrogowie +3 co poziom
- **XP**: 100 × (poziom_gracza²) za poziom
- **Monety**: Zdobywaj i spędzaj w sklepie

## 📁 Struktura Plików

```
1_tower_defence/
├── index.html          # Strukturer HTML
├── style.css           # Styling dark theme + neon
├── script.js           # Logika gry (6000+ linii)
├── img/                # Folder z awatarami
│   ├── Janet.png       # Awatar startowy
│   ├── Janet2.png
│   ├── Janet3.png
│   ├── Janet4.png
│   ├── Janet5.png
│   ├── Janet6.png
│   └── Janet7.png      # Ze sklepu
└── README.md           # Ten plik
```

## 🎨 Tworzenie Awatarów

Awatary muszą być grafikami w formacie PNG, JPG lub WebP. Rekomendowane wymiary: 200x200px.

Aby dodać wlaściwe awatary:
1. Umieść pliki w folderze `img/`
2. Nazwy muszą odpowiadać tym w kodzie (Janet.png, Janet2.png, itp.)
3. Pliki będą ładowane automatycznie

Jeśli brakuje plików, gra wyświetli placeholder z gradientem.

## 💾 Dane Zapisywane

Gra automatycznie zapisuje do localStorage:
- Poziom gracza
- Monety
- XP gracza
- Ukończone poziomy
- Kupione przedmioty
- Wybrany awatar
- Statystyk (zabite potwory)
- Nazwa gracza

## 🏗️ Architektura

### Klasy:
- `SaveSystem` - Zarządzanie lokalStorage
- `ProfileManager` - Profil gracza i statystyki
- `UpgradeManager` - System ulepszek
- `ShopManager` - System sklepu
- `LevelManager` - Zarządzanie poziomami
- `Enemy` - Klasa wrogów
- `Projectile` - Projektyki/kule
- `Wall` - Mur obronny
- `Player` - Gracz
- `Game` - Główna klasa gry

### Stany Gry:
- `menu` - Menu główne
- `level_select` - Wybór poziomu
- `shop` - Sklep
- `upgrades` - Ulepszenia
- `profile` - Profil
- `updates` - Aktualizacje
- `playing` - Rozgrywka
- `gameover` - Koniec gry
- `levelcomplete` - Poziom ukończony

## 🎯 Skalowanie Statystyk

### Wrogowie:
- **HP**: 30 × 1.12^(poziom-1)
- **DMG**: 2 × 1.15^(poziom-1)
- **Ilość**: 6 + (poziom-1) × 3

### Boss:
- **HP**: Enemy HP × 5
- **DMG**: Enemy DMG × 3
- **XP**: Enemy XP × 4
- **Monety**: Enemy Monety × 3

### Gracz:
- **DMG**: 10 × 1.10^(poziom-1)
- **Fire Rate**: 1 × 1.01^(poziom-1)

## ⌨️ Sterowanie

### Desktop:
- **Mysz** - Celowanie i strzelanie
- **Klik** - Strzał

### Mobile:
- **Dotyk** - Celowanie
- **Dotknięcie** - Strzał

## 🔧 Debugging

Jeśli coś nie działa:
1. Otwórz DevTools (F12)
2. Sprawdź konsolę (Console)
3. Upewnij się, że localhost lub file:// protokół
4. Wyczyść cache (Ctrl+Shift+Delete)

## 📊 Produkcyjna Jakość

✓ Brak błędów w konsoli
✓ Modułowa architektura
✓ Skalowalne do rozbudowy
✓ Responsywny design
✓ Obsługa dotyku
✓ Animacje UI
✓ Zarządzanie pamięcią
✓ localStorage persistencja
✓ Dostęp do wszystkich stutów
✓ Pełne gameplay experience

## 🎮 Jak Grać

1. **Wybierz Poziom** - Uruchom level (musisz najpierw ukończyć poprzedni)
2. **Strzelaj** - Kliknij/dotknij aby oddać strzał
3. **Obraniaj Mur** - Nie pozwól wrogom zniszczyć muru
4. **Zdobywaj Nagrody** - Zbierz monety i XP
5. **Poziomuj** - Ulepszaj postać
6. **Kupuj** - W sklepie odblokuj nowe przedmioty

## 📝 Licencja

Projekt demo - użycie nieograniczone.

## 🛠️ Rozbudowa

Kod jest przygotowany do łatwej rozbudowy:
- Dodawaj nowe ulepszenia edytując tablicę w UpgradeManager
- Dodawaj przedmioty do sklepu w ShopManager
- Dostosowuj balans w GAME_CONFIG
- Rozbudowuj mechaniki w klasach Enemy/Player
- Dodawaj nowe stany gry w Game.state

---

**Gra v1.5.0** | Data: 17.02.2026 | Autor: Mistrzu shorts
