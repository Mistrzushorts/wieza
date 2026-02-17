# SETUP - images/avatars

Gra Tower Defense wymaga avatarów gracza. Poniżej instrukcja konfiguracji.

## Folder Structure

Należy utworzyć następującą strukturę folderów:

```
1_tower_defence/
├── img/
│   ├── Janet.png       (startowy - będzie fallback do gradientu)
│   ├── Janet2.png
│   ├── Janet3.png
│   ├── Janet4.png
│   ├── Janet5.png
│   ├── Janet6.png
│   └── Janet7.png      (ze sklepu)
├── index.html
├── style.css
└── script.js
```

## Tworzenie Placeholder Awatarów

Jeśli nie masz obrazów, gra będzie wyświetlać gradientowe placeholdery (niebieski/zielony neon).

Aby dodać własne awatary:

### Opcja 1: Generuj online
1. Idź na https://placeholder.com/
2. Wygeneruj 200x200 obrazy
3. Pobierz jako Janet.png, Janet2.png, itd.
4. Umieść w folderze `img/`

### Opcja 2: Użyj SVG
Stwórz SVG jako Janet.png (png jest tylko nazwa):

```svg
<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:rgb(0,255,136);stop-opacity:1" />
      <stop offset="100%" style="stop-color:rgb(0,204,255);stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#grad)"/>
  <circle cx="100" cy="80" r="40" fill="#1a1f3a"/>
  <text x="100" y="150" font-size="24" text-anchor="middle" fill="white">J</text>
</svg>
```

### Opcja 3: Użyj istniejących grafik
- Skopiuj lub linki do istniejących PNG/JPG
- Zmień nazwy na Janet.png, Janet2.png, itp.
- Umieść w folderze `img/`

## Jak działa fallback

Jeśli obraz nie załaduje:
- Wyświetli się gradient neonowy
- Gra będzie działać normalnie
- Brak błędów w konsoli

## Obsługiwane formaty

- PNG
- JPG/JPEG  
- WebP
- SVG (jako PNG)

Rekomendowane wymiary: **200x200px** lub większy (zostanie przeskalowany)

## Testowanie

Po dodaniu awatarów:
1. Otwórz grę
2. Idź do "Profil"
3. Kliknij na awatar
4. Powinieneś zobaczyć wszystkie wersje

---

**Gra będzie działać bez awatarów! Są to dodatkowe assety, które podnoszą doświadczenie.**
