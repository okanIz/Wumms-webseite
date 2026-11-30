// Welche Textstelle aus inhalte/texte.json wo auf welcher Seite eingesetzt wird.
// Aufbau: Seite -> Feldname in texte.json -> CSS-Selektor des Absatzes.
window.wumiTextfelder={
 "index": {
  "einleitung": ".hero-copy>p"
 },
 "verein": {
  "einleitung": ".reading-head>p:last-child",
  "anfang-1": "#anfang>div>p:nth-of-type(1)",
  "versorgung-1": "#versorgung>div>p:nth-of-type(1)",
  "team-1": "#team>div>p:nth-of-type(1)",
  "berichte-1": "#berichte>div>p:nth-of-type(1)"
 },
 "mithelfen": {
  "einleitung": ".reading-head>p:last-child",
  "patenschaft-1": "#patenschaft>div>p:nth-of-type(1)",
  "spenden-1": "#spenden>div>p:nth-of-type(1)",
  "pflegestelle-1": "#pflegestelle>div>p:nth-of-type(1)",
  "pflegestelle-2": "#pflegestelle>div>p:nth-of-type(2)",
  "sachspenden-1": "#sachspenden>div>p:nth-of-type(1)",
  "mitgliedschaft-1": "#mitgliedschaft>div>p:nth-of-type(1)",
  "flohmarkt-1": "#flohmarkt>div>p:nth-of-type(1)",
  "vor-ort-1": "#vor-ort>div>p:nth-of-type(1)"
 },
 "fragen": {
  "einleitung": ".reading-head>p:last-child"
 },
 "unsere-arbeit": {
  "vermittelt": "#vermittelt-zahl"
 }
};
