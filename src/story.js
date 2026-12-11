import { HEROES, LEVELS } from './data.js';

export const STORY_IMAGES = ['01-kneipe','02-nachricht','03-spur','04-dreisam','05-rettung','06-bermuda'].map(name=>`assets/story/${name}.webp`);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scene=(image,title,body,lines,place)=>({image:STORY_IMAGES[image-1],title,body,lines,place});
function storyTeam(ids){
 const team=ids?.length?ids:['nico','stefan'];
 const names=team.map(id=>HEROES[id]?.name||'Team');
 const [first,second='Team',third=first,fourth=second]=names;
 const mika=names[team.indexOf('stefan')];
 const andy=names[team.indexOf('andreas')];
 const reply=first===mika?second:first;
 return {first,second,third,fourth,mika,andy,reply};
}

// Keep the exchange tied to the selected pair, even when they swap slots.
const exchanges = {
 stuehlinger: {
  Nico: ['Ich krieg ihn noch vor der Radstation.', 'Los, über die blaue Brücke!'],
  Mika: ['Wenn der zur letzten Runde rennt, komm ich mit.', 'Ihr wisst schon, dass da oben Gegenwind ist?'],
  Bruno: ['Ich nehm die Treppe.', 'Ich wart unten. Irgendwann muss er runter.'],
  Andy: ['Der Schal! Da oben, zwischen den Rädern!', 'Ich behalt die Tasche im Auge.']
 },
 haslach: {
  Nico: ['Ich klingel jetzt einfach überall.', 'Gut. Ich nehm den zweiten Hof.'],
  Mika: ['Bei wem steht „Bier“ auf der Klingel?', 'Falls jemand fragt, wir liefern Getränke.'],
  Bruno: ['Ruhe. Da klopft einer.', 'Ich hör ihn. Hinter dem Durchgang.'],
  Andy: ['Jeder nimmt einen Eingang. Wir bleiben in Rufweite.', 'Wenn er uns hört, klopft er dreimal.']
 },
 bermuda: {
  Nico: 'Dann schreib uns drauf.',
  Mika: 'Guck mal unter „Nur noch ein Bier“.',
  Bruno: 'Vier Leute. Ein Fahrrad. Passt.',
  Andy: 'Die Liste? Hab ich als Foto.'
 }
};

function exchange(place, first, second) {
 const script=exchanges[place];
 return [[first,script[first]?.[0] || 'Da vorne!'],[second,script[second]?.[1] || 'Los!']];
}

/** Short chapter beats; art depicts the four friends, dialogue follows the selected team. */
export function storyForLevel(index,ids){
 const {first,second,third,fourth,mika,andy,reply}=storyTeam(ids),level=LEVELS[index];
 if(!level)return [];
 const place=`LEVEL ${index+1} / ${LEVELS.length} · ${level.name}`;
 switch(level.id){
 case 'kajo':return [
  scene(1,'Die letzte Runde','Eigentlich wollten Nico, Mika, Bruno und Andy nur ein Feierabendbier. Doch der Treffpunkt ist verwüstet. Ihr Freund fehlt. Jetzt übernimmt euer Team die Suche.',
   mika ? [[mika,'Nur noch ein Bier.'],[reply,'Das hast du am Martinstor schon gesagt.']]
        : [[first,'Ein Bier. Mehr hatten wir nicht vor.'],[second,'Dann wird das wohl ein längerer Abend.']],
   'FREIBURG · KURZ VOR MITTERNACHT'),
  scene(2,'Eine letzte Nachricht','Auf dem Tresen liegt sein Handy: „Kommt ins Bermuda. Und bringt bloß nicht Mika mit.“ Andy sichert die Nachricht. Ein Kurier wurde zuletzt auf der KaJo gesehen.',
   [[mika||first,mika?'Jetzt erst recht.':'Dann gehen wir ihn suchen.'],[andy||(mika?reply:second),'Nachricht gesichert. Los.']],place)
 ];
 case 'stuehlinger':return [scene(3,'Die falsche Tasche','Dr. Rendites Spur führt in den Stühlinger. Auf der Blauen Brücke seht ihr einen Kurier mit der gleichen schwarzen Tasche wie euer Freund. Ein roter Schal, ein Blick zurück. Dann rennt er los.',exchange(level.id,first,second),place)];
 case 'park':return [scene(3,'Alle haben etwas gesehen','Auf dem Kirchplatz verliert ihr den Kurier zwischen den Leuten. Drei erzählen euch drei verschiedene Geschichten über den Nachtbürgermeister. Aber nur einer trägt den roten Schal.',[[third,'Ist der gewählt?'],[fourth,'Von seinen eigenen Türstehern.']],place)];
 case 'dreisam':return [scene(4,'Ein ruhiger Treffpunkt','Da ist der Kurier mit der Tasche! Er rennt am Ufer zur Kronenbrücke. Darin steckt die Abrechnung, mit der der Nachtbürgermeister die Clubs unter Druck setzt. Holt ihn vor der Brücke ein oder folgt ihm zur Übergabe.',[[third,'Da unten ist der Weg frei!'],[fourth,'Dann los, bevor er abbiegt!']],place)];
 case 'haslach':return [scene(4,'Hinter der nächsten Tür','Nach dem Hinterhalt steht fest: Euer Freund hat die Taschen verwechselt. Der Pförtner hält ihn in einem Hinterhof in Haslach–Weingarten fest. Klingelt in den Höfen. Irgendwo muss er euch hören.',exchange(level.id,first,second),place)];
 case 'wiehre':return [scene(5,'Gerettet. Fast.','Euer Freund ist frei und hat seine eigene Tasche wieder. Aber sein Fahrrad und die brisante Abrechnung sind noch im Bermuda. Vor dem Kino soll gleich die Gästeliste übergeben werden. Fangt sie im Licht des Projektors ab. Der Nachtkassierer weiß, wo die letzte Tür ist.',[['Euer Freund','Ohne mein Fahrrad gehe ich nicht.'],[first,'Wir haben gerade einen halben Stadtteil nach dir abgesucht.']],place)];
 case 'bermuda':return [scene(6,'Die letzte Tür','Der Nachtkassierer hat geredet. Hinter der Mähne feiert der Nachtbürgermeister bereits seine „saubere, exklusive Innenstadt“. Drei Stempel für den VIP-Floor. Drifter’s, Exit, AGAR. Am Ende wartet die Mähne – und irgendwo steht immer noch dieses Fahrrad.',[['Die Mähne','Heute nur mit Gästeliste.'],[first,exchanges.bermuda[first] || 'Dann schreib uns drauf.']],place)];
 default:return [];
 }
}

