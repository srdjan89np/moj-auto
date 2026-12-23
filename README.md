# Moj auto

Android aplikacija za kilometražu, gorivo, troškove i podsetnike. Radi bez naloga i bez interneta, a podaci ostaju na telefonu.

![Moj auto](slike/promo.png)

**[Preuzmi APK](https://github.com/srdjan89np/moj-auto/raw/main/Moj_auto.apk)** · **[Isprobaj u pregledaču](https://srdjan89np.github.io/moj-auto/demo/)** · **[Stranica aplikacije](https://srdjan89np.github.io/moj-auto/)**

## Šta radi

- **Podsetnici po datumu:** registracija, gume i ostalo. Obaveštenje stiže 30, 7 i 1 dan ranije, i na sam dan.
- **Podsetnici po kilometraži:** aplikacija proceni datum servisa prema tome koliko voziš. Obaveštenje stiže dve nedelje pre procenjenog datuma i tog dana.
- **Mesečni podsetnik** da upišeš kilometražu, može da se isključi.
- **Gorivo:** potrošnja na 100 km, računata od punog do punog rezervoara, i cena goriva po kilometru.
- **Troškovi:** servis, parking, putarina i ostalo, sa zbirom po godini i po vrsti.
- **Rezervna kopija:** svi podaci u jednom fajlu, za prelazak na novi telefon.

Potreban je Android 6 ili noviji.

## Verzije

- **1.2:** procena datuma servisa po kilometraži, mesečni podsetnik za upis kilometraže
- **1.1:** ispravljeni unos iznosa sa parama, provera kilometraže i datuma, predlog sledećeg roka
- **1.0:** prva verzija

## Kod

- `index.html`: stranica aplikacije, `demo/`: proba u pregledaču sa izmišljenim podacima
- `izvor/web/`: izgled i logika (HTML, CSS, JavaScript, bez biblioteka)
- `izvor/android/`: Android omotač u Javi za čuvanje podataka, obaveštenja i rezervnu kopiju
- `izvor/build.sh`: pravi potpisan APK, potrebni paketi su navedeni u skripti

Ključ za potpis nije u repou.

Font: Barlow, SIL Open Font License (`izvor/fonts/OFL.txt`).
