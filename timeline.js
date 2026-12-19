'use strict';
const get = id => document.getElementById(id);
const games = new Map((window.catalog || []).map(game => [game.code, game]));
const historyData = games.get('c1')?.lineage;

function addEvent(step) {
 const game = games.get(step.code);
 const row = get('event').content.firstElementChild.cloneNode(true);
 row.id = step.code;
 const select = selector => row.querySelector(selector);
 select('.stamp strong').textContent = step.year;
 select('.stamp span').textContent = step.date;
 select('.track img').src = game.icon;
 select('.label').textContent = step.event;
 select('h2').textContent = step.title;
 select('p').textContent = step.detail;
 select('.scene').src = 'images/' + step.picture + '.webp';
 select('.scene').alt = step.alt;
 select('.entry').href = './#' + step.code;
 select('.entry').setAttribute('aria-label', 'Open ' + step.title + ' in the catalog');
 get('events').appendChild(row);
}

if (!historyData?.steps[0]?.code) {
 get('status').textContent = 'The timeline could not load. Refresh the page to try again.';
} else {
 get('intro').textContent = historyData.intro;
 historyData.steps.forEach(addEvent);
 get('evidence').textContent = historyData.evidence;
 get('sourcePath').textContent = historyData.path;
 get('comparison').textContent = historyData.comparison;
 get('minion').textContent = historyData.minion;
 get('filesLink').href = historyData.source;
 get('files').hidden = false;
 get('status').remove();
 const target = get(location.hash.slice(1));
 if (target) target.scrollIntoView({block:'center'});
}