export function storyEnding(ids){
 const {first,second,mika,reply}=storyTeam(ids);
 const lastRound=mika ? [[reply,'Du wolltest doch nur noch eins.'],[mika,'Ja. Ein kaltes.']]
                      : [[first,'Können wir jetzt endlich einen trinken?'],[second,'Die machen gerade zu.']];
 return [scene(2,'Vier warme Bier','Die Mähne ist besiegt. Andy veröffentlicht die gesicherte Abrechnung, und dem selbst ernannten Nachtbürgermeister laufen die Partner davon. Euer Freund öffnet endlich seine eigene Tasche: vier warme Bier. Ein Fahrradschloss.',[['Euer Freund','Hab doch gesagt: Ich habe alles dabei.'],...lastRound], 'ENDE · FREIBURG GEHÖRT WIEDER DER NACHT')];
}

// Curated line breaks keep chapter titles in the editorial column at every stage size.
const titleLayouts = {
 'Die letzte Runde': [6.75,['Die','letzte','Runde']],
 'Eine letzte Nachricht': [4.7,['Eine','letzte','Nachricht']],
 'Die falsche Tasche': [5.9,['Die','falsche','Tasche']],
 'Alle haben etwas gesehen': [4.6,['Alle haben','etwas','gesehen']],
 'Ein ruhiger Treffpunkt': [4.6,['Ein ruhiger','Treffpunkt']],
 'Hinter der nächsten Tür': [4.7,['Hinter der','nächsten','Tür']],
 'Gerettet. Fast.': [5.4,['Gerettet.','Fast.']],
 'Die letzte Tür': [6.75,['Die','letzte','Tür']],
 'Vier warme Bier': [5.6,['Vier','warme Bier']]
};

export function storyHTML(scenes,index=0){
 const s=scenes[index];if(!s)throw new RangeError('Unknown story scene');
 const [size,titleLines]=titleLayouts[s.title]||[5.5,[s.title]];
 const next=index+1<scenes.length?'Weiter':s.place.startsWith('ENDE')?'Zur Auswertung':'Zur Levelroute';
 const place=s.place==='FREIBURG · KURZ VOR MITTERNACHT'?'PROLOG · 23:47 UHR':s.place.startsWith('ENDE')?'EPILOG · DIE NACHT GEHÖRT EUCH':s.place;
 return `<section class="story-screen" aria-labelledby="story-title"><img class="story-image" src="./${esc(s.image)}?v=editorial-four-heroes-2" alt="${esc(s.title)} – gezeichnete Szene aus der Freiburger Nacht" decoding="async"><div class="story-shade"></div><header class="story-header"><span class="story-brand">FREIBURG <b>AFTER DARK</b></span><button data-action="story-skip">Überspringen <small>ESC</small></button></header><div class="story-copy"><p class="story-place">${esc(place)}</p><h1 id="story-title" style="--story-title-size:${size}cqw" aria-label="${esc(s.title)}">${titleLines.map(line=>`<span class="story-title-line" aria-hidden="true">${esc(line)}</span>`).join('')}</h1><p class="story-body">${esc(s.body)}</p><div class="story-dialogue">${s.lines.map(([who,line])=>`<p><strong>${esc(who)}</strong><span>„${esc(line)}“</span></p>`).join('')}</div></div><footer class="story-footer"><span class="story-count">${String(index+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')}</span><button data-action="story-next">${next} <small>ENTER / A</small><span class="story-next-arrow" aria-hidden="true">→</span></button></footer></section>`;
}
