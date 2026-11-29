// Грамматика немецкого B2–C1: курсы для перехода на продвинутый уровень. Теория и примеры написаны для Лингвы.
// Тип упражнения: choice (выбрать вариант) или input (вписать ответ; допустимые варианты через "/").
export const ADV_COURSES = [
  {
    id: 'de-b2', title: 'Уровень B2: условия, пассив и связки', level: 'B2',
    lessons: [
      {
        id: 'de-b2-konj-past', title: 'Konjunktiv II в прошлом: hätte gemacht, wäre gegangen',
        theory: `<p>Нереальное условие или сожаление о прошлом: <b>hätte / wäre + причастие II</b>. Выбор между <i>hätte</i> и <i>wäre</i> — как в Perfekt (движение и смена состояния — <b>wäre</b>).</p>
<p><i>Wenn ich mehr gelernt <b>hätte</b>, <b>hätte</b> ich die Prüfung bestanden.</i> — Если бы я больше учился, я бы сдал экзамен.</p>
<p><i>Wenn wir früher losgefahren <b>wären</b>, <b>wären</b> wir pünktlich gewesen.</i></p>
<p>Сожаление: <i><b>Hätte</b> ich doch nur auf dich <b>gehört</b>!</i> С модальным глаголом — двойной инфинитив: <i>Du <b>hättest</b> mich anrufen <b>sollen</b>.</i> — Тебе следовало мне позвонить.</p>`,
        exercises: [
          { type: 'choice', q: 'Wenn ich Zeit gehabt ___, wäre ich gekommen.', options: ['hätte', 'wäre', 'würde'], a: 'hätte' },
          { type: 'choice', q: 'Wenn sie den Bus genommen hätte, ___ sie nicht zu spät gekommen.', options: ['wäre', 'hätte', 'würde'], a: 'wäre' },
          { type: 'choice', q: '___ ich das nur früher gewusst!', options: ['Hätte', 'Wäre', 'Würde'], a: 'Hätte' },
          { type: 'choice', q: 'Du hättest mir das sagen ___.', options: ['sollen', 'gesollt', 'sollst'], a: 'sollen' },
          { type: 'choice', q: 'Ohne deine Hilfe ___ ich es nie geschafft.', options: ['hätte', 'wäre', 'habe'], a: 'hätte' },
          { type: 'input', q: 'Wenn es nicht geregnet hätte, ___ wir an den See gefahren. (мы бы поехали)', a: 'wären' },
          { type: 'input', q: 'Ich ___ gern mitgekommen, aber ich war krank. (я бы охотно пошёл)', a: 'wäre' }
        ]
      },
      {
        id: 'de-b2-passive-more', title: 'Пассив: с модальными глаголами, в Perfekt, пассив состояния',
        theory: `<p>Пассив с модальным глаголом: <b>модальный + причастие II + werden</b> в конце: <i>Das Formular <b>muss</b> bis Freitag <b>ausgefüllt werden</b>.</i></p>
<p>Perfekt пассива — с <b>sein</b> и формой <b>worden</b> (без ge-): <i>Das Rathaus <b>ist</b> 1890 <b>gebaut worden</b>.</i> Präteritum: <i>Das Rathaus <b>wurde</b> 1890 <b>gebaut</b>.</i></p>
<p>Пассив состояния (Zustandspassiv) — <b>sein + причастие II</b> — описывает результат: <i>Die Tür <b>wird geöffnet</b></i> (её сейчас открывают) — <i>Die Tür <b>ist geöffnet</b></i> (она открыта).</p>
<p>Кем? — <b>von</b> + Dativ: <i>Der Brief wurde <b>von</b> meiner Chefin unterschrieben.</i> Чем, каким образом? — <b>durch</b>: <i>Die Stadt wurde <b>durch</b> ein Erdbeben zerstört.</i></p>`,
        exercises: [
          { type: 'choice', q: 'Die Rechnung muss sofort bezahlt ___.', options: ['werden', 'worden', 'wird'], a: 'werden' },
          { type: 'choice', q: 'Das Museum ist 1910 eröffnet ___.', options: ['worden', 'geworden', 'werden'], a: 'worden' },
          { type: 'choice', q: 'Keine Sorge, das Fenster ___ schon geschlossen.', options: ['ist', 'wird', 'hat'], a: 'ist' },
          { type: 'choice', q: 'Das Buch wurde ___ einer jungen Autorin geschrieben.', options: ['von', 'durch', 'mit'], a: 'von' },
          { type: 'choice', q: 'Die Brücke wurde ___ das Hochwasser beschädigt.', options: ['durch', 'von', 'bei'], a: 'durch' },
          { type: 'choice', q: 'Hier darf nicht geraucht ___.', options: ['werden', 'sein', 'worden'], a: 'werden' },
          { type: 'input', q: 'Der Täter ist gestern verhaftet ___. (пассив, Perfekt)', a: 'worden' }
        ]
      },
      {
        id: 'de-b2-n-decl', title: 'N-склонение: der Kollege — den Kollegen',
        theory: `<p>Небольшая группа существительных мужского рода во всех падежах, кроме именительного, получает окончание <b>-(e)n</b>:</p>
<ul><li>одушевлённые на <b>-e</b>: <i>der Junge, der Kollege, der Kunde, der Löwe, der Neffe</i>;</li>
<li>слова на <b>-ent, -ant, -ist, -at, -oge</b>: <i>der Student, der Praktikant, der Journalist, der Soldat, der Biologe</i>;</li>
<li>отдельные слова: <i>der Mensch, der Herr (den Herrn), der Nachbar, der Bär</i>.</li></ul>
<p><i>Ich frage <b>den Kollegen</b>. Ich helfe <b>dem Studenten</b>. Das ist das Auto <b>des Nachbarn</b>.</i></p>
<p>Запомните исключения: <i>der Name — des Namen<b>s</b>, der Gedanke — des Gedanken<b>s</b></i>.</p>`,
        exercises: [
          { type: 'choice', q: 'Kennst du den neuen ___?', options: ['Kollegen', 'Kollege', 'Kolleges'], a: 'Kollegen' },
          { type: 'choice', q: 'Ich habe dem ___ den Weg erklärt.', options: ['Touristen', 'Tourist', 'Touristes'], a: 'Touristen' },
          { type: 'choice', q: 'Das ist die Tasche des ___.', options: ['Jungen', 'Junges', 'Junge'], a: 'Jungen' },
          { type: 'choice', q: 'Sehr geehrter ___ Weber, …', options: ['Herr', 'Herrn', 'Herren'], a: 'Herr' },
          { type: 'choice', q: 'Ich schreibe ___ Weber eine E-Mail.', options: ['Herrn', 'Herr', 'Herren'], a: 'Herrn' },
          { type: 'choice', q: 'Ich kenne seinen ___ nicht.', options: ['Namen', 'Name', 'Namens'], a: 'Namen' },
          { type: 'input', q: 'Wir haben im Zoo einen ___ gesehen. (der Bär)', a: 'Bären' }
        ]
      },
      {
        id: 'de-b2-connectors', title: 'Парные союзы: sowohl … als auch, weder … noch, je … desto',
        theory: `<ul><li><b>sowohl … als auch</b> — как …, так и: <i>Sie spricht <b>sowohl</b> Englisch <b>als auch</b> Spanisch.</i></li>
<li><b>nicht nur … sondern auch</b> — не только …, но и: <i>Das Hotel war <b>nicht nur</b> teuer, <b>sondern auch</b> laut.</i></li>
<li><b>weder … noch</b> — ни …, ни: <i>Ich habe <b>weder</b> Zeit <b>noch</b> Lust.</i></li>
<li><b>entweder … oder</b> — либо …, либо: <i><b>Entweder</b> wir gehen ins Kino, <b>oder</b> wir bleiben zu Hause.</i></li>
<li><b>zwar … aber</b> — хотя и …, но: <i>Die Wohnung ist <b>zwar</b> klein, <b>aber</b> gemütlich.</i></li>
<li><b>je … desto / umso</b> — чем …, тем; после <i>je</i> глагол в конце, после <i>desto</i> — сразу за сравнительной степенью: <i><b>Je</b> länger ich hier <b>wohne</b>, <b>desto</b> besser <b>gefällt</b> es mir.</i></li></ul>`,
        exercises: [
          { type: 'choice', q: 'Er trinkt weder Kaffee ___ Tee.', options: ['noch', 'oder', 'auch'], a: 'noch' },
          { type: 'choice', q: 'Sie ist nicht nur klug, ___ auch sehr nett.', options: ['sondern', 'aber', 'sowie'], a: 'sondern' },
          { type: 'choice', q: 'Sowohl die Kinder ___ die Eltern hatten Spaß.', options: ['als auch', 'noch', 'oder'], a: 'als auch' },
          { type: 'choice', q: '___ du kommst jetzt, oder ich gehe allein.', options: ['Entweder', 'Weder', 'Sowohl'], a: 'Entweder' },
          { type: 'choice', q: 'Je mehr man übt, ___ leichter wird es.', options: ['desto', 'als', 'so'], a: 'desto' },
          { type: 'choice', q: 'Je früher wir losfahren, desto weniger Stau ___.', options: ['gibt es', 'es gibt', 'geben es'], a: 'gibt es' },
          { type: 'choice', q: 'Das Auto ist ___ alt, aber es fährt noch gut.', options: ['zwar', 'weder', 'je'], a: 'zwar' }
        ]
      },
      {
        id: 'de-b2-prep-verbs', title: 'Глаголы с предлогами: darauf, worauf',
        theory: `<p>Многие глаголы требуют определённого предлога — его надо учить вместе с глаголом: <i>warten <b>auf</b> + Akk, sich freuen <b>auf</b> (будущее) / <b>über</b> (настоящее), denken <b>an</b> + Akk, sich interessieren <b>für</b>, sich ärgern <b>über</b>, teilnehmen <b>an</b> + Dat, träumen <b>von</b>, Angst haben <b>vor</b> + Dat</i>.</p>
<p>Если речь о <b>предмете или явлении</b>, вместо «предлог + местоимение» используют <b>da(r)- + предлог</b>, в вопросе — <b>wo(r)- + предлог</b>: <i>Ich warte auf den Bus. — <b>Worauf</b> wartest du? — Ich warte <b>darauf</b>.</i></p>
<p>О <b>людях</b> — предлог + местоимение: <i><b>Auf wen</b> wartest du? — Ich warte <b>auf ihn</b>.</i></p>
<p><b>da-</b> часто вводит придаточное: <i>Ich freue mich <b>darauf</b>, dass du kommst.</i></p>`,
        exercises: [
          { type: 'choice', q: 'Ich interessiere mich sehr ___ Geschichte.', options: ['für', 'an', 'über'], a: 'für' },
          { type: 'choice', q: 'Wir freuen uns schon ___ den Urlaub im Sommer.', options: ['auf', 'über', 'an'], a: 'auf' },
          { type: 'choice', q: '___ denkst du gerade? — An die Prüfung.', options: ['Woran', 'Worauf', 'An was'], a: 'Woran' },
          { type: 'choice', q: 'Hast du Angst vor dem neuen Chef? — Ja, ich habe Angst ___.', options: ['vor ihm', 'davor', 'vor es'], a: 'vor ihm' },
          { type: 'choice', q: 'Hast du an das Geschenk gedacht? — Ja, ich habe ___ gedacht.', options: ['daran', 'an es', 'woran'], a: 'daran' },
          { type: 'choice', q: 'Sie ärgert sich ___ den Lärm.', options: ['über', 'auf', 'für'], a: 'über' },
          { type: 'input', q: '___ wartest du? — Auf den Bus. (на что?)', a: 'Worauf/worauf' }
        ]
      },
      {
        id: 'de-b2-plusquam', title: 'Plusquamperfekt и nachdem',
        theory: `<p><b>Plusquamperfekt</b> — «предпрошедшее»: действие произошло раньше другого действия в прошлом. Образуется как Perfekt, но вспомогательный глагол в Präteritum: <b>hatte / war + причастие II</b>.</p>
<p><i>Als wir ankamen, <b>hatte</b> der Film schon <b>begonnen</b>.</i> — Когда мы пришли, фильм уже начался.</p>
<p>Союз <b>nachdem</b> (после того как) почти всегда требует сдвига времён: в придаточном — Plusquamperfekt, в главном — Präteritum или Perfekt: <i><b>Nachdem</b> er gegessen <b>hatte</b>, ging er spazieren.</i></p>
<p>Противоположный союз — <b>bevor</b> (прежде чем), с ним времена совпадают: <i><b>Bevor</b> er ging, aß er noch etwas.</i></p>`,
        exercises: [
          { type: 'choice', q: 'Nachdem sie die Arbeit beendet ___, ging sie nach Hause.', options: ['hatte', 'hat', 'war'], a: 'hatte' },
          { type: 'choice', q: 'Als ich am Bahnhof ankam, ___ der Zug schon abgefahren.', options: ['war', 'hatte', 'ist'], a: 'war' },
          { type: 'choice', q: 'Er war müde, weil er schlecht ___ hatte.', options: ['geschlafen', 'schlafen', 'schlief'], a: 'geschlafen' },
          { type: 'choice', q: '___ wir gefrühstückt hatten, fuhren wir los.', options: ['Nachdem', 'Bevor', 'Während'], a: 'Nachdem' },
          { type: 'choice', q: '___ du gehst, mach bitte das Licht aus.', options: ['Bevor', 'Nachdem', 'Seit'], a: 'Bevor' },
          { type: 'input', q: 'Ich hatte meinen Schlüssel zu Hause ___. (vergessen)', a: 'vergessen' }
        ]
      }
    ]
  },
  {
    id: 'de-c1', title: 'Уровень C1: косвенная речь и книжный стиль', level: 'C1',
    lessons: [
      {
        id: 'de-c1-konj1', title: 'Konjunktiv I: косвенная речь',
        theory: `<p>В новостях и официальных текстах чужие слова передают формой <b>Konjunktiv I</b>: так автор показывает, что лишь пересказывает, а не утверждает сам.</p>
<p>Образование: основа инфинитива + <b>-e</b>, чаще всего нужна форма 3-го лица: <i>er komm<b>e</b>, er hab<b>e</b>, er könn<b>e</b>, er wiss<b>e</b>, er werd<b>e</b></i>. Глагол <b>sein</b> — особый: <i>ich sei, er <b>sei</b>, sie <b>seien</b></i>.</p>
<p><i>Der Minister sagte, die Lage <b>sei</b> unter Kontrolle und man <b>habe</b> alles getan.</i></p>
<p>Если форма Konjunktiv I совпадает с индикативом (обычно во мн. ч.: <i>sie haben</i>), берут Konjunktiv II: <i>Sie sagten, sie <b>hätten</b> keine Zeit.</i> Прошлое: <i>er <b>habe</b> gearbeitet, er <b>sei</b> gefahren</i>; будущее: <i>er <b>werde</b> kommen</i>.</p>`,
        exercises: [
          { type: 'choice', q: 'Die Polizei teilte mit, der Täter ___ gefasst worden.', options: ['sei', 'ist', 'wäre'], a: 'sei' },
          { type: 'choice', q: 'Sie sagte, sie ___ keine Zeit. (она)', options: ['habe', 'hat', 'haben'], a: 'habe' },
          { type: 'choice', q: 'Die Eltern erklärten, sie ___ nichts davon gewusst.', options: ['hätten', 'haben', 'habe'], a: 'hätten' },
          { type: 'choice', q: 'Der Sprecher betonte, die Firma ___ niemanden entlassen.', options: ['werde', 'wird', 'würden'], a: 'werde' },
          { type: 'choice', q: 'Er behauptet, er ___ das Geld nicht genommen.', options: ['habe', 'sei', 'hat'], a: 'habe' },
          { type: 'choice', q: 'Laut Zeugen ___ der Fahrer viel zu schnell gefahren.', options: ['sei', 'habe', 'ist'], a: 'sei' },
          { type: 'input', q: 'Die Ministerin sagte, man ___ das Problem lösen. (können, Konjunktiv I)', a: 'könne' }
        ]
      },
      {
        id: 'de-c1-participle', title: 'Распространённое определение: die gestern gekaufte Zeitung',
        theory: `<p>В книжном и научном стиле вместо придаточного часто ставят причастие с пояснениями <b>перед существительным</b> — между артиклем и словом:</p>
<p><i>die Zeitung, <b>die ich gestern gekauft habe</b></i> → <i>die <b>gestern gekaufte</b> Zeitung</i> (причастие II — пассивное или завершённое действие).</p>
<p><i>die Preise, <b>die ständig steigen</b></i> → <i>die <b>ständig steigenden</b> Preise</i> (причастие I на <b>-end</b> — действие, происходящее одновременно).</p>
<p>Форма <b>zu + причастие I</b> означает необходимость или возможность: <i>die Aufgabe, die gelöst werden muss</i> → <i>die <b>zu lösende</b> Aufgabe</i>.</p>
<p>Причастие получает обычные окончания прилагательного: <i>mit dem <b>seit Jahren geplanten</b> Projekt</i>.</p>`,
        exercises: [
          { type: 'choice', q: 'die Kinder, die laut lachen → die laut ___ Kinder', options: ['lachenden', 'gelachten', 'lachende'], a: 'lachenden' },
          { type: 'choice', q: 'der Brief, der gestern geschrieben wurde → der gestern ___ Brief', options: ['geschriebene', 'schreibende', 'geschriebenen'], a: 'geschriebene' },
          { type: 'choice', q: 'die Fragen, die beantwortet werden müssen → die zu ___ Fragen', options: ['beantwortenden', 'beantworteten', 'beantworten'], a: 'beantwortenden' },
          { type: 'choice', q: 'Wir sprachen über das ___ Problem. (проблема, которая постоянно растёт)', options: ['ständig wachsende', 'ständig gewachsene', 'zu wachsende'], a: 'ständig wachsende' },
          { type: 'choice', q: 'Die vor zehn Jahren ___ Brücke muss renoviert werden.', options: ['gebaute', 'bauende', 'zu bauende'], a: 'gebaute' },
          { type: 'choice', q: 'Er zeigte uns die von ihm selbst ___ Bilder.', options: ['gemalten', 'malenden', 'gemalte'], a: 'gemalten' }
        ]
      },
      {
        id: 'de-c1-nominal', title: 'Номинальный стиль: wegen des Regens вместо weil es regnet',
        theory: `<p>В официальных и научных текстах вместо придаточных предложений используют <b>предлог + существительное</b>. Глагол превращается в существительное, подлежащее — в родительный падеж или притяжательное местоимение.</p>
<ul><li><i>weil es regnet</i> → <i><b>wegen des Regens</b></i></li>
<li><i>nachdem er angekommen war</i> → <i><b>nach seiner Ankunft</b></i></li>
<li><i>bevor die Prüfung beginnt</i> → <i><b>vor Beginn der Prüfung</b></i></li>
<li><i>während wir arbeiten</i> → <i><b>während der Arbeit</b></i></li>
<li><i>wenn man es benutzt</i> → <i><b>bei Benutzung</b></i>; <i>obwohl er krank war</i> → <i><b>trotz seiner Krankheit</b></i></li>
<li><i>um Energie zu sparen</i> → <i><b>zum Sparen von Energie / zur Energieeinsparung</b></i></li></ul>
<p>Обратная операция (номинальный стиль → глагольный) делает текст проще и живее — в устной речи предпочитают её.</p>`,
        exercises: [
          { type: 'choice', q: 'Weil das Wetter schlecht war, … → ___ des schlechten Wetters …', options: ['Wegen', 'Trotz', 'Nach'], a: 'Wegen' },
          { type: 'choice', q: 'Obwohl er sich verletzt hatte, … → ___ seiner Verletzung …', options: ['Trotz', 'Wegen', 'Bei'], a: 'Trotz' },
          { type: 'choice', q: 'Nachdem sie das Studium beendet hatte, … → Nach ___ des Studiums …', options: ['Beendigung', 'Beenden', 'Ende'], a: 'Beendigung' },
          { type: 'choice', q: 'Wenn es brennt, … → ___ Feuer …', options: ['Bei', 'Nach', 'Wegen'], a: 'Bei' },
          { type: 'choice', q: 'Bevor die Sitzung beginnt, … → Vor ___ der Sitzung …', options: ['Beginn', 'Beginnen', 'Begann'], a: 'Beginn' },
          { type: 'choice', q: 'Während er im Urlaub war, … → Während ___ Urlaubs …', options: ['seines', 'seinem', 'sein'], a: 'seines' }
        ]
      },
      {
        id: 'de-c1-gen-prep', title: 'Предлоги с Genitiv: aufgrund, angesichts, infolge',
        theory: `<p>В письменной речи много предлогов, требующих <b>родительного падежа</b>:</p>
<ul><li><b>aufgrund</b> — из-за, на основании: <i>aufgrund <b>des</b> Streiks</i></li>
<li><b>angesichts</b> — ввиду, перед лицом: <i>angesichts <b>der</b> hohen Kosten</i></li>
<li><b>infolge</b> — вследствие: <i>infolge <b>eines</b> Unfalls</i></li>
<li><b>innerhalb / außerhalb</b> — в пределах / вне: <i>innerhalb <b>einer</b> Woche</i></li>
<li><b>anstelle / statt</b> — вместо: <i>anstelle <b>des</b> Direktors</i></li>
<li><b>zugunsten / zulasten</b> — в пользу / в ущерб: <i>zugunsten <b>der</b> Kinder</i></li>
<li><b>hinsichtlich, bezüglich</b> — относительно: <i>bezüglich <b>Ihrer</b> Anfrage</i></li>
<li><b>mithilfe</b> — с помощью; <b>dank</b> — благодаря (часто и с Dativ); <b>ungeachtet</b> — несмотря на.</li></ul>`,
        exercises: [
          { type: 'choice', q: 'Aufgrund ___ starken Regens wurde das Spiel abgesagt.', options: ['des', 'dem', 'den'], a: 'des' },
          { type: 'choice', q: 'Bitte antworten Sie ___ einer Woche.', options: ['innerhalb', 'infolge', 'anstelle'], a: 'innerhalb' },
          { type: 'choice', q: '___ der hohen Preise kaufen viele weniger ein.', options: ['Angesichts', 'Zugunsten', 'Mithilfe'], a: 'Angesichts' },
          { type: 'choice', q: '___ eines technischen Defekts fiel der Strom aus.', options: ['Infolge', 'Anstelle', 'Außerhalb'], a: 'Infolge' },
          { type: 'choice', q: 'Bezüglich ___ Anfrage teilen wir Ihnen mit, …', options: ['Ihrer', 'Ihre', 'Ihnen'], a: 'Ihrer' },
          { type: 'choice', q: 'Das Konzert findet ___ der Stadt statt, im Wald.', options: ['außerhalb', 'innerhalb', 'infolge'], a: 'außerhalb' },
          { type: 'input', q: 'Anstelle ___ Chefs kam seine Stellvertreterin. (der Chef)', a: 'des' }
        ]
      },
      {
        id: 'de-c1-particles', title: 'Модальные частицы: doch, ja, mal, eben, halt, wohl',
        theory: `<p>Частицы не переводятся дословно, но придают фразе тон — без них немецкая речь звучит сухо.</p>
<ul><li><b>doch</b> — напоминание или упрёк («же»): <i>Das weißt du <b>doch</b>!</i>; в просьбе смягчает: <i>Komm <b>doch</b> mit!</i></li>
<li><b>ja</b> — «ведь» (оба знают) или удивление: <i>Das ist <b>ja</b> toll!</i></li>
<li><b>mal</b> — делает просьбу непринуждённой: <i>Hilf mir <b>mal</b> bitte.</i></li>
<li><b>eben / halt</b> — «так уж есть, ничего не поделаешь»: <i>Das ist <b>eben</b> so. Dann nehmen wir <b>halt</b> den Bus.</i></li>
<li><b>wohl</b> — предположение («наверное»): <i>Er ist <b>wohl</b> krank.</i></li>
<li><b>denn</b> — в вопросе, интерес или нетерпение: <i>Was machst du <b>denn</b> hier?</i></li>
<li><b>schon</b> — успокоение: <i>Das klappt <b>schon</b>.</i></li></ul>`,
        exercises: [
          { type: 'choice', q: 'Was ist ___ los? Du siehst traurig aus.', options: ['denn', 'halt', 'mal'], a: 'denn' },
          { type: 'choice', q: 'Kannst du mir ___ das Salz geben?', options: ['mal', 'wohl', 'ja'], a: 'mal' },
          { type: 'choice', q: 'Der Bus ist weg. Dann gehen wir ___ zu Fuß.', options: ['halt', 'denn', 'ja'], a: 'halt' },
          { type: 'choice', q: 'Du hast ___ schon wieder deinen Schlüssel vergessen! (упрёк)', options: ['ja', 'mal', 'wohl'], a: 'ja' },
          { type: 'choice', q: 'Er antwortet nicht. Er schläft ___ schon. (наверное)', options: ['wohl', 'mal', 'denn'], a: 'wohl' },
          { type: 'choice', q: 'Keine Angst, das schaffst du ___!', options: ['schon', 'denn', 'mal'], a: 'schon' },
          { type: 'choice', q: 'Das habe ich dir ___ gestern gesagt! (я же говорил)', options: ['doch', 'mal', 'denn'], a: 'doch' }
        ]
      },
      {
        id: 'de-c1-subj-modal', title: 'Модальные глаголы в значении предположения: er soll, sie muss, er will',
        theory: `<p>Модальные глаголы могут выражать не обязанность, а <b>оценку говорящего</b> — насколько он уверен в факте:</p>
<ul><li><b>müssen</b> — почти уверен («наверняка»): <i>Sie <b>muss</b> krank sein, sie geht nicht ans Telefon.</i></li>
<li><b>dürfte</b> — вероятно: <i>Das <b>dürfte</b> etwa hundert Euro kosten.</i></li>
<li><b>können / könnte</b> — возможно: <i>Er <b>könnte</b> schon zu Hause sein.</i></li>
<li><b>sollen</b> — «говорят, что; по слухам»: <i>Das Restaurant <b>soll</b> sehr gut sein.</i></li>
<li><b>wollen</b> — «сам утверждает» (говорящий сомневается): <i>Er <b>will</b> den Täter gesehen haben.</i></li></ul>
<p>О прошлом — <b>инфинитив прошедшего</b> (причастие II + haben/sein): <i>Sie <b>muss</b> den Zug <b>verpasst haben</b>. Er <b>soll</b> früher in Paris <b>gelebt haben</b>.</i></p>`,
        exercises: [
          { type: 'choice', q: 'Man sagt, der neue Film ___ sehr spannend sein.', options: ['soll', 'will', 'muss'], a: 'soll' },
          { type: 'choice', q: 'Er behauptet, er ___ alles allein gemacht haben.', options: ['will', 'soll', 'darf'], a: 'will' },
          { type: 'choice', q: 'Überall liegt Schnee. Es ___ heute Nacht geschneit haben.', options: ['muss', 'will', 'soll'], a: 'muss' },
          { type: 'choice', q: 'Sie ist nicht da. Sie ___ den Termin vergessen haben.', options: ['muss', 'will', 'mag'], a: 'muss' },
          { type: 'choice', q: 'Das Konzert ___ etwa zwei Stunden dauern. (вероятно)', options: ['dürfte', 'will', 'soll'], a: 'dürfte' },
          { type: 'choice', q: 'Er soll früher Lehrer gewesen ___.', options: ['sein', 'haben', 'werden'], a: 'sein' }
        ]
      }
    ]
  }
];
