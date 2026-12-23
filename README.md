# Portable Forge 0.2.0

Manifest instalacyjny Foundry VTT

https://raw.githubusercontent.com/V-Cancrosa/Portable_Forge/main/module.json

Po załadowaniu świata w oknie węższym niż 900 px pojawi się kółko Mobile. Próg i korektę skali mapy ustawisz w opcjach modułu. Zwężenie okna ani obrót telefonu nie włącza trybu. Po odświeżeniu zaczynasz w widoku standardowym.

Pasek PipBucka pojawia się po dotknięciu Mobile. W pionie jest na dole, w poziomie po prawej.

- Mapa pokazuje scenę. Otwarte okna pozostają w tle.
- Karta otwiera arkusz postaci gracza. MG ma pierwszeństwo wyboru przez zaznaczenie tokenu. Bez postaci i tokenu otwiera się katalog aktorów.
- Czat pokazuje czat Foundry.
- Więcej otwiera panel boczny na aktorach z dostępem do pozostałych zakładek.
- PC przywraca zwykły widok.

W foe-rpg 1.17.0 moduł lokalnie wyłącza starszy interfejs telefonu, również po obrocie. Nie zapisuje zmian w ustawieniu Phone mode. Po dezaktywacji modułu i przeładowaniu świata wraca zachowanie systemu. Portable Forge nie dodaje obsługi gestów mapy ani sterowania pauzą.

Testy na makiecie DOM wymagają Playwright i /usr/bin/chromium. Uruchom node test.cjs. Testy nie zastępują próby w świecie Foundry.
