// Разговорные примеры для стартовых выражений, которые в корпусе часто стоят отдельно.
const STARTER_EXAMPLES = {
  tr: `merhaba|Merhaba, benim adım Elif.
selam|Selam, seni gördüğüme sevindim.
günaydın|Günaydın, kahvaltı hazır.
iyi günler|İyi günler, size nasıl yardımcı olabilirim?
iyi akşamlar|İyi akşamlar, bir masa ayırtmak istiyorum.
iyi geceler|İyi geceler, yarın görüşürüz.
nasılsın|Merhaba, bugün nasılsın?
nasılsınız|Günaydın, bugün nasılsınız?
teşekkürler|Yardımın için teşekkürler.
sağ ol|Bana haber verdiğin için sağ ol.`,
  de: `guten abend|Guten Abend, schön, dass du da bist!
auf wiedersehen|Auf Wiedersehen, wir sehen uns morgen wieder.
bis morgen|Bis morgen, ich freue mich auf unser Treffen.
wie geht's|Hallo, wie geht's dir?`,
  el: `καλησπέρα|Καλησπέρα, πώς είσαι;
καλώς ήρθες|Καλώς ήρθες στο σπίτι μας!
τι κάνετε|Καλημέρα σας, τι κάνετε;
πολύ καλά|Είμαι πολύ καλά, ευχαριστώ!`,
  ar: `مَرْحَبًا|مَرْحَبًا، كَيْفَ حَالُكَ؟
أَهْلًا وَسَهْلًا|أَهْلًا وَسَهْلًا بِكُمْ فِي بَيْتِنَا.
السَّلَامُ عَلَيْكُمْ|السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكُمْ؟
وَعَلَيْكُمُ السَّلَام|وَعَلَيْكُمُ السَّلَامُ، تَفَضَّلُوا بِالدُّخُولِ.
صَبَاح الخَيْر|صَبَاحُ الخَيْرِ، هَلْ تُرِيدُ فِنْجَانَ قَهْوَةٍ؟
صَبَاح النُّور|صَبَاحُ النُّورِ، كَيْفَ حَالُكَ اليَوْمَ؟
مَسَاء الخَيْر|مَسَاءُ الخَيْرِ، تَفَضَّلُوا بِالجُلُوسِ.
مَسَاء النُّور|مَسَاءُ النُّورِ، كَيْفَ كَانَ يَوْمُكَ؟
تُصْبِحُ عَلَى خَيْر|تُصْبِحُ عَلَى خَيْرٍ، أَرَاكَ فِي الصَّبَاحِ.
مَعَ السَّلَامَة|مَعَ السَّلَامَةِ، أَرَاكَ غَدًا.
إِلَى اللِّقَاء|إِلَى اللِّقَاءِ، سَأَتَّصِلُ بِكَ غَدًا.`
};

export const ANSWER_EXAMPLES = new Map(Object.entries(STARTER_EXAMPLES).map(([lang, entries]) => [
  lang, new Map(entries.split('\n').map(line => line.split('|')))
]));
