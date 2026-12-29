# 🪐 Orbita

Gra logiczna o grawitacji. Masz jeden strzał, a potem możesz już tylko patrzeć, co z Twoją sondą zrobią planety, księżyce, portale i czarne dziury.

### 👉 [Zagraj](https://kubabgt.github.io/orbita/)

![Tor sondy wijący się między dwiema planetami](img/zrzut.jpg)

## ✨ Co tu jest

- **mysz lub palec**: przeciągnij po planszy, żeby ustawić kąt i prędkość
- **strzałki**: dokładne poprawki, a z `Shift` pięć razy szybsze
- **spacja**: start
- na telefonie trzymanym pionowo plansza sama się obraca

## 🤓 Jak to działa (w skrócie)

Fizyka leci metodą leapfrog ze stałym krokiem 1/120 s, więc ten sam strzał daje zawsze ten sam tor, na szybkim i na wolnym komputerze.

Planety są ustawione ręcznie, ale gwiazdki rozkłada program. Sprawdza ponad 26 tysięcy strzałów na poziom, wybiera ciekawy tor, który wybacza małe błędy, i kładzie na nim trzy gwiazdki. Czyli komplet zawsze da się zgarnąć jednym strzałem i testy to potwierdzają.

## 📁 Co jest w folderach

| Gdzie | Co tam jest |
| --- | --- |
| `js/physics.js` | grawitacja i lot sondy |
| `js/levels.js` | poziomy |
| `js/stars.js` | położenie gwiazdek, plik robi się sam |
| `js/game.js` | gra, rysowanie i dźwięk |
| `tools/solve.mjs` | szuka torów i rozkłada gwiazdki |
| `test/` | testy fizyki i poziomów |
| `css/` | wygląd strony |
| `img/` | zrzuty do tego README |
| `index.html` | strona, od niej wszystko startuje |

## 🚀 Jak odpalić u siebie

Nic nie trzeba instalować ani budować, wystarczy zwykły serwer plików:

```
python -m http.server
```

i wchodzisz na http://localhost:8000. Testy (potrzebny Node): `npm test`.

Po zmianie poziomów trzeba jeszcze raz rozłożyć gwiazdki: `npm run solve`.
