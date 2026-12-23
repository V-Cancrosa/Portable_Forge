# Portable Forge 0.1.1

Prototyp dla Foundry VTT od wersji 12. Rozpakuj archiwum do Data/modules/portable-forge tak, aby module.json był bezpośrednio w tym folderze. Uruchom ponownie Foundry i włącz moduł w świecie. Na The Forge użyj importu własnego modułu, jeśli jest dostępny na Twoim koncie.

Poniżej 900 px szerokości okna lub ekranu w prawym dolnym rogu pojawia się Mobile. Kliknij, aby zmniejszyć interfejs. PC przywraca zwykły widok również po obrocie telefonu. Odświeżenie strony resetuje tryb. Próg i skalę ustawisz lokalnie w ustawieniach modułu. Domyślnie skala rośnie wraz z szerokością okna od 60% do 100%. Suwak korekty pozwala zmieniać ją ręcznie w punktach procentowych.

Moduł działa po załadowaniu świata. Skaluje #interface do proporcji okna, w tym 9:16. Nie zmienia mapy, logowania, gestów ani osobnych okien kart postaci. Inne moduły zmieniające #interface mogą wpływać na wynik.

Test makiety wymaga Node.js, pakietu playwright i Chromium w /usr/bin/chromium. Uruchom node test.cjs.
